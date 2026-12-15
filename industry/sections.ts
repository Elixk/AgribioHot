// 智慧农业与生物科学热点站（AgriBioHot）精细区块体系：3 大主赛道、6 大主区块 × 4 个细分方向 = 24 个子方向。
// 每个子方向的 slug 与 industry/topics.json 中的 field 主题一一对应，每个主区块的 categoryKeys 与 industry/taxonomy.ts 的 CATEGORIES 严格对齐。

export interface SectionTrackDefinition {
  key: string;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
}

export interface SubBlockDefinition {
  slug: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  keywords: readonly string[];
}

export interface SectionBlockDefinition {
  slug: string;
  code: string;
  name: string;
  nameEn: string;
  summary: string;
  summaryEn: string;
  track: string;
  categoryKeys: readonly string[];
  subBlocks: readonly [SubBlockDefinition, SubBlockDefinition, SubBlockDefinition, SubBlockDefinition];
}

export const SECTION_TRACKS: readonly SectionTrackDefinition[] = [
  {
    key: "smart-agri",
    label: "智慧农业与装备",
    labelEn: "Smart Agriculture",
    description: "涵盖无人农机、采摘除草机器人、卫星无人机遥感、农业大模型决策、植物工厂及智慧畜牧水产工程。",
    descriptionEn: "Autonomous farm machinery, agri-robotics, remote sensing, agricultural foundation models, vertical farming, and precision livestock & aquaculture.",
  },
  {
    key: "bio-science",
    label: "生物科学与合成生物",
    labelEn: "BioScience & SynBio",
    description: "聚焦作物 CRISPR 基因编辑、全基因组设计育种、抗逆光合机理、土壤微生物组、AI 蛋白质设计、合成细胞工厂与单细胞多组学。",
    descriptionEn: "Crop CRISPR gene editing, genomic selection, stress tolerance, soil microbiome, AI protein design, synthetic cell factories, and spatial multi-omics.",
  },
  {
    key: "policy-market",
    label: "产业、政策与生态",
    labelEn: "Industry, Policy & Climate",
    description: "追踪全球基因编辑与生物安全审批、粮食安全战略、农科与生科投融资并购、再生农业及农业碳汇计量。",
    descriptionEn: "Global gene-editing & biosafety approvals, food security policies, AgriTech & BioTech funding and M&A, regenerative agriculture, and carbon accounting.",
  },
] as const;

export const SECTIONS: readonly SectionBlockDefinition[] = [
  {
    slug: "smart-machinery-robotics",
    code: "A1",
    name: "智慧农机与农业机器人",
    nameEn: "Smart Machinery & Agri-Robotics",
    summary: "追踪无人驾驶拖拉机、农业植保无人机、视觉引导采摘与激光除草机器人、精准水肥一体化及采后无损分选冷链装备。",
    summaryEn: "Autonomous tractors, crop-spraying UAVs, vision-guided harvesting and laser-weeding robots, precision fertigation, and post-harvest optical sorting.",
    track: "smart-agri",
    categoryKeys: ["tech-product", "field-case"],
    subBlocks: [
      {
        slug: "autonomous-agri-machinery",
        name: "无人农机与智能装备",
        nameEn: "Autonomous Tractors & Drones",
        description: "北斗/RTK 厘米级导航无人驾驶拖拉机、智能联合收割机、大载重植保与播撒无人机及电动智能农机集群协同作业。",
        descriptionEn: "RTK-guided autonomous tractors, smart combine harvesters, heavy-payload agricultural UAVs, and electric multi-machine fleet coordination.",
        keywords: ["无人农机", "植保无人机", "RTK导航", "自动驾驶拖拉机", "Autonomous Tractor", "Agri Drone"],
      },
      {
        slug: "agri-robotics",
        name: "采摘除草机器人与具身智能",
        nameEn: "Agricultural Robotics & Embodied AI",
        description: "面向果蔬柔性采摘、大田激光智能除草、表型巡检、自动授粉与修剪的农业具身智能与多自由度机械臂系统。",
        descriptionEn: "Embodied AI and robotic manipulators for soft-fruit harvesting, laser weeding, field phenotyping, automated pollination, and pruning.",
        keywords: ["农业机器人", "采摘机器人", "激光除草", "农业具身智能", "Laser Weeding", "Harvesting Robot"],
      },
      {
        slug: "precision-irrigation-fert",
        name: "精准灌溉与水肥一体化",
        nameEn: "Precision Irrigation & Fertigation",
        description: "基于作物蒸散发模型与根区传感的智能滴灌、变量施肥（VRA）、水肥药一体化闭环控制与节水工程方案。",
        descriptionEn: "Evapotranspiration-driven smart drip irrigation, variable-rate application (VRA), closed-loop fertigation control, and water-saving engineering.",
        keywords: ["水肥一体化", "精准灌溉", "变量施肥", "VRA", "智能滴灌", "Fertigation"],
      },
      {
        slug: "postharvest-coldchain",
        name: "采后智能分选与冷链物流",
        nameEn: "Post-Harvest Grading & Cold Chain",
        description: "高光谱与近红外无损内外部品质分选、果蔬糖度酸度在线检测、气调保鲜技术与农产品全程数字冷链监控。",
        descriptionEn: "Hyperspectral and NIR non-destructive quality grading, inline Brix/acidity sensing, controlled-atmosphere storage, and digital cold-chain telemetry.",
        keywords: ["采后分选", "无损检测", "冷链物流", "近红外分选", "气调保鲜", "Post-Harvest Grading"],
      },
    ],
  },
  {
    slug: "agri-iot-remote-ai",
    code: "A2",
    name: "农业物联网、遥感与 AI 决策",
    nameEn: "Agri-IoT, Remote Sensing & AI DSS",
    summary: "汇聚卫星与无人机多光谱遥感估产、田间土壤气象边缘传感、农业垂直大模型、病虫害智能预警及植物工厂环控系统。",
    summaryEn: "Satellite and UAV multispectral crop modeling, soil & microclimate IoT sensors, agricultural foundation models, pest early warning, and CEA control.",
    track: "smart-agri",
    categoryKeys: ["tech-product", "paper", "field-case"],
    subBlocks: [
      {
        slug: "remote-sensing-gis",
        name: "卫星无人机遥感与估产",
        nameEn: "Satellite & UAV Remote Sensing",
        description: "多光谱/高光谱与合成孔径雷达（SAR）农情监测、大宗作物长势反演、干旱洪涝灾害评估及区域级产量预测模型。",
        descriptionEn: "Multispectral, hyperspectral, and SAR crop monitoring, canopy vigor inversion, drought/flood damage assessment, and regional yield forecasting.",
        keywords: ["农业遥感", "多光谱遥感", "高光谱成像", "作物估产", "NDVI", "Remote Sensing"],
      },
      {
        slug: "agri-iot-sensors",
        name: "土壤气象传感与边缘物联网",
        nameEn: "Soil & Weather IoT Sensors",
        description: "原位土壤氮磷钾与水分电导率传感器、植物穿戴式微流控生理传感、低功耗 LoRaWAN 农田组网与边缘端实时推断。",
        descriptionEn: "In-situ soil NPK/moisture/EC sensors, wearable plant physiological sensors, low-power LoRaWAN farm telemetry, and edge AI inference.",
        keywords: ["农业物联网", "土壤传感器", "植物穿戴传感器", "LoRaWAN", "农田边缘计算", "Agri-IoT"],
      },
      {
        slug: "agri-llm-dss",
        name: "农业大模型与病虫害识别决策",
        nameEn: "Agri-LLMs & Pest Decision Systems",
        description: "农学多模态大模型、田间病虫草害视觉早期识别、迁飞性害虫预测、作物生长模拟（DSSAT/APSIM）与农事处方图生成。",
        descriptionEn: "Multimodal agricultural foundation models, computer-vision pest/disease diagnostics, crop growth simulation (DSSAT/APSIM), and prescription mapping.",
        keywords: ["农业大模型", "病虫害识别", "农事决策系统", "作物生长模型", "处方图", "Agri-LLM"],
      },
      {
        slug: "controlled-env-agri",
        name: "植物工厂与智能温室环控",
        nameEn: "Vertical Farming & Smart Greenhouses",
        description: "人工光植物工厂（PFAL）动态光配方、连栋玻璃温室光温水气肥多因子耦合环控算法、气雾栽培与设施园艺节能增效。",
        descriptionEn: "Dynamic LED light recipes in vertical farms (PFAL), multi-factor climate control in smart glasshouses, aeroponics, and energy-efficient CEA.",
        keywords: ["植物工厂", "垂直农业", "智能温室", "光配方", "设施农业", "Vertical Farming"],
      },
    ],
  },
  {
    slug: "smart-livestock-aqua",
    code: "A3",
    name: "智慧畜牧、水产与动物科学",
    nameEn: "Smart Livestock, Aquaculture & Animal Science",
    summary: "覆盖生猪家禽牛羊精准饲喂与声像疫病监测、深远海智能网箱与工厂化循环水养殖、动物基因组选育、新型兽用疫苗及替代蛋白。",
    summaryEn: "Precision livestock feeding and acoustic/vision health monitoring, offshore smart aquaculture, animal genomic breeding, vet biologics, and novel proteins.",
    track: "smart-agri",
    categoryKeys: ["tech-product", "field-case", "breakthrough"],
    subBlocks: [
      {
        slug: "precision-livestock",
        name: "智慧养殖与疫病 AI 监测",
        nameEn: "Precision Livestock & Health AI",
        description: "畜禽个体三维视觉估重、咳嗽声纹与红外热成像疫病早筛、发情行为识别、智能精准饲喂与牧场数字化环控系统。",
        descriptionEn: "3D vision livestock weight estimation, acoustic cough & thermal fever screening, estrus detection, automated precision feeding, and barn climate control.",
        keywords: ["智慧畜牧", "精准饲喂", "动物疫病监测", "视觉估重", "牧场智能化", "Precision Livestock"],
      },
      {
        slug: "smart-aquaculture",
        name: "深远海智能网箱与智慧水产",
        nameEn: "Smart Aquaculture & Water IoT",
        description: "工厂化循环水养殖系统（RAS）、深远海大型智能养殖工船与抗风浪网箱、水下双目鱼群生物量估算与溶解氧智能调控。",
        descriptionEn: "Recirculating aquaculture systems (RAS), offshore smart farming vessels and cages, underwater stereo-vision biomass estimation, and dissolved oxygen control.",
        keywords: ["智慧水产", "循环水养殖", "RAS", "深远海网箱", "养殖工船", "Smart Aquaculture"],
      },
      {
        slug: "animal-genetics-health",
        name: "动物基因组选育与兽医生物制品",
        nameEn: "Animal Genomics & Vet Biologics",
        description: "猪牛羊禽高密度基因芯片与抗病分子育种、抗蓝耳病基因编辑育种、非洲猪瘟与禽流感 mRNA/亚单位疫苗及兽用生物制剂。",
        descriptionEn: "Livestock SNP arrays and disease-resistant breeding, PRRS-resistant gene-edited pigs, ASFV and avian flu mRNA/subunit vaccines, and veterinary biologics.",
        keywords: ["动物育种", "兽用疫苗", "非洲猪瘟疫苗", "抗病育种", "动物基因组", "Veterinary Biologics"],
      },
      {
        slug: "alt-protein-feed",
        name: "新型蛋白饲料与细胞培养肉",
        nameEn: "Alternative Protein & Novel Feed",
        description: "一碳气体（CO/CO2/甲醇）合成菌体蛋白饲料、昆虫蛋白与微藻饲料、豆粕减量替代营养配方及细胞培养肉支架与无血清培养基。",
        descriptionEn: "C1-gas single-cell protein feed, insect and microalgae feed ingredients, soybean meal reduction formulations, and cultivated meat scaffolds & serum-free media.",
        keywords: ["替代蛋白", "菌体蛋白", "豆粕替代", "细胞培养肉", "单细胞蛋白", "Alternative Protein"],
      },
    ],
  },
  {
    slug: "breeding-plant-genomics",
    code: "A4",
    name: "现代育种、基因编辑与植物科学",
    nameEn: "Modern Breeding, Gene Editing & Plant Science",
    summary: "深度追踪作物 CRISPR 引导编辑与碱基编辑、泛基因组与 AI 全基因组预测育种、作物抗旱耐盐耐高温及光合固氮机理、根际微生物组工程。",
    summaryEn: "Crop CRISPR prime/base editing, pan-genomics and AI genomic prediction, drought/salinity/heat resilience, photosynthetic efficiency, and rhizosphere microbiomes.",
    track: "bio-science",
    categoryKeys: ["breakthrough", "paper"],
    subBlocks: [
      {
        slug: "gene-editing-crispr",
        name: "作物 CRISPR 与精准基因编辑",
        nameEn: "Crop CRISPR & Precision Editing",
        description: "植物新型 Cas 核酸酶挖掘、碱基编辑（Base Editing）、引导编辑（Prime Editing）、大片段精准插入、无外源 DNA（Transgene-free）递送与再生体系突破。",
        descriptionEn: "Novel miniature plant Cas nucleases, base editing, prime editing, kilobase-scale targeted insertion, and transgene-free delivery and regeneration systems.",
        keywords: ["CRISPR", "基因编辑作物", "碱基编辑", "引导编辑", "Prime Editing", "植物基因递送"],
      },
      {
        slug: "molecular-ai-breeding",
        name: "全基因组选择与 AI 设计育种",
        nameEn: "Genomic Selection & AI Breeding",
        description: "主粮与经济作物泛基因组（Pan-genome）图谱、全基因组关联分析（GWAS）、多组学机器学习全基因组选择（GS）、单倍体育种与加速育种（Speed Breeding）。",
        descriptionEn: "Crop pan-genome assemblies, GWAS, multi-omics machine-learning genomic selection (GS), doubled haploid induction, and speed breeding platforms.",
        keywords: ["设计育种", "全基因组选择", "泛基因组", "分子育种", "GWAS", "Genomic Selection"],
      },
      {
        slug: "crop-stress-immunity",
        name: "作物抗逆抗病与光合效率",
        nameEn: "Crop Stress Tolerance & Photosynthesis",
        description: "作物耐盐碱、抗旱、耐极端高温冷害分子调控网络，植物免疫受体（NLR）抗稻瘟病/锈病机制，C3/C4 光合途径改造与非豆科植物自主固氮。",
        descriptionEn: "Molecular networks for salinity, drought, and thermal stress resilience, plant NLR immune receptors, C3/C4 photosynthetic engineering, and cereal nitrogen fixation.",
        keywords: ["作物抗逆", "植物免疫", "耐盐碱作物", "光合作用效率", "生物固氮", "Plant Immunity"],
      },
      {
        slug: "soil-rhizosphere-microbiome",
        name: "土壤健康与根际微生物组",
        nameEn: "Soil Health & Rhizosphere Microbiome",
        description: "植物—根际促生菌（PGPR）—菌根真菌互作信号通路、人工合成微生物群落（SynComs）构建、土壤碳氮循环及连作障碍生物修复。",
        descriptionEn: "Plant-PGPR-mycorrhizal signaling pathways, synthetic microbial communities (SynComs), soil carbon-nitrogen cycling, and biological soil remediation.",
        keywords: ["根际微生物组", "合成菌群", "SynComs", "土壤健康", "微生物互作", "Rhizosphere Microbiome"],
      },
    ],
  },
  {
    slug: "synbio-ai4bio-biomanuf",
    code: "A5",
    name: "合成生物学、AI4Bio 与生物制造",
    nameEn: "Synthetic Biology, AI4Bio & Biomanufacturing",
    summary: "聚焦蛋白质与基因调控元件生成式 AI 设计、人工基因线路与底盘细胞改造、生物农药与生物固氮菌剂精密发酵、植物单细胞空间多组学。",
    summaryEn: "Generative AI for protein and regulatory element design, synthetic gene circuits and chassis engineering, precision fermentation for bio-inputs, and spatial multi-omics.",
    track: "bio-science",
    categoryKeys: ["breakthrough", "paper", "tech-product"],
    subBlocks: [
      {
        slug: "ai-protein-mol-design",
        name: "AI 蛋白质设计与酶定向进化",
        nameEn: "AI Protein & Enzyme Design",
        description: "基于扩散模型与结构预测（AlphaFold/ESM/RFdiffusion）的从头蛋白质设计、工业与农业关键酶活性及热稳定性定向进化、DNA/RNA 基础大模型。",
        descriptionEn: "De novo protein design via diffusion and folding models (AlphaFold, ESM, RFdiffusion), enzyme directed evolution, and genomic DNA/RNA foundation models.",
        keywords: ["AI蛋白质设计", "酶定向进化", "AlphaFold", "生物大模型", "从头设计蛋白", "AI4Bio"],
      },
      {
        slug: "synthetic-biology",
        name: "基因线路与合成细胞工厂",
        nameEn: "Gene Circuits & Synthetic Cell Factories",
        description: "微生物与植物底盘细胞代谢通量重构、动态生物传感器与基因逻辑门线路、高价值天然产物（萜类/生物碱/黄酮）异源生物合成及人工染色体。",
        descriptionEn: "Microbial and plant chassis metabolic engineering, genetic logic circuits, heterologous biosynthesis of high-value natural products, and synthetic chromosomes.",
        keywords: ["合成生物学", "细胞工厂", "代谢工程", "基因线路", "天然产物合成", "Synthetic Biology"],
      },
      {
        slug: "biomanufacturing-ferment",
        name: "精密发酵与生物农资制造",
        nameEn: "Precision Fermentation & Bio-Inputs",
        description: "RNA 生物农药（dsRNA 喷剂）、工程化固氮微生物肥料、植物生物刺激素、高密度连续精密发酵放大工艺及无细胞生物制造系统。",
        descriptionEn: "Sprayable dsRNA biopesticides, engineered nitrogen-fixing biofertilizers, biostimulants, continuous precision fermentation scale-up, and cell-free biomanufacturing.",
        keywords: ["生物制造", "精密发酵", "RNA生物农药", "生物固氮肥", "生物刺激素", "Biomanufacturing"],
      },
      {
        slug: "multi-omics-singlecell",
        name: "单细胞空间组学与生命科学仪器",
        nameEn: "Single-Cell, Spatial Omics & Instruments",
        description: "动植物单细胞转录组与空间代谢组学图谱、长读长高通量测序仪、高通量自动化移液工作站（Biofoundry）及高通量表型组学成像装备。",
        descriptionEn: "Plant and animal single-cell and spatial transcriptomics/metabolomics atlases, long-read sequencers, automated biofoundries, and high-throughput phenotyping platforms.",
        keywords: ["单细胞组学", "空间转录组", "高通量测序", "表型组学", "Biofoundry", "Spatial Omics"],
      },
    ],
  },
  {
    slug: "agri-bio-policy-market",
    code: "A6",
    name: "产业商业、碳汇生态与政策监管",
    nameEn: "Agri-Bio Industry, Carbon & Regulation",
    summary: "覆盖全球基因编辑与生物育种安全证书审批、各国粮食安全与农业补贴政策、农科与生科投融资并购，以及再生农业与土壤碳汇 MRV 核算。",
    summaryEn: "Gene-editing and bio-breeding biosafety approvals, food security and subsidy policies, AgriTech/BioTech venture funding & M&A, and regenerative carbon MRV.",
    track: "policy-market",
    categoryKeys: ["policy", "industry", "opinion"],
    subBlocks: [
      {
        slug: "biosafety-gmo-reg",
        name: "基因编辑审批与生物安全监管",
        nameEn: "Biosafety & Gene-Editing Regulation",
        description: "中国农业用基因编辑生物安全证书与转基因品种审定、美国 USDA-APHIS/FDA 豁免审查、欧盟 NGT 立法进程及合成生物实验室生物安全规范。",
        descriptionEn: "China gene-editing biosafety certificates and GM variety approvals, USDA-APHIS/FDA regulatory exemptions, EU NGT legislation, and biosecurity compliance.",
        keywords: ["生物安全证书", "品种审定", "基因编辑监管", "NGT立法", "转基因审批", "Biosafety Regulation"],
      },
      {
        slug: "agri-policy-foodsec",
        name: "粮食安全战略与农业政策",
        nameEn: "Food Security & Agricultural Policy",
        description: "种业振兴与高标准农田建设政策、FAO 与各国粮食供需及战略储备报告、农机购置与应用补贴、跨境农产品贸易与检疫标准。",
        descriptionEn: "Seed industry revitalization and high-standard farmland policies, FAO global food supply reports, smart machinery subsidies, and agricultural trade standards.",
        keywords: ["粮食安全", "种业振兴", "农业政策", "农机补贴", "FAO报告", "Food Security"],
      },
      {
        slug: "agritech-biotech-funding",
        name: "农科与生科投融资及巨头并购",
        nameEn: "AgriTech & BioTech Funding & M&A",
        description: "全球智慧农业、生物育种与合成生物学初创公司融资、跨国农化种业巨头（先正达/拜耳/科迪华/迪尔）财报、管线授权合作与并购重组。",
        descriptionEn: "Venture funding in AgriTech, bio-breeding, and SynBio startups, earnings and pipeline licensing of major agribusinesses (Syngenta, Bayer, Corteva, Deere), and M&A.",
        keywords: ["农业投融资", "生物科技融资", "种业并购", "AgriTech投资", "管线合作", "AgriTech Funding"],
      },
      {
        slug: "climate-carbon-regen",
        name: "再生农业、碳汇计量与气候适应",
        nameEn: "Regenerative Ag & Carbon Accounting",
        description: "保护性耕作与再生农业实践、农田土壤有机碳（SOC）固存、农业温室气体减排与碳信用 MRV（监测、报告与核查）体系、气候韧性农业。",
        descriptionEn: "Conservation tillage and regenerative farming practices, soil organic carbon (SOC) sequestration, agricultural GHG mitigation and carbon credit MRV, and climate adaptation.",
        keywords: ["再生农业", "农业碳汇", "土壤固碳", "碳核算MRV", "气候适应农业", "Regenerative Agriculture"],
      },
    ],
  },
] as const;
