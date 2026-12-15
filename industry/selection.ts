// 智农生科热点（AgriBioHot）精选评分门槛配置。
// 评分标准本身写在 prompts/selection-score.md；这里决定各信源分级与类别的入选分数线。
// 每篇资料由评分模型独立打两次分（0–100），两次之和 ≥ 2 × 门槛才成为精选候选。

export const SELECTION = {
  /**
   * 信源分级 → 入选门槛（平均分）：
   *   T1 顶刊（Nature Plants / Nature Biotech / Molecular Plant 等）与权威官方机构（USDA / FAO / 农科院所）
   *   T1_5 预印本（bioRxiv / arXiv q-bio）与核心龙头官方技术渠道
   *   T2 农业科技与生物技术专业媒体、科学新闻与个人专栏
   */
  thresholds: { T1: 48, T1_5: 50, T2: 58 } as Record<string, number>,
  /**
   * 信源类别 → 门槛下限（只抬不降）：
   *   preprint 预印本与高频技术快讯：日常量大，仅挑选实验设计扎实、性状或算法有实质突破的研究进入精选
   *   commodity 农产品现货行情与常规统计月报：仅在涉及重大粮食安全拐点或政策调整时入选
   */
  classes: {
    preprint: { label: "预印本与技术简报", threshold: 54 },
    commodity: { label: "常规农情与统计通报", threshold: 58 },
  } as Record<string, { label: string; threshold: number }>,
  /**
   * 没入选、但平均分高于这个数的资料，也用精选的写法（内容理解：标题、摘要、推荐理由）来写，
   * 其余用更便宜的“标题摘要翻译”。
   */
  understandFloor: 40,
  /**
   * 浏览“全部动态”（网页列表、接口和 RSS 的全部模式）只出平均分不低于这个数的资料，没评上分的照常出；
   * 搜索仍覆盖全部。
   */
  browseFloor: 15,
} as const;
