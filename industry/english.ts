// 英文版（/en/…）用的行业词：类别、标签、主题和主题分组的英文名。
// 键与 taxonomy.ts、topics.json 完全对齐，并通过 tests/industry-english.standalone.test.ts 校验。
import type { CATEGORIES } from "./taxonomy.ts";

export const ENGLISH = true;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

/** 类别：筛选标签、分类 RSS 标题、日报栏目。 */
export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  breakthrough: {
    label: "Advances",
    feedLabel: "Scientific Breakthroughs",
    section: "Scientific breakthroughs",
  },
  paper: {
    label: "Papers",
    feedLabel: "Journals & Preprints",
    section: "Top journals & preprints",
  },
  "tech-product": {
    label: "Gear",
    feedLabel: "Smart Equipment & Bio-Products",
    section: "Smart equipment & bio-products",
  },
  "field-case": {
    label: "Field",
    feedLabel: "Field Trials & Deployment",
    section: "Field trials & industrial deployment",
  },
  industry: {
    label: "Industry",
    feedLabel: "Industry & Funding",
    section: "Corporate news & funding",
  },
  policy: {
    label: "Policy",
    feedLabel: "Agri-Policy & Biosafety Approvals",
    section: "Agri-policy & biosafety approvals",
  },
  guide: {
    label: "Guides",
    feedLabel: "Technical Guides & Protocols",
    section: "Technical practices & opinions",
  },
  opinion: {
    label: "Opinion",
    feedLabel: "Perspectives & Opinion",
    section: "Technical practices & opinions",
  },
};

/** 标签（含 CATEGORY_TAGS、TOPIC_TAGS 及 TAG_DISPLAY 里给读者看的短词）。 */
export const TAG_EN: Record<string, string> = {
  科研突破: "Breakthroughs",
  "论文/研究": "Papers",
  论文: "Papers",
  "装备/产品": "Equipment & products",
  装备与产品: "Equipment & products",
  田间落地: "Field deployment",
  产业动态: "Industry news",
  "政策/审批": "Policy & approvals",
  政策审批: "Policy & approvals",
  技术实践: "Technical guides",
  行业观点: "Perspectives",
  "评测/测产": "Field trials & yield",
  测产与评测: "Field trials & yield",
  "开源/数据集": "Open datasets",
  开源数据集: "Open datasets",
  "非农生/通用资讯": "General news",
  其他: "Other",
  无人农机: "Autonomous machinery",
  农业机器人: "Agri-robotics",
  精准灌溉: "Precision irrigation",
  采后冷链: "Post-harvest & cold chain",
  农业遥感: "Agri remote sensing",
  农业物联网: "Agri-IoT",
  农业大模型: "Agri-LLMs & DSS",
  植物工厂: "Vertical farming & CEA",
  智慧畜牧: "Precision livestock",
  智慧水产: "Smart aquaculture",
  动物育种与疫苗: "Animal genomics & vaccines",
  替代蛋白: "Alternative protein",
  CRISPR基因编辑: "CRISPR gene editing",
  设计育种: "Genomic & AI breeding",
  作物抗逆与光合: "Crop resilience & photosynthesis",
  根际微生物组: "Rhizosphere microbiome",
  AI蛋白质设计: "AI protein design",
  合成生物学: "Synthetic biology",
  生物制造与农资: "Biomanufacturing & bio-inputs",
  单细胞与空间组学: "Single-cell & spatial omics",
  生物安全审批: "Biosafety approvals",
  粮食安全政策: "Food security policy",
  农科生科投融资: "AgriTech & BioTech funding",
  再生农业与碳汇: "Regenerative ag & carbon",
  隆平高科: "Longping High-Tech",
  大北农: "DBN Group",
};

/** 主题（topics.json 的 slug）：名字和一句话介绍。 */
export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  "john-deere": {
    name: "John Deere",
    definition: "Autonomous tractors, See & Spray vision-guided sprayers, and digital farming platforms from John Deere.",
  },
  syngenta: {
    name: "Syngenta",
    definition: "Syngenta Group's advances in bio-breeding, gene-edited traits, crop protection, biologicals, and digital agriculture.",
  },
  "bayer-cropscience": {
    name: "Bayer Crop Science",
    definition: "Short-stature corn, biotech trait pipelines, novel crop protection molecules, and Climate FieldView from Bayer.",
  },
  corteva: {
    name: "Corteva Agriscience",
    definition: "Corteva and Pioneer's CRISPR disease-resistant crops, hybrid breeding technologies, and biologicals.",
  },
  "dji-ag": {
    name: "DJI Agriculture",
    definition: "DJI Agras spraying and spreading drones, multispectral farm surveying, and precision aerial application.",
  },
  xag: {
    name: "XAG",
    definition: "XAG's agricultural drones, unmanned ground vehicles, autopilot systems, smart fertigation, and unmanned farms.",
  },
  bgi: {
    name: "BGI Group",
    definition: "BGI's spatial multi-omics, high-throughput sequencing, perennial rice breeding, and soil microbiome restoration.",
  },
  caas: {
    name: "CAAS (Chinese Academy of Agricultural Sciences)",
    definition: "Crop pan-genomes, molecular design breeding, pest control, and smart machinery from CAAS institutes.",
  },
  "cas-igdb": {
    name: "CAS-IGDB (Institute of Genetics & Developmental Biology)",
    definition: "Breakthroughs in plant prime editing, stress immunity, regenerative breeding, and plant synthetic biology from CAS.",
  },
  usda: {
    name: "USDA",
    definition: "USDA-ARS agricultural research discoveries, USDA-APHIS gene-edited crop regulatory exemptions, and policy reports.",
  },
  fao: {
    name: "UN FAO",
    definition: "UN Food and Agriculture Organization reports on global food security, climate-resilient farming, and transboundary pests.",
  },
  "ginkgo-bioworks": {
    name: "Ginkgo Bioworks",
    definition: "Ginkgo Bioworks' cell programming foundry, agricultural biologicals pipelines, and biosecurity monitoring.",
  },
  "isomorphic-labs": {
    name: "Isomorphic Labs / DeepMind Bio",
    definition: "AlphaFold, AlphaProteo, and generative AI for biomolecular structure prediction and design.",
  },
  pairwise: {
    name: "Pairwise",
    definition: "Pairwise's Fulcrum base and prime editing platform, gene-edited berries, leafy greens, and row crop traits.",
  },
  "pivot-bio": {
    name: "Pivot Bio",
    definition: "Gene-edited nitrogen-fixing microbial inoculants for corn and wheat, field yield trials, and commercialization.",
  },
  "indigo-ag": {
    name: "Indigo Ag",
    definition: "Endophytic microbial seed treatments, regenerative soil carbon sequestration, and agricultural carbon MRV.",
  },
  illumina: {
    name: "Illumina",
    definition: "High-throughput sequencing platforms, agricultural genotyping arrays, and multi-omics tools from Illumina.",
  },
  longping: {
    name: "Longping High-Tech",
    definition: "Hybrid rice breeding, approved GM/gene-edited corn and soybean traits, and global seed business updates.",
  },
  dabeinong: {
    name: "DBN Group (Dabeinong)",
    definition: "Biosafety approvals for insect-resistant and herbicide-tolerant corn and soybean traits, smart hog farming, and bio-feed.",
  },
  "autonomous-agri-machinery": {
    name: "Autonomous Tractors & Drones",
    definition: "RTK-guided autonomous tractors, smart combine harvesters, heavy-payload agricultural UAVs, and multi-machine fleet control.",
  },
  "agri-robotics": {
    name: "Agricultural Robotics & Embodied AI",
    definition: "Embodied AI and robotic manipulators for fruit harvesting, laser weeding, field phenotyping, pollination, and pruning.",
  },
  "precision-irrigation-fert": {
    name: "Precision Irrigation & Fertigation",
    definition: "Evapotranspiration-driven smart drip irrigation, variable-rate application (VRA), and closed-loop fertigation engineering.",
  },
  "postharvest-coldchain": {
    name: "Post-Harvest Grading & Cold Chain",
    definition: "Hyperspectral and NIR non-destructive quality grading, inline Brix/acidity sensing, and digital cold-chain monitoring.",
  },
  "remote-sensing-gis": {
    name: "Satellite & UAV Remote Sensing",
    definition: "Multispectral, hyperspectral, and SAR crop vigor monitoring, disaster assessment, and regional yield forecasting.",
  },
  "agri-iot-sensors": {
    name: "Soil & Weather IoT Sensors",
    definition: "In-situ soil NPK/moisture/EC sensors, wearable plant physiological sensors, LoRaWAN farm telemetry, and edge AI.",
  },
  "agri-llm-dss": {
    name: "Agri-LLMs & Pest Decision Systems",
    definition: "Multimodal agricultural foundation models, computer-vision pest diagnostics, crop growth models, and prescription maps.",
  },
  "controlled-env-agri": {
    name: "Vertical Farming & Smart Greenhouses",
    definition: "Dynamic LED light recipes in vertical farms (PFAL), multi-factor climate control in smart greenhouses, and aeroponics.",
  },
  "precision-livestock": {
    name: "Precision Livestock & Health AI",
    definition: "3D vision livestock weight estimation, acoustic/thermal disease screening, estrus detection, and automated precision feeding.",
  },
  "smart-aquaculture": {
    name: "Smart Aquaculture & Water IoT",
    definition: "Recirculating aquaculture systems (RAS), offshore smart farming vessels and cages, and stereo-vision biomass sensing.",
  },
  "animal-genetics-health": {
    name: "Animal Genomics & Vet Biologics",
    definition: "Livestock SNP arrays, disease-resistant gene-edited breeding, ASFV and avian flu mRNA/subunit vaccines, and vet biologics.",
  },
  "alt-protein-feed": {
    name: "Alternative Protein & Novel Feed",
    definition: "C1-gas single-cell protein feed, insect and microalgae feed ingredients, soybean meal reduction, and cultivated meat.",
  },
  "gene-editing-crispr": {
    name: "Crop CRISPR & Precision Editing",
    definition: "Novel miniature plant Cas nucleases, base editing, prime editing, targeted insertion, and transgene-free delivery.",
  },
  "molecular-ai-breeding": {
    name: "Genomic Selection & AI Breeding",
    definition: "Crop pan-genome assemblies, GWAS, multi-omics machine-learning genomic selection (GS), and speed breeding.",
  },
  "crop-stress-immunity": {
    name: "Crop Stress Tolerance & Photosynthesis",
    definition: "Molecular networks for salinity, drought, and heat resilience, plant NLR immunity, C3/C4 photosynthesis, and nitrogen fixation.",
  },
  "soil-rhizosphere-microbiome": {
    name: "Soil Health & Rhizosphere Microbiome",
    definition: "Plant-PGPR-mycorrhizal signaling, synthetic microbial communities (SynComs), soil C/N cycling, and bioremediation.",
  },
  "ai-protein-mol-design": {
    name: "AI Protein & Enzyme Design",
    definition: "De novo protein design via AlphaFold/ESM/RFdiffusion, enzyme directed evolution, and genomic DNA/RNA foundation models.",
  },
  "synthetic-biology": {
    name: "Gene Circuits & Synthetic Cell Factories",
    definition: "Microbial and plant chassis metabolic engineering, genetic logic circuits, and natural product heterologous biosynthesis.",
  },
  "biomanufacturing-ferment": {
    name: "Precision Fermentation & Bio-Inputs",
    definition: "Sprayable dsRNA biopesticides, engineered nitrogen-fixing biofertilizers, biostimulants, and precision fermentation scale-up.",
  },
  "multi-omics-singlecell": {
    name: "Single-Cell, Spatial Omics & Instruments",
    definition: "Plant and animal single-cell and spatial omics atlases, long-read sequencers, biofoundries, and high-throughput phenotyping.",
  },
  "biosafety-gmo-reg": {
    name: "Biosafety & Gene-Editing Regulation",
    definition: "Gene-editing biosafety certificates, GM variety approvals, USDA-APHIS/FDA exemptions, and EU NGT legislation.",
  },
  "agri-policy-foodsec": {
    name: "Food Security & Agricultural Policy",
    definition: "Seed industry revitalization policies, FAO food supply reports, smart machinery subsidies, and agricultural trade standards.",
  },
  "agritech-biotech-funding": {
    name: "AgriTech & BioTech Funding & M&A",
    definition: "Venture funding in AgriTech and SynBio startups, major agribusiness earnings, pipeline licensing, and M&A deals.",
  },
  "climate-carbon-regen": {
    name: "Regenerative Ag & Carbon Accounting",
    definition: "Conservation tillage, soil organic carbon (SOC) sequestration, agricultural GHG mitigation, and carbon credit MRV.",
  },
  "major-breakthroughs": {
    name: "Scientific Breakthroughs",
    definition: "Milestone experimental breakthroughs in crop/animal gene editing, stress resilience, AI protein design, and agri-robotics.",
  },
  "top-journals-preprints": {
    name: "Top Journals & Preprints",
    definition: "High-impact papers and open genomic datasets from Nature Biotech, Nature Plants, Nature Food, Molecular Plant, and bioRxiv.",
  },
  "smart-equip-bioproducts": {
    name: "Smart Equipment & Bio-Products",
    definition: "Launches of autonomous farm machinery, agri-robots, IoT sensors, life-science instruments, biopesticides, and novel crop traits.",
  },
  "field-trials-yield": {
    name: "Field Trials & Yield Reports",
    definition: "Real-world field demonstrations and official yield assessments with verified yield gains, water/fertilizer savings, or cost cuts.",
  },
  "biosafety-policy-approvals": {
    name: "Policy & Biosafety Approvals",
    definition: "Regulatory approvals for gene-edited and GM crops, variety certification notices, seed subsidies, and food security reports.",
  },
  "industry-deals": {
    name: "Corporate News & Funding",
    definition: "AgriTech and BioTech startup funding rounds, agribusiness earnings, licensing partnerships, and M&A transactions.",
  },
  "tech-guides-opinions": {
    name: "Technical Guides & Perspectives",
    definition: "Hands-on bioinformatics and CEA engineering practices, plus in-depth commentary from leading scientists and industry leaders.",
  },
};

/** 主题分组（topics.json 的 groups）。 */
export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: {
    name: "Companies & Institutes",
    blurb: "Follow leading agri-machinery makers, seed giants, SynBio pioneers, and national research institutes",
  },
  field: {
    name: "Research & Engineering Areas",
    blurb: "Explore all 24 sub-directions across Smart Agriculture Engineering and Modern Biological Sciences",
  },
  genre: {
    name: "Content Types & Venues",
    blurb: "Browse by breakthroughs, top journal papers, smart equipment, field trials, biosafety approvals, and perspectives",
  },
};

/** 日报报头“N 项重大突破”。 */
export const RELEASE_UNIT_EN = { one: "major breakthrough", many: "major breakthroughs" };
