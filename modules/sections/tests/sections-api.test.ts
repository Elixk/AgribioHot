import "../../../tests/setup.ts";
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { closeDb, sql } from "@aihot/backend/db";
import { stopBoss } from "@aihot/backend/jobs/queue";
import { installModules } from "@aihot/backend/modules";
import { copyKey } from "@aihot/backend/publication/english";
import { SECTIONS } from "@aihot/industry/sections";
import { SERVER_MODULES } from "@aihot/site/modules/server";
import { buildApp } from "../../../apps/api/src/app.ts";
import { readFileSync } from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "@aihot/backend/config";

interface TopicJsonEntry {
  slug: string;
  tags?: string[];
}

const topicsFile = JSON.parse(
  readFileSync(path.join(REPO_ROOT, "industry/topics.json"), "utf8"),
) as { topics: TopicJsonEntry[] };

function tagForSubBlock(subSlug: string): string {
  const entry = topicsFile.topics.find((t) => t.slug === subSlug);
  const tag = entry?.tags?.[0];
  if (!tag) throw new Error(`Missing tag in topics.json for sub-block ${subSlug}`);
  return tag;
}

const SEC0 = SECTIONS[0]!;
const SEC1 = SECTIONS[1]!;
const SUB0 = SEC0.subBlocks[0]!;
const SUB1 = SEC1.subBlocks[0]!;
const TAG0 = tagForSubBlock(SUB0.slug);
const TAG1 = tagForSubBlock(SUB1.slug);
const CAT0 = SEC0.categoryKeys[0]!;
const CAT1 = SEC1.categoryKeys[0]!;

const RUN_TAG = `secapi-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const SRC_ID = `src-${RUN_TAG}`;
const ART_PUB0 = `art0-${RUN_TAG}`;
const ART_PUB1 = `art1-${RUN_TAG}`;
const ART_WITHDRAWN = `artw-${RUN_TAG}`;

installModules(SERVER_MODULES);
const app = await buildApp();

before(async () => {
  const now = new Date(Date.now() - 120_000);
  await sql`INSERT INTO sources (id, name, kind, tier, participation_mode, next_fetch_at)
            VALUES (${SRC_ID}, 'Section Test Source', 'rss', 'T1', 'editorial', '2100-01-01')`;

  for (const [artId, title, cat, tag, vis] of [
    [ART_PUB0, `公开区块0 ${RUN_TAG}`, CAT0, TAG0, "public"],
    [ART_PUB1, `公开区块1 ${RUN_TAG}`, CAT1, TAG1, "public"],
    [ART_WITHDRAWN, `已撤回区块0 ${RUN_TAG}`, CAT0, TAG0, "withdrawn"],
  ] as const) {
    await sql`INSERT INTO articles (id, source_id, identity_key, url, title, discovered_at, timeline_at)
              VALUES (${artId}, ${SRC_ID}, ${artId}, ${`https://example.org/${artId}`}, ${title}, ${now}, ${now})`;
    await sql`INSERT INTO publications (
                article_id, source_id, url, title, summary, search_text, tags, category, channel,
                discovered_at, timeline_at, sort_at, eligible, selected, seat, visible_after, visibility
              ) VALUES (
                ${artId}, ${SRC_ID}, ${`https://example.org/${artId}`}, ${title}, ${`${title} 摘要`}, ${title},
                ${[tag]}, ${cat}, 'news', ${now}, ${now}, ${now}, true, true, true, ${now}, ${vis}
              )`;
  }
});

after(async () => {
  await app.close();
  await stopBoss();
  await closeDb();
});

test("English agri boards use stored source names without changing the Chinese board or untranslated names", async () => {
  const name = `甘蔗研究所 ${RUN_TAG}`;
  const en = `Sugarcane Research Institute ${RUN_TAG}`;
  await sql`INSERT INTO sources (id, name, kind, tier, next_fetch_at) VALUES
    ('web-yngzs-sugarcane', ${name}, 'web_list', 'T1', '2100-01-01'),
    ('web-gxaas-sugarcane', '未译名称', 'web_list', 'T1', '2100-01-01')`;
  await sql`INSERT INTO english_copy (zh_hash, zh, kind, en) VALUES (${copyKey(name)}, ${name}, 'name', ${en})`;
  for (const page of ["sugarcane", "journals"]) {
    for (const prefix of ["/api/site/en", "/api/site"]) {
      const res = await app.inject({ method: "GET", url: `${prefix}/agri/${page}` });
      assert.equal(res.statusCode, 200);
      const { sources } = res.json<{ sources: { id: string; name: string }[] }>();
      assert.equal(sources.find(s => s.id === "web-yngzs-sugarcane")?.name, prefix.endsWith("/en") ? en : name);
      assert.equal(sources.find(s => s.id === "web-gxaas-sugarcane")?.name, "未译名称");
    }
  }
});

test("GET /api/site/sections aggregates public items and excludes withdrawn records", async () => {
  const res = await app.inject({ method: "GET", url: "/api/site/sections" });
  assert.equal(res.statusCode, 200);
  const body = res.json() as {
    sections: Array<{
      slug: string;
      recentItems: Array<{ id: string }>;
      subBlocks: Array<{ slug: string; totalCount: number }>;
    }>;
  };
  const s0 = body.sections.find((s) => s.slug === SEC0.slug)!;
  const s1 = body.sections.find((s) => s.slug === SEC1.slug)!;
  assert.ok(s0.recentItems.some((i) => i.id === ART_PUB0));
  assert.ok(!s0.recentItems.some((i) => i.id === ART_WITHDRAWN), "withdrawn item must never appear");
  assert.ok(s1.recentItems.some((i) => i.id === ART_PUB1));
});

test("GET /api/site/sections/:slug filters by sub-block and handles invalid slug/sub", async () => {
  const okRes = await app.inject({
    method: "GET",
    url: `/api/site/sections/${SEC0.slug}?sub=${SUB0.slug}&limit=10`,
  });
  assert.equal(okRes.statusCode, 200);
  const detail = okRes.json() as {
    section: { activeSubBlock: string | null };
    items: Array<{ id: string }>;
  };
  assert.equal(detail.section.activeSubBlock, SUB0.slug);
  assert.ok(detail.items.some((i) => i.id === ART_PUB0));
  assert.ok(!detail.items.some((i) => i.id === ART_PUB1));
  assert.ok(!detail.items.some((i) => i.id === ART_WITHDRAWN));

  const badSlug = await app.inject({ method: "GET", url: "/api/site/sections/non-existent-slug" });
  assert.equal(badSlug.statusCode, 404);
  assert.equal(badSlug.json().error, "section_not_found");

  const badSub = await app.inject({ method: "GET", url: `/api/site/sections/${SEC0.slug}?sub=invalid-sub` });
  assert.equal(badSub.statusCode, 400);
  assert.equal(badSub.json().error, "invalid_sub_block");
});
