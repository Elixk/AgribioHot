/// <reference lib="dom" />
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import * as cheerio from "cheerio";
import { SECTION_TRACKS, SECTIONS } from "@aihot/industry/sections";
import { SITE } from "@aihot/site";
import { readFilters } from "../../../apps/web/app/lib/seo.ts";
import { FIXTURE_AT, feedItem, startWebServer, type WebServer } from "../../../apps/web/tests/web-server.ts";
import type { SectionDetailResponse, SectionsOverviewResponse } from "../types.ts";

const FIRST_SECTION = SECTIONS[0]!;
const FIRST_SUB = FIRST_SECTION.subBlocks[0]!;

function overviewPayload(locale: "zh" | "en", activeTrack: string | null): SectionsOverviewResponse {
  const filtered = activeTrack ? SECTIONS.filter((s) => s.track === activeTrack) : SECTIONS;
  return {
    locale,
    activeTrack,
    tracks: SECTION_TRACKS.map((tr) => ({
      ...tr,
      sectionCount: SECTIONS.filter((s) => s.track === tr.key).length,
      recent7dCount: 3,
      totalCount: 12,
    })),
    sections: filtered.map((s) => {
      const tr = SECTION_TRACKS.find((item) => item.key === s.track)!;
      return {
        slug: s.slug,
        code: s.code,
        name: s.name,
        nameEn: s.nameEn,
        summary: s.summary,
        summaryEn: s.summaryEn,
        track: s.track,
        trackLabel: tr.label,
        trackLabelEn: tr.labelEn,
        categoryKeys: s.categoryKeys,
        recent7dCount: 1,
        totalCount: 4,
        latestAt: FIXTURE_AT,
        subBlocks: s.subBlocks.map((sub) => ({
          ...sub,
          recent7dCount: 1,
          totalCount: 2,
        })),
        recentItems: [
          {
            ...feedItem({ id: `sec-item-${s.slug}`, title: `${s.name} 代表动态` }),
            subBlockSlugs: [s.subBlocks[0].slug],
            story: null,
          },
        ],
      };
    }),
    generatedAt: FIXTURE_AT,
  };
}

function detailPayload(locale: "zh" | "en", slug: string, sub: string | null): SectionDetailResponse | null {
  const section = SECTIONS.find((s) => s.slug === slug);
  if (!section) return null;
  const tr = SECTION_TRACKS.find((item) => item.key === section.track)!;
  return {
    locale,
    section: {
      slug: section.slug,
      code: section.code,
      name: section.name,
      nameEn: section.nameEn,
      summary: section.summary,
      summaryEn: section.summaryEn,
      track: section.track,
      trackLabel: tr.label,
      trackLabelEn: tr.labelEn,
      categoryKeys: section.categoryKeys,
      recent7dCount: 1,
      totalCount: 4,
      latestAt: FIXTURE_AT,
      subBlocks: section.subBlocks.map((sb) => ({
        ...sb,
        recent7dCount: 1,
        totalCount: 2,
      })),
      activeSubBlock: sub,
      poolTotalCount: 4,
    },
    items: [
      {
        ...feedItem({ id: `detail-item-${section.slug}`, title: `${section.name} 精选条目` }),
        subBlockSlugs: [sub ?? section.subBlocks[0].slug],
        story: null,
      },
    ],
    stories: [],
    tagTopics: {},
    limit: 20,
    generatedAt: FIXTURE_AT,
  };
}

let web: WebServer;

const api = createServer((req, res) => {
  const url = new URL(req.url!, "http://local");
  const path = url.pathname;
  res.setHeader("Content-Type", "application/json");
  const send = (value: unknown, status = 200) => {
    res.statusCode = status;
    res.end(JSON.stringify(value));
  };

  if (path === "/api/health") return send({ ok: true });
  if (path === "/api/site/timeline") {
    return send({
      filters: readFilters(url.searchParams),
      cards: [{ key: "home-1", anchorAt: FIXTURE_AT, item: feedItem({ id: "home-1", title: `${SITE.name} 首页测试条目` }), group: null }],
      nextCursor: null,
      hot: null,
      dayCounts: { "2026-10-04": 1 },
    });
  }
  if (path === "/api/site/sections") {
    const locale = url.searchParams.get("locale") === "en" ? "en" : "zh";
    const track = url.searchParams.get("track");
    return send(overviewPayload(locale, track));
  }
  const detailMatch = /^\/api\/site\/sections\/([^/]+)$/.exec(path);
  if (detailMatch) {
    const slug = decodeURIComponent(detailMatch[1]!);
    const locale = url.searchParams.get("locale") === "en" ? "en" : "zh";
    const sub = url.searchParams.get("sub");
    const section = SECTIONS.find((s) => s.slug === slug);
    if (!section) return send({ error: "section_not_found" }, 404);
    if (sub && !section.subBlocks.some((sb) => sb.slug === sub)) return send({ error: "invalid_sub_block" }, 400);
    return send(detailPayload(locale, slug, sub));
  }
  return send({ code: "not_found" }, 404);
});

before(async () => {
  web = await startWebServer(api);
});

after(async () => {
  await web?.stop();
});

test("home page renders top section strip with all 6 major sections", async () => {
  const res = await fetch(`${web.origin}/`);
  assert.equal(res.status, 200, web.logs());
  const $ = cheerio.load(await res.text());
  const body = $("body").text();
  for (const s of SECTIONS) {
    assert.ok(body.includes(s.name), `missing section link on home: ${s.name}`);
  }
});

test("sections overview and detail routes render cleanly in both zh and en locales", async () => {
  const zhOverview = await fetch(`${web.origin}/sections`);
  assert.equal(zhOverview.status, 200, web.logs());
  const $zh = cheerio.load(await zhOverview.text());
  assert.ok($zh("main").text().includes(FIRST_SECTION.name));
  assert.ok($zh("main").text().includes(FIRST_SUB.name));

  const enOverview = await fetch(`${web.origin}/en/sections`);
  assert.equal(enOverview.status, 200, web.logs());
  const $en = cheerio.load(await enOverview.text());
  assert.ok($en("main").text().includes(FIRST_SECTION.nameEn));
  assert.ok($en("main").text().includes(FIRST_SUB.nameEn));

  const zhDetail = await fetch(`${web.origin}/sections/${FIRST_SECTION.slug}?sub=${FIRST_SUB.slug}`);
  assert.equal(zhDetail.status, 200, web.logs());
  const $zhDet = cheerio.load(await zhDetail.text());
  assert.ok($zhDet("main").text().includes(FIRST_SECTION.name));
  assert.ok($zhDet("main").text().includes(`${FIRST_SECTION.name} 精选条目`));

  const enDetail = await fetch(`${web.origin}/en/sections/${FIRST_SECTION.slug}`);
  assert.equal(enDetail.status, 200, web.logs());
  const $enDet = cheerio.load(await enDetail.text());
  assert.ok($enDet("main").text().includes(FIRST_SECTION.nameEn));
});

test("unknown section slug returns 404", async () => {
  const res = await fetch(`${web.origin}/sections/does-not-exist`);
  assert.equal(res.status, 404);
});
