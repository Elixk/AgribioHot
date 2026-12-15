// 智农生科热点（AgriBioHot）站点身份、中英文双语文案与运行配置。
// 覆盖智慧农业工程与现代生物科学/合成生物双轨。域名通过部署环境变量 SITE_URL 设置。

import type { EnglishEdition, Founder } from "@aihot/contracts/site-config";

/**
 * 日报、周报、月报出刊时间（北京时间，HH:mm）：
 * 日报收该时间之前的 24 小时，周报在每个自然周之后的周一出，月报在每月 1 日出。
 */
export const EDITION_TIMES = { daily: "08:00", weekly: "10:00", monthly: "10:30" };

/** “每天 08:00”“每周一 10:00”“每月 1 日 10:30”：写进句子里的出刊时间。 */
export const EDITION_WHEN = {
  daily: `每天 ${EDITION_TIMES.daily}`,
  weekly: `每周一 ${EDITION_TIMES.weekly}`,
  monthly: `每月 1 日 ${EDITION_TIMES.monthly}`,
};

export const SITE = {
  /** 站名：导航、页面标题、分享图、RSS、MCP、后台都用它。 */
  name: "AgriBioHot",
  /**
   * 行业词：英文版页面标题直接插值此字段，须保持纯英文短词。
   */
  subject: "Agri",
  /** 首页的完整标题（浏览器标签、搜索结果）。 */
  homeTitle: "AgriBioHot 智农生科热点 — 智慧农业与现代生物科学每日精选与日报",
  /** 主题目录页（/topics）的标题。 */
  topicsTitle: "智农生科主题：农科与生科机构、24 个技术方向与顶刊动态",
  /** 反馈表单输入框里的示例。 */
  feedbackExample: "例如：希望补充某个作物基因组信源，或在浏览某个区块时遇到……",
  /** 反馈页标题下面的一句话。 */
  feedbackLead: "发现问题、希望新增的农科/生科信源或功能建议，欢迎直接告诉我们。",
  /** 反馈表单邮箱框里的提示。 */
  feedbackEmailHint: "选填邮箱，方便我们回复处理进展",
  /** 一句话介绍：搜索引擎、分享卡片、RSS、llms.txt 会用。 */
  description: `追踪全球智慧农业工程与现代生物科学、合成生物学前沿信源，自动聚类同一科研突破与产业事件，${EDITION_WHEN.daily} 生成一份精编日报。`,
  /** llms.txt 里一句话介绍下面的一段详细介绍（选填）。 */
  llmsIntro: "AgriBioHot（智农生科热点）覆盖智慧农业与装备（无人农机、农业机器人、遥感与农业大模型、植物工厂、智慧畜牧水产）、生物科学与合成生物（CRISPR 基因编辑、全基因组设计育种、抗逆光合机理、根际微生物组、AI 蛋白质设计、合成细胞工厂、单细胞多组学）以及全球生物安全审批、粮食安全政策与再生农业碳汇 6 大主区块、24 个细分方向。",
  /** 一行小字：分享图、海报下方。 */
  tagline: "智慧农业与生物科学前沿脉搏",
  /** 搜索引擎读到的关键词（首页结构化数据）。 */
  keywords: [
    "智慧农业",
    "生物科学",
    "合成生物学",
    "生物育种",
    "CRISPR基因编辑",
    "AI4Bio",
    "农业机器人",
    "农业遥感",
    "智农生科日报",
    "AgriBioHot",
  ] as string[],
  /** 搜索引擎站长平台验证（选填）。 */
  siteVerification: {} as Record<string, string>,
  /** 网站开始收录的年份（结构化数据的时间范围，选填）。 */
  since: "2026" as string | null,
  /** 界面语言（HTML lang、og:locale）。 */
  locale: "zh-CN",
  /** 默认域名，只在没设置 SITE_URL 时使用（智农生科站独立端口 3002）。 */
  defaultUrl: "http://localhost:3002",
  /** 额外放置在网站根目录的图标（选填）。 */
  rootIcons: [] as string[],
  /**
   * MCP 工具名的前缀（小写字母、数字、下划线），工具名为 agribiohot_get_latest、agribiohot_get_sections 等。
   */
  mcpPrefix: "agribiohot",
  /** 公开接口（MCP、OpenAPI、llms.txt）的版本号，只升不降。 */
  interfaceVersion: "4.0.0",
  /** 对外联系邮箱（选填，不硬编码个人邮箱）。 */
  contactEmail: null as string | null,
  /** 关于页底部的一行小字（选填）。 */
  footerNote: "智农生科热点 · 智慧农业与现代生命科学情报平台",
  /** ICP 备案号（选填）。 */
  icp: null as string | null,
  /** 公安备案信息（选填）。 */
  psb: null as string | null,
  /** 源码的 GitHub 仓库地址（选填）。 */
  github: null as string | null,
  /** 页脚“由 X 驱动”：设为 null 保持独立品牌。 */
  poweredBy: null as { name: string; url: string } | null,
  /** 结构化数据里的网站运营者（搜索引擎用）。 */
  organization: {
    name: "AgriBioHot",
    founder: null as Founder | null,
  },
  /** 抓取信源时报上的名字和版本（User-Agent 里用）。 */
  crawlerName: "AgriBioHotBot/1.0",
} as const;

/** 使用规则和隐私说明两页（正文在 pages/ 里）。 */
export const POLICY = {
  terms: {
    name: "使用规则",
    description: "AgriBioHot 网页、RSS、公开 API 与 MCP 的使用规则。",
    covers: null as string | null,
    notes: null as null | { rss: string; api: string },
    license: null as null | { llms: string; agent: string },
    headers: null as null | Record<string, string>,
  },
  privacy: {
    description: "AgriBioHot 如何处理浏览器本地数据、反馈资料与访问日志。",
    covers: null as string | null,
  },
  xPostIsFullText: true,
} as const;

/** 导航（电脑侧栏、手机底栏、“我的”页）。 */
export const NAV = {
  hidden: [] as Array<"/hot" | "/topics">,
};

/** 条目卡片和详情页上的几处说法和显示。 */
export const ITEM_COPY = {
  reasonLabel: "推荐理由",
  showScore: true,
};

/** 关于页的一张二维码卡片。 */
interface ContactCard {
  kind: string;
  title: string;
  note: string;
  alias?: string;
}

/** 关于页的文案。 */
export const ABOUT = {
  kicker: `关于 ${SITE.name}`,
  description: `关于 ${SITE.name}：${SITE.description}`,
  headline: ["农科与生科每天都有新论文与新进展，", "值得精读的突破，都在这里。"] as [string, string],
  lead: `${SITE.name}（智农生科热点）持续追踪{sources}个智慧农业与生命科学权威信源：自动抓取、事件归并、双轮评分与专业摘要，${EDITION_WHEN.daily} 生成一份日报。免费开放，无需注册。`,
  sourcesFallback: "二十余",
  steps: {
    collect: "持续监测 Nature Plants、Nature Biotech、Molecular Plant、bioRxiv、USDA、FAO 及 AgFunderNews 等顶刊与产业信源。",
    store: "所有论文、装备发布与审批公告统一结构化入库，同一科研成果或产业事件的多方报道自动归并，实时计算事件热度。",
    select: `模型根据实验证据强度、田间量化指标、基因/装备创新度与产业影响独立打分，生成专业中文标题、摘要与${ITEM_COPY.reasonLabel}，过滤公关水稿。`,
    publish: `${EDITION_WHEN.daily} 出日报，${EDITION_WHEN.weekly} 出周报，${EDITION_WHEN.monthly} 出月报，并支持按 6 大主区块、24 个细分方向精准检索。`,
  },
  maker: null as null | {
    name: string;
    avatarSourceId?: string | null;
    greeting: string[];
    wechat?: ContactCard;
    feishu?: ContactCard;
  },
  copyright: [
    `${SITE.name} 是智慧农业与生物科学领域的聚合摘要与阅读索引，原文版权归各学术期刊、机构及媒体来源所有。如果你是来源方，希望更正、下架或调整展示方式，可以通过`,
    "联系我们。",
  ] as [string, string],
  termsAnchor: null as string | null,
} as const;

/** 后台页面上给管理员的提示（选填）。 */
export const ADMIN = {
  feedbackNote: null as string | null,
  banNote: null as string | null,
  budgetNote: null as string | null,
};

/** Agent 接入页的示例。 */
export const AGENT = {
  search: {
    scope: "按作物、基因靶点、农机装备、科研院所或合成生物方向搜最近 7 天",
    ask: "最近一周作物 CRISPR 基因编辑或无人农机有哪些重要进展？",
  },
};

/** “智农生科日报”这类说法：行业词和名词之间，英文词加空格，中文词不加。 */
export function withSubject(noun: string): string {
  return /[A-Za-z0-9]$/.test(SITE.subject) ? `${SITE.subject} ${noun}` : `${SITE.subject}${noun}`;
}

/** “按主题看智农生科”“往期智农生科日报”这类说法。 */
export function subjectAfter(text: string, noun?: string): string {
  const gap = /^[A-Za-z0-9]/.test(SITE.subject) ? " " : "";
  return `${text}${gap}${noun ? withSubject(noun) : SITE.subject}`;
}

/** “8 点”“10 点 30 分”：口语里的 HH:mm。 */
function spokenTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number) as [number, number];
  return `${hour} 点${minute ? ` ${minute} 分` : ""}`;
}

/** 日报、周报、月报版面上的说法。 */
export const REPORTS = {
  imprint: SITE.name.toUpperCase(),
  motto: SITE.subject as string,
  descriptions: {
    daily: `${SITE.name} ${subjectAfter(`${EDITION_WHEN.daily}（北京时间）发布的`, "精编日报")}`,
    weekly: subjectAfter("每周", "前沿综合回顾"),
    monthly: subjectAfter("每月", "重大突破与产业盘点"),
  },
  entry: { measure: "项", noun: "重要进展" },
  metricUnits: {
    sourcesCount: "个来源",
    firstPartyEvents: "件一手发布",
    selectedCount: "条精选",
    reportsCovered: "期日报",
  },
  shareUnit: "项重要进展",
  quiet: {
    title: "今日平静，无重大突破发布",
    paragraph: `${subjectAfter("北京时间 {start} 至 {end}，没有新的", "重大进展")}。`,
  },
};

/** 运维告警配置。 */
export const ALERTS = {
  quietMinutes: 360,
  quietWhileFetchingMinutes: 720,
  usualFlow: null as string | null,
  workerLogs: "看 worker 的日志（docker compose logs worker）",
};

/**
 * 入口页在搜索结果里的标题。
 */
export const SEO_TITLES = {
  hot: `${withSubject("热点榜")}：今日热门科研与产业事件排行`,
  all: `${subjectAfter("最新", "动态")}：实时更新`,
  agent: `${withSubject("资讯")} API、MCP 与 RSS：接进你的 Agent`,
  about: `关于 ${SITE.name}：${SITE.tagline}`,
  latestReport: (kind: "daily" | "weekly" | "monthly", date: string): string =>
    ({
      daily: `${withSubject("日报")}：${subjectAfter("每日", "精选")}（${date}）`,
      weekly: `${withSubject("周报")}：一周前沿回顾（${date}）`,
      monthly: `${withSubject("月报")}：${date} 重大突破盘点`,
    })[kind],
  topic: (name: string, group: "company" | "field" | "genre", updated: string | null): string =>
    `${name} ${group === "company" ? "最新科研与产业动态" : "最新突破与进展"}${updated ? `（${updated}更新）` : ""}`,
};

/** 后台新建信源时的默认设置。 */
export const SOURCE_DEFAULTS = {
  siteFulltext: false,
};

/** 社区站的信源。 */
export const COMMUNITY_FEEDS: { dev: string[]; hn: string[] } = {
  dev: [],
  hn: [],
};

/** 各页分享图（/og/pages/*.png）上的文字。 */
export const CARDS: Record<string, { kicker: string; title: string; subtitle: string; accent?: "hot" | "amber" }> = {
  site: { kicker: subjectAfter("每日", "精选"), title: SITE.tagline, subtitle: SITE.description },
  all: {
    kicker: subjectAfter("全部", "动态"),
    title: "顶刊论文、智慧装备与生物育种动态，一站尽览",
    subtitle: "按时间汇总全球农科与生科信源动态，支持按 8 大类别与 24 个细分方向筛选。",
  },
  hot: {
    kicker: "热点榜",
    title: "过去 48 小时，农科与生科界在关注什么",
    subtitle: "基于多源报道聚类的热度指数、趋势与公开信源。",
    accent: "hot",
  },
  daily: {
    kicker: withSubject("日报"),
    title: subjectAfter(`每天 ${spokenTime(EDITION_TIMES.daily)}，一份读得完的`, "日报"),
    subtitle: `${subjectAfter("前一天值得关注的", "突破与动态")}。`,
  },
  weekly: {
    kicker: withSubject("周报"),
    title: `一周${REPORTS.entry.noun}，一次看清`,
    subtitle: "本周生物育种、合成生物学、智慧农机与农业政策主线回顾。",
  },
  monthly: {
    kicker: withSubject("月报"),
    title: "一个月的前沿演进",
    subtitle: "月度科研突破、顶刊论文与产业落地全景回顾。",
  },
  about: { kicker: "关于", title: `关于 ${SITE.name}`, subtitle: SITE.description },
  terms: { kicker: "使用规则", title: `${SITE.name} 使用规则`, subtitle: "网页、API、RSS 与 MCP 的使用范围。" },
  privacy: { kicker: "隐私说明", title: `${SITE.name} 隐私说明`, subtitle: "访问日志、浏览器本地数据与反馈资料的处理方式。" },
  changelog: { kicker: "更新日志", title: `${SITE.name} 更新日志`, subtitle: "区块扩展、信源更新与平台优化记录。" },
  feedback: { kicker: "反馈", title: "告诉我们哪里可以更好", subtitle: "内容、信源、功能接入，或来源方的更正与下架请求。" },
  agent: {
    kicker: "Agent 接入",
    title: `把 ${SITE.name} 接进你的科研与产业 Agent`,
    subtitle: "MCP、RSS、API 三种方式，匿名只读，无需 API Key。",
  },
};

/** 公开接口的访问约定。 */
export const ACCESS = {
  ratePerMinute: null as number | null,
  userAgent: null as string | null,
};

/** 部署特定配置。 */
export const DEPLOYMENT = {
  credentialsDir: null as string | null,
  credentialFiles: {} as Partial<Record<string, string>>,
  requiredSecrets: [] as const,
  originHost: null as string | null,
  loginReturnHeader: null as string | null,
  imageUpstreamBudget: null as null | { mbPerMinute: number; gbPerDay: number },
  directFetchHosts: [] as string[],
  selectionGold: null as null | { file: string; sample: number; split: string; sweep: [number, number] },
};

/** RSS 订阅源附加说明。 */
export const FEED_COPY = {
  allLeavesOut: [] as string[],
};

/** 公开接口（API、RSS、MCP）里和网页不同的类别映射。 */
export const PUBLIC_CATEGORIES = {
  merge: {},
  feedLabels: {},
} as const;

/** 英文版（/en/…）全站文案配置。 */
export const ENGLISH: EnglishEdition = {
  homeTitle: "AgriBioHot — Smart Agriculture & BioScience Daily Curated Digest",
  topicsTitle: "AgriBioHot Topics: Leading Institutes, 24 Technical Tracks & Top Journals",
  description:
    "Curating high-signal advances across Smart Agriculture Engineering, Modern Plant & Animal Genomics, Synthetic Biology, and AI4Bio, clustered by event with a daily digest at 08:00 (GMT+8).",
  tagline: "Smart Agriculture & BioScience Frontier Pulse",
  footerNote: "AgriBioHot · Smart Agriculture & Modern BioScience Intelligence",
  keywords: [
    "Smart Agriculture",
    "BioScience",
    "Synthetic Biology",
    "CRISPR Gene Editing",
    "AI4Bio",
    "Agricultural Robotics",
    "Precision Agriculture",
    "Plant Genomics",
    "AgriBioHot",
  ],
  feedback: {
    lead: "Report bugs, suggest new agricultural or biological feeds, or request features.",
    example: "e.g., Please add a feed for a plant genomics journal, or when browsing a section I noticed…",
    emailHint: "Optional email so we can follow up with you",
  },
  reasonLabel: "Why it matters",
  editionWhen: {
    daily: `daily at ${EDITION_TIMES.daily} (GMT+8)`,
    weekly: `every Monday at ${EDITION_TIMES.weekly} (GMT+8)`,
    monthly: `on the 1st of each month at ${EDITION_TIMES.monthly} (GMT+8)`,
  },
  seoTitles: {
    hot: "Agri-Bio Hot Ranking: Top Trending Research & Industry Stories",
    all: "Latest Smart Agriculture & BioScience Updates: Real-Time Feed",
    agent: "Agri-Bio News API, MCP & RSS: Connect Your AI Agent",
    about: "About AgriBioHot: Smart Agriculture & BioScience Frontier Pulse",
    latestReport: (kind: "daily" | "weekly" | "monthly", date: string): string =>
      ({
        daily: `Agri-Bio Daily Digest: Curated Breakthroughs (${date})`,
        weekly: `Agri-Bio Weekly Review: Key Advances (${date})`,
        monthly: `Agri-Bio Monthly Briefing: ${date} Highlights`,
      })[kind],
    topic: (name: string, group: "company" | "field" | "genre", updated: string | null): string =>
      `${name} — ${group === "company" ? "Latest News & Research" : "Latest Breakthroughs & Updates"}${updated ? ` (Updated ${updated})` : ""}`,
  },
  policyLinks: { terms: "Terms (ZH)", privacy: "Privacy (ZH)" },
  termsNotes: null,
  reports: {
    imprint: "AGRIBIOHOT",
    motto: "Smart Agri · BioScience",
    descriptions: {
      daily: `AgriBioHot daily curated digest of Smart Agriculture & BioScience published at ${EDITION_TIMES.daily} (GMT+8)`,
      weekly: "Weekly synthesis of breakthroughs in Smart Agriculture, Gene Editing, and Synthetic Biology",
      monthly: "Monthly review of major Agri-Bio milestones, journal papers, and policy approvals",
    },
    entry: { one: "key advance", many: "key advances" },
    metricUnits: {
      sourcesCount: { one: "source", many: "sources" },
      firstPartyEvents: { one: "first-party release", many: "first-party releases" },
      selectedCount: { one: "curated pick", many: "curated picks" },
      reportsCovered: { one: "daily issue", many: "daily issues" },
    },
    shareUnit: "key advances",
    quiet: {
      title: "A Quiet Day on the Frontier",
      paragraph: "Between {start} and {end} (GMT+8), no new milestone breakthroughs met the curation threshold.",
    },
  },
  about: {
    kicker: "About AgriBioHot",
    description:
      "About AgriBioHot: Curating high-signal breakthroughs across Smart Agriculture Engineering, Modern Breeding, Synthetic Biology, and AI4Bio.",
    headline: [
      "Hundreds of agri-tech and bioscience papers drop every week.",
      "We surface the breakthroughs that actually move the field.",
    ],
    lead: "AgriBioHot monitors {sources} authoritative journals, preprint servers, research agencies, and industry feeds—clustering coverage, scoring evidence strength, and publishing a daily digest at 08:00 (GMT+8). Free and open.",
    sourcesFallback: "20+",
    steps: {
      collect:
        "Continuously tracks Nature Biotechnology, Nature Plants, Nature Food, Molecular Plant, bioRxiv, USDA, FAO, SynBioBeta, AgFunderNews, and more.",
      store:
        "Structures every paper, product launch, field trial, and biosafety approval, clustering multi-source coverage into unified stories.",
      select:
        "Evaluates experimental rigor, field yield data, trait/hardware novelty, and industry impact twice independently to filter out PR noise.",
      publish:
        "Publishes daily, weekly, and monthly digests alongside 6 major domain sections and 24 technical sub-directions.",
    },
    maker: null,
    copyright: [
      "AgriBioHot is an automated research and industry index; copyright remains with original publishers. See the ",
      "Chinese About page",
      " or use the feedback page for corrections and takedown requests.",
    ],
  },
  agent: {
    search: {
      scope: "Search the last 7 days by crop, gene target, agri-robot, institute, or SynBio topic",
      ask: "What were the top CRISPR crop editing or autonomous tractor advances this week?",
    },
  },
  cards: {
    site: {
      kicker: "Daily Curated",
      title: "Smart Agriculture & BioScience Frontier Pulse",
      subtitle: "Tracking autonomous farming, CRISPR breeding, synthetic biology, and AI4Bio.",
    },
    all: {
      kicker: "All Updates",
      title: "Every paper, smart machine, and bio-breeding update in one stream",
      subtitle: "Filter real-time updates across 8 categories and 24 technical sub-directions.",
    },
    hot: {
      kicker: "Hot Ranking",
      title: "What the Agri-Bio community is tracking over the past 48 hours",
      subtitle: "Heat scores, momentum trends, and clustered primary sources.",
      accent: "hot",
    },
    daily: {
      kicker: "Agri-Bio Daily",
      title: "Every day at 08:00 (GMT+8), a concise briefing on Smart Ag & BioScience",
      subtitle: "Yesterday's essential breakthroughs, field trials, and policy shifts.",
    },
    weekly: {
      kicker: "Agri-Bio Weekly",
      title: "One week of key advances, synthesized in one read",
      subtitle: "Weekly themes across plant genomics, synthetic biology, and smart farming equipment.",
    },
    monthly: {
      kicker: "Agri-Bio Monthly",
      title: "A month of scientific and industrial progress",
      subtitle: "Monthly retrospective of defining papers, field deployments, and regulatory milestones.",
    },
    about: {
      kicker: "About",
      title: "About AgriBioHot",
      subtitle: "Smart Agriculture & Modern BioScience Intelligence Platform.",
    },
    terms: {
      kicker: "Terms",
      title: "AgriBioHot Terms of Use",
      subtitle: "Usage rules for web pages, API, RSS, and MCP.",
    },
    privacy: {
      kicker: "Privacy",
      title: "AgriBioHot Privacy Notice",
      subtitle: "How browser local storage, feedback, and access logs are handled.",
    },
    changelog: {
      kicker: "Changelog",
      title: "AgriBioHot Changelog",
      subtitle: "Platform updates, new domain sections, and source additions.",
    },
    feedback: {
      kicker: "Feedback",
      title: "Help us improve AgriBioHot",
      subtitle: "Suggest feeds, report issues, or submit publisher correction requests.",
    },
    agent: {
      kicker: "Agent Access",
      title: "Connect AgriBioHot to your AI Agent",
      subtitle: "Anonymous read-only access via MCP, RSS, and REST API.",
    },
  },
  glossary: {
    智农生科热点: "AgriBioHot",
    智慧农业与装备: "Smart Agriculture",
    生物科学与合成生物: "BioScience & SynBio",
    "产业、政策与生态": "Industry, Policy & Climate",
    中国农科院: "CAAS",
    中科院遗传发育所: "CAS-IGDB",
    华大集团: "BGI Group",
    先正达: "Syngenta",
    拜耳作物科学: "Bayer Crop Science",
    科迪华: "Corteva Agriscience",
    约翰迪尔: "John Deere",
    大疆农业: "DJI Agriculture",
    极飞科技: "XAG",
    隆平高科: "Longping High-Tech",
    大北农: "DBN Group",
    联合国粮农组织: "UN FAO",
    美国农业部: "USDA",
  },
};
