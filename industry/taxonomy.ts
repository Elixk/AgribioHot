// 智慧农业与生物科学热点站（AgriBioHot）分类体系：8 大一级类别、标签词表、农科/生科代表机构名录及防张冠李戴身份词典。
// 模型按这里的词表打标签，主题页（topics.json）与精细区块（sections.ts）按标签和分类归集，筛选栏按类别分组。

/**
 * 网页上的类别（筛选栏、卡片角标、RSS 分类订阅）。key 是网址和接口里的身份，上线后不要改。
 * section 是日报里的分节标题（几个类别可以共用一节，按这里的顺序排）；guide 告诉结构抽取模型这一类收什么、
 * 和相邻类别的边界在哪（总的归类原则写在 prompts/structure.md 里）。
 * commentary 标出评论类（技术实践、观点）：日报写过的事又有评论类的后续报道，只占一行快讯（报道它的信源够多时除外）。
 */
export const CATEGORIES = [
  {
    key: "breakthrough",
    tagColor: "indigo",
    label: "突破",
    feedLabel: "前沿科研突破",
    section: "前沿科研突破",
    guide: "作物与动物基因编辑、设计育种、植物抗逆免疫与光合固氮机理、合成生物底盘与代谢通路、AI 蛋白质与生物大模型、根际微生物组等经过实验验证的重大科学发现与技术里程碑。纯综述或尚未验证的设想不归此类。",
  },
  {
    key: "paper",
    tagColor: "violet",
    label: "论文",
    feedLabel: "顶刊与预印本论文",
    section: "顶刊与预印本论文",
    guide: "发表于 Nature/Science/Cell 子刊、Molecular Plant、Plant Cell、PNAS 或 bioRxiv/arXiv 的农学、植物科学、动物遗传、合成生物学、AI4Bio、农业遥感与机器人研究论文、泛基因组图谱及开源研究数据集。",
  },
  {
    key: "tech-product",
    tagColor: "turquoise",
    label: "装备",
    feedLabel: "智慧装备与生科产品",
    section: "智慧装备与生科产品",
    guide: "无人农机、植保无人机、采摘与除草机器人、农业物联网传感器、农业大模型与决策软件、生命科学测序/表型仪器、生物农药、微生物肥料及新品种/新性状产品的正式发布、版本迭代或商业化上市。",
  },
  {
    key: "field-case",
    tagColor: "green",
    label: "落地",
    feedLabel: "田间示范与产业落地",
    section: "田间示范与产业落地",
    guide: "智慧农场、无人农机作业、精准水肥、植物工厂、智慧牧场与深远海养殖网箱、生物育种品种或生物农资在真实大田、温室或产线中的规模化示范、测产验收、降本增效数据与工程化落地结果。",
  },
  {
    key: "industry",
    tagColor: "orange",
    label: "产业",
    feedLabel: "企业动态与投融资",
    section: "企业动态与投融资",
    guide: "农机巨头、种业与农化跨国公司、合成生物与农业科技初创企业的融资并购、财报业绩、产能建设、管线授权合作、商业合同及重要人事变动。",
  },
  {
    key: "policy",
    tagColor: "blue",
    label: "政策",
    feedLabel: "农业政策与生物安全审批",
    section: "农业政策与生物安全审批",
    guide: "各国农业用基因编辑与转基因生物安全证书获批、品种审定公告、USDA/FDA/EFSA 监管决定、种业振兴与粮食安全战略、农机补贴、农业碳汇标准与国际粮农组织（FAO）官方报告。",
  },
  {
    key: "guide",
    tagColor: "wathet",
    label: "实践",
    feedLabel: "技术实践与方案",
    section: "技术实践与观点",
    guide: "可供农学研发、生信分析、农机工程或种植养殖一线复用的实验流程、生信与模型工具链教程、环控与水肥调优方法、田间踩坑复盘与技术方案拆解。",
    commentary: true,
  },
  {
    key: "opinion",
    tagColor: "purple",
    label: "观点",
    feedLabel: "行业观察与观点",
    section: "技术实践与观点",
    guide: "科学家、种业与农机企业负责人、政策制定者或投资人关于智慧农业演进、生物育种监管、合成生物商业化、粮食安全与气候韧性农业的深度访谈、评论与趋势判断。",
    commentary: true,
  },
] as const satisfies ReadonlyArray<{ key: string; tagColor: string; label: string; feedLabel?: string; section: string; guide: string; commentary?: true }>;

/**
 * 这个行业最受关注的一类发布：日报报头的“N 项重大突破”、改分类后修订已出的报告都按它数。
 * category 是类别，tag 是标签，两者都对上才算；unit 接在数字后面。
 */
export const RELEASE: { category: string; tag: string; unit: string } | null = {
  category: "breakthrough",
  tag: "科研突破",
  unit: "项重大突破",
};

/** 周报月报的总述可以直接写、不必在报道里找到出处的行业通用词（小写）。站名会自动算进去。 */
export const PLAIN_TERMS: readonly string[] = [
  "ai", "crispr", "dna", "rna", "mrna", "gwas", "qtl", "iot", "uav", "rtk", "gis", "ndvi", "ras", "cea", "mrv", "fao", "usda", "cas9",
];

/**
 * 内容理解一步给每篇资料判的“内容类型”（写在 prompts/content-understanding.md 里，改了类型要同步改那份提示词）。
 * 评分提示词（prompts/selection-score.md）按类型给五个维度不同的权重。
 */
export const ITEM_TYPES = [
  "model_release",
  "product_launch",
  "tool_or_prompt",
  "research_paper",
  "industry_event",
  "opinion_analysis",
  "tutorial_explainer",
] as const;

// ── 标签词表 ────────────────────────────────────────────────────────────────────────────

/** 每篇资料的第一个标签必须是这些“分类标签”之一。 */
export const CATEGORY_TAGS = [
  "科研突破",
  "论文/研究",
  "装备/产品",
  "田间落地",
  "产业动态",
  "政策/审批",
  "技术实践",
  "行业观点",
  "评测/测产",
  "开源/数据集",
  "非农生/通用资讯",
  "其他",
] as const;

/** 可选的主题标签（全面覆盖 24 个细分方向与核心技术点）。 */
export const TOPIC_TAGS = [
  "无人农机",
  "农业机器人",
  "精准灌溉",
  "采后冷链",
  "农业遥感",
  "农业物联网",
  "农业大模型",
  "植物工厂",
  "智慧畜牧",
  "智慧水产",
  "动物育种与疫苗",
  "替代蛋白",
  "CRISPR基因编辑",
  "设计育种",
  "作物抗逆与光合",
  "根际微生物组",
  "AI蛋白质设计",
  "合成生物学",
  "生物制造与农资",
  "单细胞与空间组学",
  "生物安全审批",
  "粮食安全政策",
  "农科生科投融资",
  "再生农业与碳汇",
] as const;

/** 可选的实体标签（核心农科企业、生科实验室、科研院所与国际机构）。 */
export const ENTITY_TAGS = [
  "John Deere",
  "Syngenta",
  "Bayer Crop Science",
  "Corteva",
  "DJI Agriculture",
  "XAG",
  "BGI",
  "CAAS",
  "CAS-IGDB",
  "USDA",
  "FAO",
  "Ginkgo Bioworks",
  "Isomorphic Labs",
  "Pairwise",
  "Pivot Bio",
  "Indigo Ag",
  "Illumina",
  "隆平高科",
  "大北农",
  "Sugar Research Australia",
  "广西农科院甘蔗所",
] as const;

/** 模型常写的近义词，统一成词表里的写法。 */
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  突破: "科研突破",
  重大突破: "科研突破",
  科学突破: "科研突破",
  论文: "论文/研究",
  研究: "论文/研究",
  顶刊论文: "论文/研究",
  paper: "论文/研究",
  papers: "论文/研究",
  产品: "装备/产品",
  产品更新: "装备/产品",
  装备发布: "装备/产品",
  智慧装备: "装备/产品",
  新品发布: "装备/产品",
  模型发布: "科研突破",
  田间示范: "田间落地",
  示范应用: "田间落地",
  产业落地: "田间落地",
  测产: "评测/测产",
  田间测产: "评测/测产",
  评测: "评测/测产",
  行业动态: "产业动态",
  企业动态: "产业动态",
  融资: "产业动态",
  并购: "产业动态",
  投融资: "农科生科投融资",
  政策: "政策/审批",
  政策监管: "政策/审批",
  生物安全: "生物安全审批",
  品种审定: "生物安全审批",
  转基因审批: "生物安全审批",
  教程: "技术实践",
  教程实践: "技术实践",
  实践: "技术实践",
  观点: "行业观点",
  大佬观点: "行业观点",
  开源: "开源/数据集",
  数据集: "开源/数据集",
  基因编辑: "CRISPR基因编辑",
  CRISPR: "CRISPR基因编辑",
  分子育种: "设计育种",
  全基因组选择: "设计育种",
  生物育种: "设计育种",
  植保无人机: "无人农机",
  自动驾驶农机: "无人农机",
  采摘机器人: "农业机器人",
  除草机器人: "农业机器人",
  具身智能: "农业机器人",
  水肥一体化: "精准灌溉",
  智能滴灌: "精准灌溉",
  采后分选: "采后冷链",
  冷链物流: "采后冷链",
  卫星遥感: "农业遥感",
  无人机遥感: "农业遥感",
  估产: "农业遥感",
  土壤传感器: "农业物联网",
  病虫害识别: "农业大模型",
  农事决策: "农业大模型",
  垂直农业: "植物工厂",
  智能温室: "植物工厂",
  设施农业: "植物工厂",
  精准畜牧: "智慧畜牧",
  智慧养殖: "智慧畜牧",
  循环水养殖: "智慧水产",
  深远海养殖: "智慧水产",
  兽用疫苗: "动物育种与疫苗",
  动物基因组: "动物育种与疫苗",
  细胞培养肉: "替代蛋白",
  菌体蛋白: "替代蛋白",
  作物抗逆: "作物抗逆与光合",
  植物免疫: "作物抗逆与光合",
  光合效率: "作物抗逆与光合",
  土壤微生物: "根际微生物组",
  合成菌群: "根际微生物组",
  蛋白质设计: "AI蛋白质设计",
  AI4Bio: "AI蛋白质设计",
  细胞工厂: "合成生物学",
  代谢工程: "合成生物学",
  精密发酵: "生物制造与农资",
  生物农药: "生物制造与农资",
  生物固氮: "生物制造与农资",
  单细胞组学: "单细胞与空间组学",
  空间转录组: "单细胞与空间组学",
  粮食安全: "粮食安全政策",
  种业振兴: "粮食安全政策",
  再生农业: "再生农业与碳汇",
  农业碳汇: "再生农业与碳汇",
  先正达: "Syngenta",
  拜耳: "Bayer Crop Science",
  拜耳作物科学: "Bayer Crop Science",
  科迪华: "Corteva",
  约翰迪尔: "John Deere",
  大疆农业: "DJI Agriculture",
  极飞科技: "XAG",
  极飞: "XAG",
  华大基因: "BGI",
  华大万物: "BGI",
  中国农科院: "CAAS",
  中科院遗传发育所: "CAS-IGDB",
};

/** 网页前端展示的标签名：把内部斜杠写法换成自然短词，null 表示不对读者展示（存储、接口与后台仍保留原标签）。 */
export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {
  "论文/研究": "论文",
  "装备/产品": "装备与产品",
  "政策/审批": "政策审批",
  "评测/测产": "测产与评测",
  "开源/数据集": "开源数据集",
  "非农生/通用资讯": null,
};

// ── 公司与科研机构主体 ──────────────────────────────────────────────────────────────────

/**
 * 公司与机构主题：id → 显示名、卡片上显示的标签（null 表示只用 entity:<id> 归类）、别名。
 */
export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[] }> = {
  "john-deere": {
    name: "John Deere / 约翰迪尔",
    displayTag: "John Deere",
    aliases: ["John Deere", "Deere & Company", "约翰迪尔", "迪尔", "See & Spray", "Blue River Technology"],
    orgNames: ["John Deere", "Deere & Company", "约翰迪尔"],
  },
  syngenta: {
    name: "Syngenta / 先正达",
    displayTag: "Syngenta",
    aliases: ["Syngenta", "Syngenta Group", "先正达", "先正达集团"],
    orgNames: ["Syngenta", "Syngenta Group", "先正达", "先正达集团"],
  },
  "bayer-cropscience": {
    name: "Bayer Crop Science / 拜耳作物科学",
    displayTag: "Bayer Crop Science",
    aliases: ["Bayer Crop Science", "Bayer", "拜耳作物科学", "拜耳农业", "Climate FieldView"],
    orgNames: ["Bayer Crop Science", "拜耳作物科学"],
  },
  corteva: {
    name: "Corteva Agriscience / 科迪华",
    displayTag: "Corteva",
    aliases: ["Corteva", "Corteva Agriscience", "科迪华", "Pioneer", "先锋种业"],
    orgNames: ["Corteva", "Corteva Agriscience", "科迪华"],
  },
  "dji-ag": {
    name: "DJI Agriculture / 大疆农业",
    displayTag: "DJI Agriculture",
    aliases: ["DJI Agriculture", "大疆农业", "DJI Agras"],
    orgNames: ["DJI Agriculture", "大疆农业"],
  },
  xag: {
    name: "XAG / 极飞科技",
    displayTag: "XAG",
    aliases: ["XAG", "极飞科技", "极飞"],
    orgNames: ["XAG", "极飞科技"],
  },
  bgi: {
    name: "BGI / 华大集团",
    displayTag: "BGI",
    aliases: ["BGI", "BGI-Research", "华大基因", "华大集团", "华大生命科学研究院", "华大万物", "华大智造", "MGI"],
    orgNames: ["BGI", "华大集团", "华大生命科学研究院", "华大基因"],
  },
  caas: {
    name: "CAAS / 中国农科院",
    displayTag: "CAAS",
    aliases: ["CAAS", "Chinese Academy of Agricultural Sciences", "中国农科院", "中国农业科学院", "农科院作科所", "深圳农业基因组研究所", "AGIS"],
    orgNames: ["CAAS", "中国农业科学院", "中国农科院"],
  },
  "cas-igdb": {
    name: "CAS-IGDB / 中科院遗传发育所",
    displayTag: "CAS-IGDB",
    aliases: ["CAS-IGDB", "IGDB", "中科院遗传发育所", "中国科学院遗传与发育生物学研究所", "中科院分子植物卓越中心", "CEMPS"],
    orgNames: ["中国科学院遗传与发育生物学研究所", "中科院遗传发育所", "CAS-IGDB"],
  },
  usda: {
    name: "USDA / 美国农业部",
    displayTag: "USDA",
    aliases: ["USDA", "USDA-ARS", "USDA-APHIS", "美国农业部"],
    orgNames: ["USDA", "USDA-ARS", "USDA-APHIS", "美国农业部"],
  },
  fao: {
    name: "FAO / 联合国粮农组织",
    displayTag: "FAO",
    aliases: ["FAO", "UN FAO", "联合国粮农组织", "粮农组织"],
    orgNames: ["FAO", "Food and Agriculture Organization", "联合国粮农组织"],
  },
  "ginkgo-bioworks": {
    name: "Ginkgo Bioworks",
    displayTag: "Ginkgo Bioworks",
    aliases: ["Ginkgo Bioworks", "Ginkgo", "Ginkgo Ag Biologicals"],
    orgNames: ["Ginkgo Bioworks"],
  },
  "isomorphic-labs": {
    name: "Isomorphic Labs / DeepMind Bio",
    displayTag: "Isomorphic Labs",
    aliases: ["Isomorphic Labs", "AlphaFold", "AlphaProteo", "AlphaMissense"],
    orgNames: ["Isomorphic Labs", "Google DeepMind"],
  },
  pairwise: {
    name: "Pairwise",
    displayTag: "Pairwise",
    aliases: ["Pairwise", "Pairwise Plants", "Fulcrum"],
    orgNames: ["Pairwise"],
  },
  "pivot-bio": {
    name: "Pivot Bio",
    displayTag: "Pivot Bio",
    aliases: ["Pivot Bio", "PROVEN 40"],
    orgNames: ["Pivot Bio"],
  },
  "indigo-ag": {
    name: "Indigo Ag",
    displayTag: "Indigo Ag",
    aliases: ["Indigo Ag", "Indigo Agriculture"],
    orgNames: ["Indigo Ag", "Indigo Agriculture"],
  },
  illumina: {
    name: "Illumina / 因美纳",
    displayTag: "Illumina",
    aliases: ["Illumina", "因美纳", "NovaSeq"],
    orgNames: ["Illumina", "因美纳"],
  },
  longping: {
    name: "隆平高科",
    displayTag: "隆平高科",
    aliases: ["隆平高科", "袁隆平农业高科技股份有限公司", "Longping High-Tech", "隆平生物"],
    orgNames: ["隆平高科", "隆平生物"],
  },
  dabeinong: {
    name: "大北农",
    displayTag: "大北农",
    aliases: ["大北农", "大北农生物", "DBN", "北京大北农"],
    orgNames: ["大北农", "大北农生物"],
  },
  sra: {
    name: "Sugar Research Australia / 澳洲甘蔗科研局",
    displayTag: "Sugar Research Australia",
    aliases: ["Sugar Research Australia", "SRA", "澳洲甘蔗科研局", "澳大利亚甘蔗研究局"],
    orgNames: ["Sugar Research Australia"],
  },
  "gxaas-sugarcane": {
    name: "广西农科院甘蔗所",
    displayTag: "广西农科院甘蔗所",
    aliases: ["广西农科院甘蔗所", "广西农业科学院甘蔗研究所", "中蔗所", "桂糖", "GXAAS Sugarcane Research Institute"],
    orgNames: ["广西农科院甘蔗所", "广西农业科学院甘蔗研究所"],
  },
};

/** 防张冠李戴身份词典：确保标题与摘要中点名的农科/生科主体在原文中有据可查。 */
export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "john-deere", name: "John Deere / 约翰迪尔", patterns: [/john\s+deere|deere\s+&\s+company|约翰迪尔|see\s*&\s*spray/i] },
  { id: "syngenta", name: "Syngenta / 先正达", patterns: [/syngenta|先正达/i] },
  { id: "bayer-cropscience", name: "Bayer Crop Science / 拜耳作物科学", patterns: [/bayer\s+crop\s*science|拜耳作物科学|climate\s+fieldview/i] },
  { id: "corteva", name: "Corteva / 科迪华", patterns: [/corteva|科迪华/i] },
  { id: "dji-ag", name: "DJI Agriculture / 大疆农业", patterns: [/dji\s+ag(?:riculture|ras)|大疆农业/i] },
  { id: "xag", name: "XAG / 极飞科技", patterns: [/\bxag\b|极飞科技|极飞农业/i] },
  { id: "bgi", name: "BGI / 华大集团", patterns: [/\bbgi(?:-research)?\b|华大基因|华大生命科学|华大万物|华大智造/i] },
  { id: "caas", name: "CAAS / 中国农科院", patterns: [/\bcaas\b|chinese\s+academy\s+of\s+agricultural\s+sciences|中国农科院|中国农业科学院/i] },
  { id: "cas-igdb", name: "CAS-IGDB / 中科院遗传发育所", patterns: [/\bigdb\b|遗传与发育生物学研究所|中科院遗传发育所/i] },
  { id: "usda", name: "USDA / 美国农业部", patterns: [/\busda(?:-(?:ars|aphis|nifa))?\b|美国农业部/i] },
  { id: "fao", name: "FAO / 联合国粮农组织", patterns: [/\bfao\b|food\s+and\s+agriculture\s+organization|联合国粮农组织|粮农组织/i] },
  { id: "ginkgo-bioworks", name: "Ginkgo Bioworks", patterns: [/ginkgo\s+bioworks/i] },
  { id: "isomorphic-labs", name: "Isomorphic Labs", patterns: [/isomorphic\s+labs|\balphafold\s*3\b|\balphaproteo\b/i] },
  { id: "pairwise", name: "Pairwise", patterns: [/\bpairwise\b/i] },
  { id: "pivot-bio", name: "Pivot Bio", patterns: [/pivot\s+bio/i] },
  { id: "indigo-ag", name: "Indigo Ag", patterns: [/indigo\s+ag(?:riculture)?/i] },
  { id: "illumina", name: "Illumina / 因美纳", patterns: [/\billumina\b|因美纳|\bnovaseq\b/i] },
  { id: "longping", name: "隆平高科", patterns: [/隆平高科|隆平生物|longping\s+high-tech/i] },
  { id: "dabeinong", name: "大北农", patterns: [/大北农/i] },
  { id: "sra", name: "Sugar Research Australia", patterns: [/sugar\s+research\s+australia|澳洲甘蔗科研局/i] },
  { id: "gxaas-sugarcane", name: "广西农科院甘蔗所", patterns: [/广西农科院甘蔗所|广西农业科学院甘蔗研究所|桂糖\d+号/i] },
];

/** 这些域名上的文章，发布方就是对应的公司或机构。 */
export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "john-deere", domains: ["deere.com"] },
  { entityId: "syngenta", domains: ["syngenta.com", "syngentagroup.com"] },
  { entityId: "bayer-cropscience", domains: ["bayer.com", "cropscience.bayer.com"] },
  { entityId: "corteva", domains: ["corteva.com"] },
  { entityId: "dji-ag", domains: ["ag.dji.com"] },
  { entityId: "xag", domains: ["xa.com"] },
  { entityId: "bgi", domains: ["bgi.com", "genomics.cn"] },
  { entityId: "caas", domains: ["caas.cn"] },
  { entityId: "cas-igdb", domains: ["genetics.cas.cn"] },
  { entityId: "usda", domains: ["usda.gov", "ars.usda.gov", "aphis.usda.gov"] },
  { entityId: "fao", domains: ["fao.org"] },
  { entityId: "ginkgo-bioworks", domains: ["ginkgobioworks.com"] },
  { entityId: "isomorphic-labs", domains: ["isomorphiclabs.com"] },
  { entityId: "pairwise", domains: ["pairwise.com"] },
  { entityId: "pivot-bio", domains: ["pivotbio.com"] },
  { entityId: "indigo-ag", domains: ["indigoag.com"] },
  { entityId: "illumina", domains: ["illumina.com"] },
  { entityId: "sra", domains: ["sugarresearch.com.au"] },
];

/** 原文里的这些写法也算提到了对应机构。 */
export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [
  { entityId: "usda", pattern: /\bU\.S\.\s+Department\s+of\s+Agriculture\b/i },
  { entityId: "fao", pattern: /\bUN\s+Food\s+and\s+Agriculture\s+Organization\b/i },
  { entityId: "john-deere", pattern: /\bDeere\s*['’]s\b/i },
];
