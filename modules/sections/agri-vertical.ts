import { createHash } from "node:crypto";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { etagMatches } from "@aihot/contracts/http-policy";
import type { Locale } from "@aihot/contracts/i18n";
import type { FeedItemSummary } from "@aihot/contracts/site";
import { SITE } from "@aihot/site";
import { sql } from "@aihot/backend/db";
import { cachedByKey } from "@aihot/backend/lib/cache";
import type { AgentAbility, SitemapEntry } from "@aihot/backend/modules";
import { answer as formatAgentAnswer, stamp } from "@aihot/backend/publication/agent";
import * as english from "@aihot/backend/publication/english";
import { ITEM_COLUMNS, ITEM_FROM, toFeedItemSummary, type ItemRow } from "@aihot/backend/publication/items";
import { itemUrl, siteUrl } from "@aihot/backend/publication/links";
import { publicSourceName } from "@aihot/backend/publication/rules";
import { listedCondition } from "@aihot/backend/publication/scope";
import { tagTopics } from "@aihot/backend/publication/topics";
import { proxiedImage } from "@aihot/backend/media/imgproxy";
import type {
  CuratedAgriPortal,
  JournalKind,
  JournalsBoardResponse,
  JournalSourceEntry,
  ResourceKind,
  ResourcesBoardResponse,
  SugarcaneBoardResponse,
  SugarcaneLane,
  SugarcaneSourceSummary,
} from "./agri-types.ts";

const SUGARCANE_SOURCE_IDS = [
  "rss-yntw-sugar",
  "web-yngzs-sugarcane",
  "rss-jsr-sugarcane",
  "json-crossref-sugar-tech",
  "web-cultivar-br",
  "rss-chinimandi",
  "rss-ragus-sugar",
  "rss-sugar-assoc",
  "atom-arxiv-sugarcane",
  "json-crossref-sugarcane",
  "web-gxaas-sugarcane",
  "rss-novacana",
] as const;

const SUGARCANE_PATTERN = "甘蔗|糖业|蔗糖|桂糖|糖料蔗|sugarcane|saccharum|cane sugar";

const SUGARCANE_LANES: readonly SugarcaneLane[] = ["all", "breeding", "machinery", "market"];
const JOURNAL_KINDS: readonly JournalKind[] = ["all", "journal", "preprint", "institute", "media"];
const RESOURCE_KINDS: readonly ResourceKind[] = ["all", "dataset", "equipment", "policy"];

const CURATED_PORTALS: CuratedAgriPortal[] = [
  {
    id: "portal-caas-ics",
    name: "中国农科院作物科学研究所 · 科研进展",
    nameEn: "CAAS Institute of Crop Sciences · Research",
    kind: "dataset",
    access: "官网公开 · 每日追踪",
    accessEn: "Official Portal · Tracked",
    summary: "覆盖主粮与经济作物泛基因组、高产耐逆新品种审定及设计育种一线成果。",
    summaryEn: "Crop pan-genomics, stress-resilient cultivar releases, and molecular design breeding advances.",
    url: "https://ics.caas.cn/xwdt/kyjz1/index.htm",
  },
  {
    id: "portal-gxaas-sugarcane",
    name: "广西农科院甘蔗研究所 · 桂糖科研",
    nameEn: "GXAAS Sugarcane Research Institute",
    kind: "equipment",
    access: "官网公开 · 甘蔗专项",
    accessEn: "Official Portal · Sugarcane",
    summary: "广西糖料蔗主产区高糖高产桂糖品种选育、机械化收获示范与国际糖业交流动态。",
    summaryEn: "Gui-series high-sugar breeding, mechanized harvesting trials, and regional sugar technology updates.",
    url: "http://www.gxaas.net/front/126",
  },
  {
    id: "portal-cas-igdb",
    name: "中科院遗传与发育生物学研究所",
    nameEn: "CAS Institute of Genetics and Developmental Biology",
    kind: "dataset",
    access: "官网公开 · 科研前沿",
    accessEn: "Official Portal · Research",
    summary: "植物引导编辑、染色体工程、共生固氮机制与节水农业等国家队突破进展。",
    summaryEn: "Plant prime editing, chromosome engineering, symbiotic nitrogen fixation, and water-saving agriculture.",
    url: "https://genetics.cas.cn/dtxw/kyjz/",
  },
  {
    id: "portal-catas",
    name: "中国热带农业科学院 · 科研要闻",
    nameEn: "Chinese Academy of Tropical Agricultural Sciences",
    kind: "dataset",
    access: "官网公开 · 热作科研",
    accessEn: "Official Portal · Tropical Ag",
    summary: "甘蔗、木薯、天然橡胶与热带作物种质资源创新与加工技术公开成果。",
    summaryEn: "Tropical crop germplasm innovation and processing technologies including sugarcane and cassava.",
    url: "https://www.catas.cn/channels/5.html",
  },
  {
    id: "portal-usda-aphis",
    name: "USDA-APHIS 农业生物安全与基因编辑审查",
    nameEn: "USDA-APHIS Biotechnology Regulatory News",
    kind: "policy",
    access: "美国农业部公有领域",
    accessEn: "US Government Public Domain",
    summary: "基因编辑作物监管豁免判定、植物检疫与跨境病虫害防控官方公告。",
    summaryEn: "Gene-edited crop regulatory status confirmations, plant quarantine, and biosecurity notices.",
    url: "https://www.aphis.usda.gov/news",
  },
  {
    id: "portal-farmer-policy",
    name: "农民日报 · 中国农网（农业农村部主管）",
    nameEn: "Farmers' Daily · China Agriculture Network",
    kind: "policy",
    access: "部委主管媒体 · 公开可读",
    accessEn: "Ministry Media · Public",
    summary: "国内高标准农田、种业振兴政策、智能农机补贴与智慧农业政策一线解读。",
    summaryEn: "Domestic farmland policy, seed revitalization, machinery subsidies, and smart farming briefings.",
    url: "https://www.farmer.com.cn/",
  },
  {
    id: "portal-biorxiv-plant",
    name: "bioRxiv 植物科学 / 合成生物开放预印本",
    nameEn: "bioRxiv Plant Biology & SynBio Preprints",
    kind: "dataset",
    access: "OA 预印本 · 全文可读",
    accessEn: "Open Preprints · Full Text",
    summary: "最快触达全球植物基因组、CRISPR 递送工具、根际微生物与代谢工程未刊首发手稿。",
    summaryEn: "Early preprints covering plant genomics, CRISPR tools, rhizosphere microbiomes, and metabolic engineering.",
    url: "https://www.biorxiv.org/collection/plant-biology",
  },
  {
    id: "portal-jsr-ojs",
    name: "Journal of Sugarcane Research (ICAR-SBI)",
    nameEn: "Journal of Sugarcane Research (OJS)",
    kind: "equipment",
    access: "OA 同行评议 · RSS 直连",
    accessEn: "Open Access · Peer Reviewed",
    summary: "印度甘蔗育种所官方开放获取期刊，专注甘蔗抗逆育种、病害防控与农艺栽培。",
    summaryEn: "Peer-reviewed open access journal focused on sugarcane breeding, pathology, and agronomy.",
    url: "https://epubs.icar.org.in/index.php/JSR",
  },
];

function classifySugarcaneLane(row: ItemRow): Exclude<SugarcaneLane, "all"> {
  const cat = row.category ?? "";
  const hay = `${row.title} ${row.summary ?? ""} ${row.tags.join(" ")}`.toLowerCase();
  if (
    cat === "tech-product" ||
    cat === "field-case" ||
    /收割机|农机|无人机|装备|压榨|传感器|遥感|灌溉|harvest|machinery|drone|mill|sensor|irrigation|equipment/.test(hay)
  ) {
    return "machinery";
  }
  if (cat === "paper" || cat === "breakthrough" || /基因|育种|品种|转录组|snp|qtl|crispr|genome|breeding|cultivar/.test(hay)) {
    return "breeding";
  }
  return "market";
}

function classifyJournalKind(id: string, kind: string, name: string, tags: string[]): Exclude<JournalKind, "all"> {
  const hay = `${id} ${name} ${tags.join(" ")}`.toLowerCase();
  if (id.includes("arxiv") || id.includes("biorxiv") || hay.includes("预印本")) return "preprint";
  if (
    id.startsWith("web-cas-") ||
    id.startsWith("web-caas-") ||
    id.startsWith("web-ics-") ||
    id.startsWith("web-ias-") ||
    id.startsWith("web-cafs-") ||
    id.startsWith("web-catas-") ||
    id.startsWith("web-gxaas-") ||
    id.startsWith("web-yngzs-") ||
    id.startsWith("web-hzau-") ||
    id.startsWith("web-nwafu-") ||
    id.startsWith("web-wur-") ||
    id.startsWith("web-aphis-") ||
    id === "web-farmer-news" ||
    id === "rss-irri-news" ||
    id === "rss-fao-news" ||
    id === "rss-un-climate-food" ||
    id === "rss-jic" ||
    id === "json-jic-wp" ||
    hay.includes("官方科研") ||
    hay.includes("研究所") ||
    hay.includes("农科院")
  ) {
    return "institute";
  }
  if (
    id.startsWith("json-crossref-") ||
    id.startsWith("rss-sd-") ||
    id.startsWith("rss-nature-") ||
    id.startsWith("rss-frontiers-") ||
    id.startsWith("rss-mdpi-") ||
    id === "rss-science-aaas" ||
    id === "rss-pnas" ||
    id === "rss-new-phytologist" ||
    id === "rss-wiley-plant-journal" ||
    id === "rss-jsr-sugarcane" ||
    hay.includes("期刊") ||
    kind === "json_list" && id.includes("crossref")
  ) {
    return "journal";
  }
  return "media";
}

function feedListOverlay<T extends { items: FeedItemSummary[] }>(res: T, copy: english.Copy): T {
  return {
    ...res,
    items: res.items.map((item) => english.feedItem(item, copy)),
  };
}

const sugarcaneOverlay: english.Overlay<SugarcaneBoardResponse> = (res, copy) => ({
  ...feedListOverlay(res, copy),
  sources: res.sources.map((s) => ({ ...s, name: copy.one("name", s.name) })),
});

const journalsOverlay: english.Overlay<JournalsBoardResponse> = (res, copy) => ({
  ...res,
  sources: res.sources.map((s) => ({
    ...s,
    name: copy.one("name", s.name),
    latestItem: s.latestItem && { ...s.latestItem, title: copy.one("headline", s.latestItem.title) },
  })),
});

const sugarcaneCache = cachedByKey<{ lane: SugarcaneLane; limit: number }, SugarcaneBoardResponse>(
  ({ lane, limit }) => `${lane}:${limit}`,
  async ({ lane, limit }) => {
    const now = new Date();
    const [rows, sourceRows] = await Promise.all([
      sql<ItemRow[]>`
        SELECT ${ITEM_COLUMNS}
        ${ITEM_FROM}
        WHERE ${listedCondition(now)}
          AND (p.source_id IN ${sql([...SUGARCANE_SOURCE_IDS])} OR p.search_text ~* ${SUGARCANE_PATTERN})
        ORDER BY p.selected DESC, p.timeline_at DESC
        LIMIT 120`,
      sql<Array<{ id: string; name: string; icon_url: string | null; total: string; selected: string; avg_score: string | null; latest_at: Date | null }>>`
        SELECT s.id, s.name, s.icon_url,
               count(p.article_id)::text AS total,
               count(p.article_id) FILTER (WHERE p.selected AND p.seat)::text AS selected,
               round(avg(p.score))::text AS avg_score,
               max(p.timeline_at) AS latest_at
        FROM sources s
        LEFT JOIN publications p ON p.source_id = s.id AND ${listedCondition(now)}
        WHERE s.enabled AND s.id IN ${sql([...SUGARCANE_SOURCE_IDS])}
        GROUP BY s.id, s.name, s.icon_url
        ORDER BY count(p.article_id) DESC, s.id`,
    ]);

    const weekAgo = now.getTime() - 7 * 86_400_000;
    const lanes: Record<SugarcaneLane, number> = { all: rows.length, breeding: 0, machinery: 0, market: 0 };
    const filtered: FeedItemSummary[] = [];
    let selectedCount = 0;
    let recent7dCount = 0;

    for (const row of rows) {
      if (row.selected && row.seat) selectedCount += 1;
      if (row.timeline_at.getTime() >= weekAgo) recent7dCount += 1;
      const bucket = classifySugarcaneLane(row);
      lanes[bucket] += 1;
      if (lane === "all" || lane === bucket) {
        if (filtered.length < limit) filtered.push(toFeedItemSummary(row));
      }
    }

    const sources: SugarcaneSourceSummary[] = sourceRows.map((s) => ({
      id: s.id,
      name: publicSourceName(s.name),
      iconUrl: s.icon_url ? proxiedImage(s.icon_url, "avatar") : null,
      totalCount: Number(s.total),
      selectedCount: Number(s.selected),
      avgScore: s.avg_score !== null ? Number(s.avg_score) : null,
      latestAt: s.latest_at ? s.latest_at.toISOString() : null,
    }));

    return {
      activeLane: lane,
      summary: {
        totalCount: rows.length,
        selectedCount,
        recent7dCount,
        sourceCount: sources.length,
      },
      lanes,
      sources,
      items: filtered,
      tagTopics: tagTopics([...new Set(filtered.flatMap((it) => it.tags))]),
      generatedAt: now.toISOString(),
    };
  },
  { freshMs: 30_000, maxStaleMs: 60_000, maxKeys: 12 },
);

export async function loadSugarcaneBoard(opts: { lane?: string | null; locale?: Locale; limit?: number } = {}): Promise<SugarcaneBoardResponse> {
  const lane: SugarcaneLane = SUGARCANE_LANES.includes(opts.lane as SugarcaneLane) ? (opts.lane as SugarcaneLane) : "all";
  const locale: Locale = opts.locale ?? "zh";
  const limit = Math.min(Math.max(opts.limit ?? 40, 1), 60);
  const base = await sugarcaneCache({ lane, limit });
  return locale === "en" ? english.inEnglish(base, sugarcaneOverlay) : base;
}

const journalsCache = cachedByKey<JournalKind, JournalsBoardResponse>(
  (kind) => kind,
  async (activeKind) => {
    const now = new Date();
    const rows = await sql<
      Array<{
        id: string;
        name: string;
        kind: string;
        tier: string;
        tags: string[];
        icon_url: string | null;
        site_fulltext: boolean;
        fail_count: number;
        total_cnt: string;
        recent_7d: string;
        recent_30d: string;
        selected_cnt: string;
        avg_score: string | null;
        max_score: string | null;
        latest_at: Date | null;
        top_id: string | null;
        top_title: string | null;
        top_score: number | null;
        top_at: Date | null;
      }>
    >`
      SELECT s.id, s.name, s.kind, s.tier, s.tags, s.icon_url, s.site_fulltext, s.fail_count,
             count(p.article_id)::text AS total_cnt,
             count(p.article_id) FILTER (WHERE p.timeline_at >= now() - interval '7 days')::text AS recent_7d,
             count(p.article_id) FILTER (WHERE p.timeline_at >= now() - interval '30 days')::text AS recent_30d,
             count(p.article_id) FILTER (WHERE p.selected AND p.seat)::text AS selected_cnt,
             round(avg(p.score))::text AS avg_score,
             round(max(p.score))::text AS max_score,
             max(p.timeline_at) AS latest_at,
             top.article_id AS top_id, top.title AS top_title, top.score AS top_score, top.timeline_at AS top_at
      FROM sources s
      LEFT JOIN publications p ON p.source_id = s.id AND ${listedCondition(now)}
      LEFT JOIN LATERAL (
        SELECT p2.article_id, p2.title, p2.score, p2.timeline_at
        FROM publications p2
        WHERE p2.source_id = s.id AND ${listedCondition(now)}
        ORDER BY p2.selected DESC, p2.score DESC NULLS LAST, p2.timeline_at DESC
        LIMIT 1
      ) top ON true
      WHERE s.enabled
      GROUP BY s.id, s.name, s.kind, s.tier, s.tags, s.icon_url, s.site_fulltext, s.fail_count,
               top.article_id, top.title, top.score, top.timeline_at
      ORDER BY count(p.article_id) FILTER (WHERE p.selected AND p.seat) DESC,
               avg(p.score) DESC NULLS LAST,
               count(p.article_id) DESC,
               s.id`;

    const kinds: Record<JournalKind, number> = { all: rows.length, journal: 0, preprint: 0, institute: 0, media: 0 };
    let healthyCount = 0;
    let fulltextCount = 0;
    let recent30dItems = 0;
    let selectedCount = 0;

    const entries: JournalSourceEntry[] = [];
    for (const r of rows) {
      if (r.fail_count === 0) healthyCount += 1;
      if (r.site_fulltext) fulltextCount += 1;
      const r30 = Number(r.recent_30d);
      const sel = Number(r.selected_cnt);
      recent30dItems += r30;
      selectedCount += sel;
      const categoryKind = classifyJournalKind(r.id, r.kind, r.name, r.tags ?? []);
      kinds[categoryKind] += 1;
      if (activeKind !== "all" && categoryKind !== activeKind) continue;
      entries.push({
        id: r.id,
        name: publicSourceName(r.name),
        kind: r.kind,
        categoryKind,
        tier: r.tier,
        iconUrl: r.icon_url ? proxiedImage(r.icon_url, "avatar") : null,
        siteFulltext: r.site_fulltext,
        failCount: r.fail_count,
        totalCount: Number(r.total_cnt),
        recent7dCount: Number(r.recent_7d),
        recent30dCount: r30,
        selectedCount: sel,
        avgScore: r.avg_score !== null ? Number(r.avg_score) : null,
        maxScore: r.max_score !== null ? Number(r.max_score) : null,
        latestAt: r.latest_at ? r.latest_at.toISOString() : null,
        latestItem: r.top_id && r.top_title && r.top_at
          ? { id: r.top_id, title: r.top_title, score: r.top_score !== null ? Number(r.top_score) : null, at: r.top_at.toISOString() }
          : null,
      });
    }

    return {
      activeKind,
      summary: {
        sourceCount: rows.length,
        healthyCount,
        fulltextCount,
        recent30dItems,
        selectedCount,
      },
      kinds,
      sources: entries,
      generatedAt: now.toISOString(),
    };
  },
  { freshMs: 30_000, maxStaleMs: 60_000, maxKeys: 8 },
);

export async function loadJournalsBoard(opts: { kind?: string | null; locale?: Locale } = {}): Promise<JournalsBoardResponse> {
  const activeKind: JournalKind = JOURNAL_KINDS.includes(opts.kind as JournalKind) ? (opts.kind as JournalKind) : "all";
  const locale: Locale = opts.locale ?? "zh";
  const base = await journalsCache(activeKind);
  return locale === "en" ? english.inEnglish(base, journalsOverlay) : base;
}

function classifyResourceKind(row: ItemRow): Exclude<ResourceKind, "all"> {
  const tags = row.tags ?? [];
  if (tags.includes("政策/审批") || tags.includes("生物安全审批") || row.category === "policy") return "policy";
  if (tags.includes("开源/数据集") || tags.includes("单细胞与空间组学") || tags.includes("农业大模型") || row.category === "paper") return "dataset";
  return "equipment";
}

const resourcesCache = cachedByKey<ResourceKind, ResourcesBoardResponse>(
  (kind) => kind,
  async (activeKind) => {
    const now = new Date();
    const rows = await sql<ItemRow[]>`
      SELECT ${ITEM_COLUMNS}
      ${ITEM_FROM}
      WHERE ${listedCondition(now)}
        AND (
          p.tags && ARRAY['开源/数据集','装备/产品','无人农机','农业机器人','农业大模型','生物安全审批','生物制造与农资']::text[]
          OR p.category IN ('tech-product', 'policy')
        )
      ORDER BY p.selected DESC, p.timeline_at DESC
      LIMIT 90`;

    const counts: Record<ResourceKind, number> = { all: rows.length, dataset: 0, equipment: 0, policy: 0 };
    const filtered: FeedItemSummary[] = [];
    for (const row of rows) {
      const bucket = classifyResourceKind(row);
      counts[bucket] += 1;
      if (activeKind === "all" || activeKind === bucket) {
        if (filtered.length < 36) filtered.push(toFeedItemSummary(row));
      }
    }

    const portals = activeKind === "all" ? CURATED_PORTALS : CURATED_PORTALS.filter((p) => p.kind === activeKind);
    return {
      activeKind,
      counts,
      items: filtered,
      tagTopics: tagTopics([...new Set(filtered.flatMap((it) => it.tags))]),
      portals,
      generatedAt: now.toISOString(),
    };
  },
  { freshMs: 30_000, maxStaleMs: 60_000, maxKeys: 8 },
);

export async function loadResourcesBoard(opts: { kind?: string | null; locale?: Locale } = {}): Promise<ResourcesBoardResponse> {
  const activeKind: ResourceKind = RESOURCE_KINDS.includes(opts.kind as ResourceKind) ? (opts.kind as ResourceKind) : "all";
  const locale: Locale = opts.locale ?? "zh";
  const base = await resourcesCache(activeKind);
  return locale === "en" ? english.inEnglish(base, feedListOverlay) : base;
}

function parseQuery(req: FastifyRequest): Record<string, string> {
  const raw = req.raw.url ?? "";
  const qIndex = raw.indexOf("?");
  if (qIndex < 0) return {};
  const out: Record<string, string> = {};
  for (const [key, value] of new URLSearchParams(raw.slice(qIndex + 1))) {
    if (!(key in out) && !value.includes("\0")) out[key] = value;
  }
  return out;
}

function sendCached(req: FastifyRequest, reply: FastifyReply, body: unknown, etagOf: unknown, prefix: string) {
  const digest = createHash("sha256").update(JSON.stringify(etagOf)).digest("hex").slice(0, 16);
  const etag = `W/"${prefix}-${digest}"`;
  reply
    .header("ETag", etag)
    .header("Cache-Control", "public, max-age=60, s-maxage=60")
    .header("Vary", "Accept-Encoding")
    .header("X-Accel-Expires", `@${Math.floor(Date.now() / 1000) + 60}`);
  if (etagMatches(req.headers["if-none-match"], etag)) return reply.code(304).send();
  return reply.type("application/json; charset=utf-8").send(JSON.stringify(body));
}

export function registerAgriHttpRoutes(app: FastifyInstance, prefix: "/api/site" | "/api/site/en", defaultLocale: Locale): void {
  app.get(`${prefix}/agri/sugarcane`, async (req, reply) => {
    try {
      const q = parseQuery(req);
      const locale: Locale = q.locale === "en" ? "en" : q.locale === "zh" ? "zh" : defaultLocale;
      const res = await loadSugarcaneBoard({ lane: q.lane, locale });
      return sendCached(req, reply, res, { ...res, generatedAt: undefined }, `${locale}-sugarcane-${res.activeLane}`);
    } catch (error) {
      req.log.error({ err: error }, "agri sugarcane failed");
      return reply.code(503).header("Cache-Control", "no-store").send({ error: "temporarily_unavailable" });
    }
  });

  app.get(`${prefix}/agri/journals`, async (req, reply) => {
    try {
      const q = parseQuery(req);
      const locale: Locale = q.locale === "en" ? "en" : q.locale === "zh" ? "zh" : defaultLocale;
      const res = await loadJournalsBoard({ kind: q.kind, locale });
      return sendCached(req, reply, res, { ...res, generatedAt: undefined }, `${locale}-journals-${res.activeKind}`);
    } catch (error) {
      req.log.error({ err: error }, "agri journals failed");
      return reply.code(503).header("Cache-Control", "no-store").send({ error: "temporarily_unavailable" });
    }
  });

  app.get(`${prefix}/agri/resources`, async (req, reply) => {
    try {
      const q = parseQuery(req);
      const locale: Locale = q.locale === "en" ? "en" : q.locale === "zh" ? "zh" : defaultLocale;
      const res = await loadResourcesBoard({ kind: q.kind, locale });
      return sendCached(req, reply, res, { ...res, generatedAt: undefined }, `${locale}-resources-${res.activeKind}`);
    } catch (error) {
      req.log.error({ err: error }, "agri resources failed");
      return reply.code(503).header("Cache-Control", "no-store").send({ error: "temporarily_unavailable" });
    }
  });
}

export const AGRI_ABILITIES: AgentAbility[] = [
  {
    path: "/sugarcane",
    title: "甘蔗全产业链脉冲",
    ask: "汇总近期甘蔗育种、收获机械与糖业产区供需动态",
    answer: async () => {
      const board = await loadSugarcaneBoard({ lane: "all", locale: "zh", limit: 15 });
      const head = [
        `# ${SITE.name} 甘蔗全产业链专版`,
        "",
        `追踪 ${board.summary.sourceCount} 路核心甘蔗信源，收录 ${board.summary.totalCount} 条（精选 ${board.summary.selectedCount} 条 · 近 7 天 ${board.summary.recent7dCount} 条）。页内看板：${siteUrl("/sugarcane")}`,
      ];
      const lines = board.items.map((it, idx) => {
        const score = it.score !== null ? ` · ${Math.round(it.score)} 分` : "";
        return `${idx + 1}. [${it.title.replace(/([[\]])/g, "\\$1")}](${itemUrl(it.id)}) · ${it.source.name}${score} · ${stamp(new Date(it.timelineAt))}`;
      });
      return formatAgentAnswer(head, lines.length ? lines : null, ["优先列出高分科研突破与主产区政策动态，附上原文/站内链接。"]);
    },
    etagPrefix: "agent-sugarcane",
    cacheControl: "public, max-age=60, must-revalidate",
    mcp: {
      tool: "get_sugarcane_pulse",
      use: "for reading sugarcane breeding papers, harvesting machinery updates, and sugar market news",
      description: `Get ${SITE.name}'s dedicated Sugarcane & Sugar industry briefing across breeding, machinery, and market lanes.`,
      input: z.object({
        lane: z.enum(["all", "breeding", "machinery", "market"]).optional().describe("Filter lane: all, breeding, machinery, or market"),
      }),
      run: async (args) => {
        const lane = typeof args.lane === "string" ? args.lane : "all";
        const board = await loadSugarcaneBoard({ lane, locale: "zh", limit: 15 });
        const head = [
          `# ${SITE.name} 甘蔗全产业链专版`,
          "",
          `追踪 ${board.summary.sourceCount} 路核心甘蔗信源，收录 ${board.summary.totalCount} 条（精选 ${board.summary.selectedCount} 条 · 近 7 天 ${board.summary.recent7dCount} 条）。页内看板：${siteUrl("/sugarcane")}`,
        ];
        const lines = board.items.map((it, idx) => {
          const score = it.score !== null ? ` · ${Math.round(it.score)} 分` : "";
          return `${idx + 1}. [${it.title.replace(/([[\]])/g, "\\$1")}](${itemUrl(it.id)}) · ${it.source.name}${score} · ${stamp(new Date(it.timelineAt))}`;
        });
        return {
          text: formatAgentAnswer(head, lines.length ? lines : null, ["优先列出高分科研突破与主产区政策动态，附上原文/站内链接。"]),
          structured: { schemaVersion: 1, ...board },
        };
      },
    },
  },
];

export function agriLlmsEntries() {
  return {
    api: [
      `- [站内接口 · 甘蔗全链专版](${siteUrl("/api/site/agri/sugarcane")}): 甘蔗育种、智能收获农机与产区供需动态（支持 ?lane=all|breeding|machinery|market）`,
      `- [站内接口 · 顶刊与院所榜](${siteUrl("/api/site/agri/journals")}): ${SITE.name} 全站信源近 30 天发文量、均分与全文可用状态排行`,
      `- [站内接口 · 农科开放资源](${siteUrl("/api/site/agri/resources")}): 开放农学数据集、装备新品与官方审批直达索引`,
    ],
    pages: [
      `- [甘蔗专版](${siteUrl("/sugarcane")}): 甘蔗科研育种、桂糖农机与全球主产区行情专题看板`,
      `- [顶刊与院所榜](${siteUrl("/journals")}): 追踪全球农科顶刊、预印本与国内外农科院所的实时排行`,
      `- [农科开放资源](${siteUrl("/resources")}): 开源数据集、智能装备与部委生物安全审批公开入口`,
    ],
  };
}

export function agriSitemapEntries(): SitemapEntry[] {
  return [
    { loc: "/sugarcane", lastmod: null, changefreq: "hourly", priority: 0.85, english: true },
    { loc: "/journals", lastmod: null, changefreq: "daily", priority: 0.75, english: true },
    { loc: "/resources", lastmod: null, changefreq: "daily", priority: 0.75, english: true },
  ];
}
