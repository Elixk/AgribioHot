import { createHash } from "node:crypto";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { etagMatches } from "@aihot/contracts/http-policy";
import type { Locale } from "@aihot/contracts/i18n";
import {
  SECTION_TRACKS,
  SECTIONS,
  type SectionBlockDefinition,
} from "@aihot/industry/sections";
import { SITE } from "@aihot/site";
import { sql } from "@aihot/backend/db";
import { cached } from "@aihot/backend/lib/cache";
import { sha256, stableJson } from "@aihot/backend/lib/ids";
import {
  defineServerModule,
  type AgentAbility,
  type ServerModule,
  type SitemapEntry,
} from "@aihot/backend/modules";
import { answer as formatAgentAnswer, stamp } from "@aihot/backend/publication/agent";
import * as english from "@aihot/backend/publication/english";
import {
  ITEM_COLUMNS,
  ITEM_FROM,
  toFeedItemSummary,
  type ItemRow,
} from "@aihot/backend/publication/items";
import { itemUrl, siteUrl, storyUrl } from "@aihot/backend/publication/links";
import {
  evidenceCondition,
  listedCondition,
  seatedCondition,
  storyReportCondition,
} from "@aihot/backend/publication/scope";
import { cardText } from "@aihot/backend/publication/stories";
import { storyTexts } from "@aihot/backend/publication/story-text";
import {
  findTopic,
  tagTopics,
  topicMembership,
  type Topic,
} from "@aihot/backend/publication/topics";
import {
  findSection,
  findTrack,
  InvalidSubBlockError,
  listSections,
  requireSection,
  requireSubBlock,
  SectionNotFoundError,
} from "./registry.ts";
import {
  AGRI_ABILITIES,
  agriLlmsEntries,
  agriSitemapEntries,
  loadJournalsBoard,
  loadResourcesBoard,
  loadSugarcaneBoard,
  registerAgriHttpRoutes,
} from "./agri-vertical.ts";
import type {
  SectionDetailResponse,
  SectionDetailView,
  SectionItemView,
  SectionsOverviewResponse,
  SectionStoryView,
  SectionSummaryView,
  SectionTrackView,
  SubBlockSummaryView,
} from "./types.ts";

const SEVEN_DAYS_MS = 7 * 86_400_000;
const OVERVIEW_RECENT_ITEMS = 3;
const DEFAULT_DETAIL_LIMIT = 20;
const MAX_DETAIL_LIMIT = 50;
const MAX_AGENT_LIMIT = 30;
const DEFAULT_AGENT_LIMIT = 10;
const MAX_RELATED_STORIES = 6;

interface SectionSeatRow {
  id: string;
  revision: number;
  at: Date;
  category: string | null;
  topics: string[];
}

interface SectionIndex {
  at: Date;
  bySection: Map<string, SectionSeatRow[]>;
  bySubBlock: Map<string, SectionSeatRow[]>;
  seatSubBlocks: Map<string, string[]>;
}

let resolvedTopicsCache: Topic[] | null = null;
let exclusiveCategoriesCache: Set<string> | null = null;

function allSubBlockTopics(): Topic[] {
  if (resolvedTopicsCache) return resolvedTopicsCache;
  const seen = new Set<string>();
  const list: Topic[] = [];
  for (const section of SECTIONS) {
    for (const sub of section.subBlocks) {
      if (seen.has(sub.slug)) continue;
      seen.add(sub.slug);
      const topic = findTopic(sub.slug);
      if (topic) list.push(topic);
    }
  }
  resolvedTopicsCache = list;
  return list;
}

function exclusiveCategoryKeys(): Set<string> {
  if (exclusiveCategoriesCache) return exclusiveCategoriesCache;
  const counts = new Map<string, number>();
  for (const section of SECTIONS) {
    for (const key of section.categoryKeys) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  exclusiveCategoriesCache = new Set(
    [...counts.entries()].filter(([, count]) => count === 1).map(([key]) => key),
  );
  return exclusiveCategoriesCache;
}

function seatMatchesSection(
  seat: SectionSeatRow,
  section: SectionBlockDefinition,
  exclusiveCategories: ReadonlySet<string>,
): boolean {
  if (section.subBlocks.some((sub) => seat.topics.includes(sub.slug))) return true;
  if (!seat.category || !section.categoryKeys.includes(seat.category)) return false;
  return exclusiveCategories.has(seat.category) || seat.topics.length === 0;
}

async function readSectionIndex(now: Date): Promise<SectionIndex> {
  const topics = allSubBlockTopics();
  const exclusiveCategories = exclusiveCategoryKeys();
  const rows = await sql<SectionSeatRow[]>`
    SELECT p.article_id AS id, p.revision, p.timeline_at AS at, p.category,
      ${topics.length > 0 ? topicMembership(topics) : sql`ARRAY[]::text[]`} AS topics
    FROM publications p
    WHERE ${seatedCondition(now)}
    ORDER BY p.timeline_at DESC, p.article_id DESC`;

  const bySection = new Map<string, SectionSeatRow[]>(SECTIONS.map((s) => [s.slug, []]));
  const bySubBlock = new Map<string, SectionSeatRow[]>(
    SECTIONS.flatMap((s) => s.subBlocks.map((sub) => [sub.slug, [] as SectionSeatRow[]])),
  );
  const seatSubBlocks = new Map<string, string[]>();

  for (const row of rows) {
    seatSubBlocks.set(row.id, row.topics);
    for (const topicSlug of row.topics) {
      bySubBlock.get(topicSlug)?.push(row);
    }
    for (const section of SECTIONS) {
      if (seatMatchesSection(row, section, exclusiveCategories)) {
        bySection.get(section.slug)?.push(row);
      }
    }
  }

  return { at: now, bySection, bySubBlock, seatSubBlocks };
}

const sectionIndexCache = cached(() => readSectionIndex(new Date()), {
  freshMs: 30_000,
  maxStaleMs: 60_000,
});

function getSectionIndex(now?: Date): Promise<SectionIndex> {
  return now ? readSectionIndex(now) : sectionIndexCache.get();
}

function countRecent7d(seats: readonly SectionSeatRow[], now: Date): number {
  const cutoff = now.getTime() - SEVEN_DAYS_MS;
  let count = 0;
  for (const seat of seats) {
    if (seat.at.getTime() > cutoff) count += 1;
  }
  return count;
}

function rowToSectionItem(
  row: ItemRow,
  section: SectionBlockDefinition,
  seatSubBlocks: ReadonlyMap<string, string[]>,
): SectionItemView {
  const base = toFeedItemSummary(row);
  const matched = seatSubBlocks.get(row.id) ?? [];
  const sectionSubSet = new Set(section.subBlocks.map((sub) => sub.slug));
  return {
    ...base,
    subBlockSlugs: matched.filter((slug) => sectionSubSet.has(slug)),
    story: row.story_public_id
      ? { publicId: row.story_public_id, title: row.story_title ?? "" }
      : null,
  };
}

function buildSubBlockViews(
  section: SectionBlockDefinition,
  index: SectionIndex,
): SubBlockSummaryView[] {
  return section.subBlocks.map((sub) => {
    const seats = index.bySubBlock.get(sub.slug) ?? [];
    return {
      slug: sub.slug,
      name: sub.name,
      nameEn: sub.nameEn,
      description: sub.description,
      descriptionEn: sub.descriptionEn,
      keywords: sub.keywords,
      recent7dCount: countRecent7d(seats, index.at),
      totalCount: seats.length,
    };
  });
}

function buildTrackViews(index: SectionIndex): SectionTrackView[] {
  const cutoff = index.at.getTime() - SEVEN_DAYS_MS;
  return SECTION_TRACKS.map((track) => {
    const trackSections = SECTIONS.filter((s) => s.track === track.key);
    const seenTotal = new Set<string>();
    const seenRecent = new Set<string>();
    for (const sec of trackSections) {
      for (const seat of index.bySection.get(sec.slug) ?? []) {
        seenTotal.add(seat.id);
        if (seat.at.getTime() > cutoff) seenRecent.add(seat.id);
      }
    }
    return {
      key: track.key,
      label: track.label,
      labelEn: track.labelEn,
      description: track.description,
      descriptionEn: track.descriptionEn,
      sectionCount: trackSections.length,
      recent7dCount: seenRecent.size,
      totalCount: seenTotal.size,
    };
  });
}

function sectionItemOverlay(item: SectionItemView, copy: english.Copy): SectionItemView {
  const base = english.feedItem(item, copy);
  return {
    ...base,
    subBlockSlugs: item.subBlockSlugs,
    story: item.story && {
      publicId: item.story.publicId,
      title: copy.one("headline", item.story.title),
    },
  };
}

const overviewOverlay: english.Overlay<SectionsOverviewResponse> = (res, copy) => ({
  ...res,
  sections: res.sections.map((section) => ({
    ...section,
    recentItems: section.recentItems.map((item) => sectionItemOverlay(item, copy)),
  })),
});

const detailOverlay: english.Overlay<SectionDetailResponse> = (res, copy) => ({
  ...res,
  items: res.items.map((item) => sectionItemOverlay(item, copy)),
  stories: res.stories.map((story) => {
    const [title, summary] = copy.all([
      ["headline", story.title],
      ["text", story.summary],
    ]);
    return { ...story, title: title ?? story.title, summary: summary ?? null };
  }),
});

export async function loadSectionsOverview(options: {
  locale?: Locale;
  track?: string | null;
  now?: Date;
} = {}): Promise<SectionsOverviewResponse> {
  const locale: Locale = options.locale === "en" ? "en" : "zh";
  const rawTrack = options.track?.trim() || null;
  const activeTrack = rawTrack && rawTrack !== "all" ? rawTrack : null;
  const index = await getSectionIndex(options.now);
  const at = options.now ?? new Date();

  const visibleSections = listSections({ track: activeTrack });
  const candidateIds = [
    ...new Set(
      visibleSections.flatMap((section) =>
        (index.bySection.get(section.slug) ?? [])
          .slice(0, OVERVIEW_RECENT_ITEMS + 2)
          .map((seat) => seat.id),
      ),
    ),
  ];

  const itemRows = candidateIds.length > 0
    ? await sql<ItemRow[]>`
        SELECT ${ITEM_COLUMNS} ${ITEM_FROM}
        WHERE p.article_id = ANY(${candidateIds}::text[]) AND ${seatedCondition(at)}
        ORDER BY p.timeline_at DESC, p.article_id DESC`
    : [];
  const rowById = new Map(itemRows.map((row) => [row.id, row]));

  const sections: SectionSummaryView[] = visibleSections.map((section) => {
    const seats = index.bySection.get(section.slug) ?? [];
    const trackDef = findTrack(section.track);
    const recentItems: SectionItemView[] = [];
    for (const seat of seats) {
      const row = rowById.get(seat.id);
      if (!row) continue;
      recentItems.push(rowToSectionItem(row, section, index.seatSubBlocks));
      if (recentItems.length >= OVERVIEW_RECENT_ITEMS) break;
    }
    const latestIso = recentItems[0]?.timelineAt ?? (seats[0] ? seats[0].at.toISOString() : null);
    return {
      slug: section.slug,
      code: section.code,
      name: section.name,
      nameEn: section.nameEn,
      summary: section.summary,
      summaryEn: section.summaryEn,
      track: section.track,
      trackLabel: trackDef?.label ?? section.track,
      trackLabelEn: trackDef?.labelEn ?? section.track,
      categoryKeys: section.categoryKeys,
      recent7dCount: countRecent7d(seats, index.at),
      totalCount: seats.length,
      latestAt: latestIso,
      subBlocks: buildSubBlockViews(section, index),
      recentItems,
    };
  });

  const base: SectionsOverviewResponse = {
    locale,
    activeTrack,
    tracks: buildTrackViews(index),
    sections,
    generatedAt: at.toISOString(),
  };

  return locale === "en" ? english.inEnglish(base, overviewOverlay) : base;
}

async function countSectionPool(
  section: SectionBlockDefinition,
  activeSubBlock: string | null,
  at: Date,
): Promise<number> {
  const targetSlugs = activeSubBlock
    ? [activeSubBlock]
    : section.subBlocks.map((sub) => sub.slug);
  const topics = targetSlugs
    .map((slug) => findTopic(slug))
    .filter((topic): topic is Topic => topic !== null);

  if (activeSubBlock) {
    if (topics.length === 0) return 0;
    const [row] = await sql<{ n: number }[]>`
      SELECT count(*)::int AS n
      FROM publications p
      WHERE ${listedCondition(at)}
        AND cardinality(${topicMembership(topics)}) > 0`;
    return row?.n ?? 0;
  }

  const exclusive = [...exclusiveCategoryKeys()].filter((key) =>
    section.categoryKeys.includes(key),
  );
  const topicClause = topics.length > 0
    ? sql`cardinality(${topicMembership(topics)}) > 0`
    : sql`false`;
  const categoryClause = exclusive.length > 0
    ? sql`p.category = ANY(${exclusive}::text[])`
    : sql`false`;

  const [row] = await sql<{ n: number }[]>`
    SELECT count(*)::int AS n
    FROM publications p
    WHERE ${listedCondition(at)}
      AND (${topicClause} OR ${categoryClause})`;
  return row?.n ?? 0;
}

async function loadRelatedStories(
  candidateSeatIds: readonly string[],
  at: Date,
): Promise<SectionStoryView[]> {
  if (candidateSeatIds.length === 0) return [];
  const sampleIds = candidateSeatIds.slice(0, 200);
  const storyRows = await sql<{
    id: number;
    public_id: string;
    title: string;
    report_count: number;
    source_count: number;
    latest_at: Date;
  }[]>`
    SELECT st.id, st.public_id::text, st.title,
      count(DISTINCT p.article_id)::int AS report_count,
      count(DISTINCT p.source_id)::int AS source_count,
      max(coalesce(p.published_at, p.timeline_at)) AS latest_at
    FROM stories st
    JOIN facts f ON f.story_id = st.id
    JOIN fact_articles fa ON fa.fact_id = f.id
    JOIN publications p ON p.article_id = fa.article_id
    JOIN sources s ON s.id = p.source_id
    WHERE st.merged_into IS NULL
      AND ${evidenceCondition()}
      AND ${storyReportCondition(at)}
      AND EXISTS (
        SELECT 1 FROM facts f2
        JOIN fact_articles fa2 ON fa2.fact_id = f2.id
        WHERE f2.story_id = st.id AND fa2.article_id = ANY(${sampleIds}::text[])
      )
    GROUP BY st.id, st.public_id, st.title
    ORDER BY max(coalesce(p.published_at, p.timeline_at)) DESC, count(DISTINCT p.source_id) DESC, st.id DESC
    LIMIT ${MAX_RELATED_STORIES}`;

  if (storyRows.length === 0) return [];
  const texts = await storyTexts(
    storyRows.map((row) => Number(row.id)),
    at,
  );

  return storyRows.map((row) => {
    const text = texts.get(Number(row.id));
    return {
      publicId: row.public_id,
      title: row.title,
      summary: cardText(text?.digest ?? text?.summary ?? null, 180),
      reportCount: row.report_count,
      sourceCount: row.source_count,
      latestAt: row.latest_at.toISOString(),
    };
  });
}

export async function loadSectionDetail(options: {
  slug: string;
  sub?: string | null;
  limit?: number;
  locale?: Locale;
  now?: Date;
}): Promise<SectionDetailResponse> {
  const section = requireSection(options.slug);
  const rawSub = options.sub?.trim() || null;
  const activeSubBlock = rawSub ? requireSubBlock(section, rawSub).subBlock.slug : null;
  const locale: Locale = options.locale === "en" ? "en" : "zh";
  const limit = Math.min(Math.max(Math.trunc(options.limit ?? DEFAULT_DETAIL_LIMIT), 1), MAX_DETAIL_LIMIT);

  const index = await getSectionIndex(options.now);
  const at = options.now ?? new Date();
  const sectionSeats = index.bySection.get(section.slug) ?? [];
  const filteredSeats = activeSubBlock
    ? (index.bySubBlock.get(activeSubBlock) ?? [])
    : sectionSeats;

  const candidateIds = filteredSeats.slice(0, limit + 4).map((seat) => seat.id);
  const [itemRows, poolTotalCount, stories] = await Promise.all([
    candidateIds.length > 0
      ? sql<ItemRow[]>`
          SELECT ${ITEM_COLUMNS} ${ITEM_FROM}
          WHERE p.article_id = ANY(${candidateIds}::text[]) AND ${seatedCondition(at)}
          ORDER BY p.timeline_at DESC, p.article_id DESC`
      : Promise.resolve([] as ItemRow[]),
    countSectionPool(section, activeSubBlock, at),
    loadRelatedStories(
      filteredSeats.map((seat) => seat.id),
      at,
    ),
  ]);

  const items = itemRows
    .slice(0, limit)
    .map((row) => rowToSectionItem(row, section, index.seatSubBlocks));

  const trackDef = findTrack(section.track);
  const latestAt = sectionSeats[0] ? sectionSeats[0].at.toISOString() : null;
  const detailView: SectionDetailView = {
    slug: section.slug,
    code: section.code,
    name: section.name,
    nameEn: section.nameEn,
    summary: section.summary,
    summaryEn: section.summaryEn,
    track: section.track,
    trackLabel: trackDef?.label ?? section.track,
    trackLabelEn: trackDef?.labelEn ?? section.track,
    categoryKeys: section.categoryKeys,
    recent7dCount: countRecent7d(sectionSeats, index.at),
    totalCount: sectionSeats.length,
    latestAt,
    subBlocks: buildSubBlockViews(section, index),
    activeSubBlock,
    poolTotalCount: Math.max(poolTotalCount, filteredSeats.length),
  };

  const base: SectionDetailResponse = {
    locale,
    section: detailView,
    items,
    stories,
    tagTopics: tagTopics([...new Set(items.flatMap((it) => it.tags))]),
    limit,
    generatedAt: at.toISOString(),
  };

  return locale === "en" ? english.inEnglish(base, detailOverlay) : base;
}

// ---------------------------------------------------------------------------------------------------
// HTTP parsing & response helpers

function parseQuery(req: FastifyRequest): Record<string, string> {
  const raw = req.raw.url ?? "";
  const qIndex = raw.indexOf("?");
  if (qIndex < 0) return {};
  const params = new URLSearchParams(raw.slice(qIndex + 1));
  const out: Record<string, string> = {};
  for (const [key, value] of params) {
    if (!(key in out) && !value.includes("\0")) out[key] = value;
  }
  return out;
}

function clampLimit(raw: string | undefined, fallback: number, max: number): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed)) return fallback;
  return Math.min(Math.max(parsed, 1), max);
}

function sendJsonCached(
  req: FastifyRequest,
  reply: FastifyReply,
  body: unknown,
  etagOf: unknown,
  etagPrefix: string,
  maxAgeSeconds = 60,
) {
  const digest = createHash("sha256").update(JSON.stringify(etagOf)).digest("hex").slice(0, 16);
  const etag = `W/"${etagPrefix}-${digest}"`;
  const cacheControl = `public, max-age=${maxAgeSeconds}, s-maxage=${maxAgeSeconds}`;
  reply
    .header("ETag", etag)
    .header("Cache-Control", cacheControl)
    .header("Vary", "Accept-Encoding")
    .header("X-Accel-Expires", `@${Math.floor(Date.now() / 1000) + maxAgeSeconds}`);
  if (etagMatches(req.headers["if-none-match"], etag)) {
    return reply.code(304).send();
  }
  return reply.type("application/json; charset=utf-8").send(JSON.stringify(body));
}

function registerSectionHttpRoutes(app: FastifyInstance, prefix: "/api/site" | "/api/site/en", defaultLocale: Locale) {
  app.get(`${prefix}/sections`, async (req, reply) => {
    try {
      const q = parseQuery(req);
      const locale: Locale = q.locale === "en" ? "en" : q.locale === "zh" ? "zh" : defaultLocale;
      const track = q.track?.trim() || null;
      const res = await loadSectionsOverview({ locale, track });
      return sendJsonCached(req, reply, res, { ...res, generatedAt: undefined }, `${locale}-sections`, 60);
    } catch (error) {
      req.log.error({ err: error }, "sections overview failed");
      return reply.code(503).header("Cache-Control", "no-store").send({ error: "temporarily_unavailable" });
    }
  });

  app.get(`${prefix}/sections/:slug`, async (req, reply) => {
    try {
      const { slug } = req.params as { slug: string };
      if (!findSection(slug)) {
        return reply
          .code(404)
          .header("Cache-Control", "public, max-age=60")
          .type("application/json; charset=utf-8")
          .send({ error: "section_not_found" });
      }
      const q = parseQuery(req);
      const locale: Locale = q.locale === "en" ? "en" : q.locale === "zh" ? "zh" : defaultLocale;
      const sub = q.sub?.trim() || null;
      const limit = clampLimit(q.limit, DEFAULT_DETAIL_LIMIT, MAX_DETAIL_LIMIT);
      const res = await loadSectionDetail({ slug, sub, limit, locale });
      return sendJsonCached(req, reply, res, { ...res, generatedAt: undefined }, `${locale}-section-${slug}`, 60);
    } catch (error) {
      if (error instanceof SectionNotFoundError) {
        return reply
          .code(404)
          .header("Cache-Control", "public, max-age=60")
          .type("application/json; charset=utf-8")
          .send({ error: "section_not_found" });
      }
      if (error instanceof InvalidSubBlockError) {
        return reply
          .code(400)
          .header("Cache-Control", "no-store")
          .type("application/json; charset=utf-8")
          .send({ error: "invalid_sub_block" });
      }
      req.log.error({ err: error }, "section detail failed");
      return reply.code(503).header("Cache-Control", "no-store").send({ error: "temporarily_unavailable" });
    }
  });
}

// ---------------------------------------------------------------------------------------------------
// Agent & MCP Markdown builders

const escapeMdLink = (title: string) => title.replace(/([[\]])/g, "\\$1");

function renderSectionsOverviewMarkdown(overview: SectionsOverviewResponse): string {
  const head = [
    `# ${SITE.name} 领域区块总览`,
    "",
    `共 ${overview.sections.length} 个核心区块（按赛道划分为 ${overview.tracks.map((t) => `${t.label} ${t.sectionCount} 个`).join("、")}）。目录页：${siteUrl("/sections")}`,
  ];

  const externalLines: string[] = [];
  for (const sec of overview.sections) {
    externalLines.push(
      `## [${sec.code}] ${sec.name}（${sec.trackLabel}）`,
      `链接：${siteUrl(`/sections/${sec.slug}`)} · 近 7 天 ${sec.recent7dCount} 条 · 精选累计 ${sec.totalCount} 条`,
      `简介：${sec.summary}`,
      `细分子块：${sec.subBlocks.map((sub) => `${sub.name} (${sub.slug}: 近7天 ${sub.recent7dCount} / 总计 ${sub.totalCount})`).join("、")}`,
    );
    if (sec.recentItems.length > 0) {
      externalLines.push("最新精选：");
      sec.recentItems.forEach((it, idx) => {
        const when = it.publishedAt ? stamp(it.publishedAt) : stamp(it.timelineAt);
        externalLines.push(`  ${idx + 1}. [${escapeMdLink(it.title)}](${itemUrl(it.id)}) · ${it.source.name} · ${when}`);
      });
    }
    externalLines.push("");
  }

  return formatAgentAnswer(head, externalLines.length > 0 ? externalLines : null, [
    "先向用户概述各大区块的覆盖重点与近 7 天活跃度，再引导查看具体区块或子块。",
    `需要某个区块或细分子块的完整动态流时，使用 get_section_feed 传入对应的 slug（及可选的 sub）。`,
  ]);
}

function renderSectionFeedMarkdown(detail: SectionDetailResponse): string {
  const sec = detail.section;
  const activeSub = sec.activeSubBlock
    ? sec.subBlocks.find((sub) => sub.slug === sec.activeSubBlock) ?? null
    : null;
  const scopeTitle = activeSub ? `${sec.name} · ${activeSub.name}` : sec.name;
  const pageLink = activeSub
    ? siteUrl(`/sections/${sec.slug}?sub=${encodeURIComponent(activeSub.slug)}`)
    : siteUrl(`/sections/${sec.slug}`);

  const head = [
    `# ${SITE.name} 区块动态 · [${sec.code}] ${scopeTitle}`,
    "",
    `${activeSub ? activeSub.description : sec.summary}`,
    `近 7 天精选 ${sec.recent7dCount} 条 · 区块精选累计 ${sec.totalCount} 条 · 共收录 ${sec.poolTotalCount} 条 · 页面：${pageLink}`,
  ];

  if (detail.items.length === 0 && detail.stories.length === 0) {
    return formatAgentAnswer(
      [...head, "", "当前筛选范围内暂无公开精选条目。"],
      null,
      [
        "如实说明该区块或子块当前暂无精选条目，不要凭训练记忆编造近期情报。",
        activeSub ? `可去掉 sub 参数查看「${sec.name}」整个区块的动态。` : "可改查其它区块或全站最新动态。",
      ],
    );
  }

  const data: string[] = [];
  if (detail.stories.length > 0) {
    data.push("【关联聚合事件】");
    detail.stories.forEach((st, idx) => {
      data.push(
        `${idx + 1}. [${escapeMdLink(st.title)}](${storyUrl(st.publicId)}) · ${st.sourceCount} 个信源 / ${st.reportCount} 篇报道 · 最新 ${stamp(st.latestAt)}`,
        ...(st.summary ? [`   综述：${st.summary}`] : []),
      );
    });
    data.push("");
  }

  if (detail.items.length > 0) {
    data.push("【最新精选动态】");
    detail.items.forEach((it, idx) => {
      const when = it.publishedAt ? stamp(it.publishedAt) : stamp(it.timelineAt);
      data.push(
        `${idx + 1}. [${escapeMdLink(it.title)}](${itemUrl(it.id)}) · ${it.source.name} · ${when}`,
        ...(it.summary ? [`   摘要：${it.summary}`] : []),
      );
    });
    data.push("");
  }

  return formatAgentAnswer(head, data, [
    "先概括该区块近期最受关注的事件，再按时间顺序列出关键条目并附上站内链接与来源。",
    "仅依据上方返回的数据作答，重要细节提醒用户核对原文。",
  ]);
}

const GET_SECTIONS_INPUT = z.strictObject({
  track: z.string().optional().describe("Optional section track key to filter the 6 domain sections."),
});

const GET_SECTION_FEED_INPUT = z.strictObject({
  slug: z.string().min(1).max(80).describe("Section slug (one of the 6 major domain sections)."),
  sub: z.string().optional().describe("Optional sub-block slug belonging to the section."),
  limit: z.number().int().min(1).max(MAX_AGENT_LIMIT).optional().describe(`Maximum items to return (1–${MAX_AGENT_LIMIT}, default ${DEFAULT_AGENT_LIMIT}).`),
});

const SECTION_ABILITIES: AgentAbility[] = [
  {
    path: "/sections",
    title: "领域区块导航",
    ask: "按核心区块与细分子块查看各方向动态概览",
    answer: async () => renderSectionsOverviewMarkdown(await loadSectionsOverview({ locale: "zh" })),
    etagPrefix: "agent-sections",
    cacheControl: "public, max-age=60, must-revalidate",
    mcp: {
      tool: "get_sections",
      use: "for browsing the 6 major domain sections and 24 sub-blocks with 7-day and total counts",
      description: `List ${SITE.name}'s 6 domain sections and 24 sub-blocks (optionally filtered by track), including 7-day and total selected counts and recent highlights.`,
      input: GET_SECTIONS_INPUT,
      run: async (args) => {
        const track = typeof args.track === "string" && args.track.trim() !== "" ? args.track.trim() : null;
        const overview = await loadSectionsOverview({ locale: "zh", track });
        return {
          text: renderSectionsOverviewMarkdown(overview),
          structured: {
            schemaVersion: 1,
            activeTrack: overview.activeTrack,
            tracks: overview.tracks,
            sections: overview.sections,
          },
        };
      },
    },
  },
  {
    path: "/section-feed",
    title: "区块精选流",
    ask: "查看焦点区块的最新精选动态与关联事件",
    answer: async () => {
      const first = SECTIONS[0];
      if (!first) return `# ${SITE.name} 区块精选流\n\n当前未配置区块。\n`;
      const detail = await loadSectionDetail({ slug: first.slug, limit: DEFAULT_AGENT_LIMIT, locale: "zh" });
      return renderSectionFeedMarkdown(detail);
    },
    etagPrefix: "agent-section-feed",
    cacheControl: "public, max-age=60, must-revalidate",
    mcp: {
      tool: "get_section_feed",
      use: "for reading the filtered feed and related stories of a specific section or sub-block",
      description: `Get selected items and related multi-source stories for one of ${SITE.name}'s 6 sections (by slug) and an optional sub-block (sub).`,
      input: GET_SECTION_FEED_INPUT,
      run: async (args) => {
        const slug = typeof args.slug === "string" ? args.slug.trim() : "";
        const sub = typeof args.sub === "string" && args.sub.trim() !== "" ? args.sub.trim() : null;
        const limit = typeof args.limit === "number"
          ? Math.min(Math.max(Math.trunc(args.limit), 1), MAX_AGENT_LIMIT)
          : DEFAULT_AGENT_LIMIT;
        try {
          const detail = await loadSectionDetail({ slug, sub, limit, locale: "zh" });
          return {
            text: renderSectionFeedMarkdown(detail),
            structured: {
              schemaVersion: 1,
              section: detail.section,
              items: detail.items,
              stories: detail.stories,
            },
          };
        } catch (error) {
          if (error instanceof SectionNotFoundError) {
            const validSlugs = SECTIONS.map((s) => s.slug);
            return {
              text: `# 未找到区块「${slug}」\n\n可用区块 slug：${validSlugs.join("、")}。\n`,
              structured: {
                schemaVersion: 1,
                error: "section_not_found",
                validSlugs,
              },
            };
          }
          if (error instanceof InvalidSubBlockError) {
            const sec = findSection(slug);
            const validSubBlocks = sec ? sec.subBlocks.map((sb) => sb.slug) : [];
            return {
              text: `# 子块「${sub ?? ""}」不属于区块「${slug}」\n\n可用子块 slug：${validSubBlocks.join("、")}。\n`,
              structured: {
                schemaVersion: 1,
                error: "invalid_sub_block",
                sectionSlug: slug,
                validSubBlocks,
              },
            };
          }
          throw error;
        }
      },
    },
  },
];

export const sectionsServerModule: ServerModule = defineServerModule({
  name: "sections",

  http(app) {
    registerSectionHttpRoutes(app, "/api/site", "zh");
    registerSectionHttpRoutes(app, "/api/site/en", "en");
    registerAgriHttpRoutes(app, "/api/site", "zh");
    registerAgriHttpRoutes(app, "/api/site/en", "en");
  },

  agent: {
    abilities: [...SECTION_ABILITIES, ...AGRI_ABILITIES],
  },

  llms() {
    const agri = agriLlmsEntries();
    return {
      api: [
        `- [站内接口 · 区块总览](${siteUrl("/api/site/sections")}): 6 大区块与 24 个细分子块的近 7 天及累计精选统计（支持 ?track= 与 ?locale=zh|en）`,
        `- [站内接口 · 区块详情](${siteUrl("/api/site/sections/{slug}")}): 指定区块或子块（?sub=）的精选动态流与关联事件`,
        ...agri.api,
      ],
      pages: [
        `- [区块](${siteUrl("/sections")}): 按 ${SECTION_TRACKS.map((tr) => tr.label).join("、")} 浏览 ${SECTIONS.length} 大核心区块与 ${SECTIONS.length * 4} 个细分子块`,
        ...SECTIONS.map((s) => `- [区块 · ${s.name}](${siteUrl(`/sections/${s.slug}`)}): ${s.summary}`),
        ...agri.pages,
      ],
    };
  },

  sitemap: {
    async entries(withRevisions: boolean): Promise<SitemapEntry[]> {
      const index = await getSectionIndex();
      const allLatest = SECTIONS
        .map((s) => (index.bySection.get(s.slug) ?? [])[0]?.at ?? null)
        .filter((d): d is Date => d !== null)
        .sort((a, b) => b.getTime() - a.getTime())[0] ?? null;

      const overviewRevision = withRevisions
        ? sha256(
            stableJson(
              SECTIONS.map((s) => [
                s.slug,
                (index.bySection.get(s.slug) ?? []).map((seat) => [seat.id, seat.revision]),
              ]),
            ),
          )
        : undefined;

      const list: SitemapEntry[] = [
        {
          loc: "/sections",
          lastmod: allLatest,
          revision: overviewRevision,
          changefreq: "hourly",
          priority: 0.8,
          english: true,
        },
        ...agriSitemapEntries(),
      ];

      for (const section of SECTIONS) {
        const seats = index.bySection.get(section.slug) ?? [];
        list.push({
          loc: `/sections/${section.slug}`,
          lastmod: seats[0]?.at ?? null,
          revision: withRevisions
            ? sha256(stableJson([section.slug, seats.map((seat) => [seat.id, seat.revision])]))
            : undefined,
          changefreq: "daily",
          priority: 0.7,
          english: true,
        });
      }

      return list;
    },
  },

  async english() {
    const [overview, sugarcane, journals, resources] = await Promise.all([
      loadSectionsOverview({ locale: "zh" }),
      loadSugarcaneBoard({ locale: "zh" }),
      loadJournalsBoard({ locale: "zh" }),
      loadResourcesBoard({ locale: "zh" }),
    ]);
    const lists = await Promise.all([
      english.textsIn(overview, overviewOverlay),
      english.textsIn(sugarcane, (res) => res),
      english.textsIn(journals, (res) => res),
      english.textsIn(resources, (res) => res),
    ]);
    return lists.flat();
  },
});
