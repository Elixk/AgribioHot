# AgriBioHot 系统架构与工程实施记录

> 收敛基线日期：2026-12-15  
> 项目目录：`sites/agribiohot/`（智慧农业与现代生物科学前沿情报聚合平台）  
> 关联手册：[运维索引](ops/README.md) · [生产操作与维护手册](ops/OPERATIONS_AND_MAINTENANCE_MANUAL.md) · [架构说明](architecture.md) · [部署说明](deploy.md)

---

## 一、项目定位与架构原则

`AgriBioHot（智农生科热点）` 是面向**智慧农业工程**与**现代生物科学 / 合成生物学**双轨的前沿情报聚合、智能评分筛选、多源事件归并与日/周/月报发布平台，对外提供中英双语 Web 站点、分类 RSS、只读 REST API（OpenAPI v1）、Agent Markdown 与 MCP 服务（工具前缀 `agribiohot_*`）。

1. **物理双站完全隔离**：同仓兄弟站点 `sites/secpulse/`（Compose 项目 `secpulse`，端口 `3001`）与本站 `sites/agribiohot/`（Compose 项目 `agribiohot`，端口 `3002`）各自拥有独立的 `apps/`、`packages/`、`modules/`、`industry/`、`site/`、`database/`、`Dockerfile` 与 PostgreSQL 17 数据卷，共享零代码、零进程、零数据库表。
2. **模块与核心边界严格解耦**：行业词表、主题与提示词全部收口在 [`industry/`](../industry/taxonomy.ts)；站点品牌文案、模型预设与出刊节奏收口在 [`site/`](../site/site.ts)；精细区块与纵深专版通过模块插件契约放入 [`modules/sections/`](../modules/sections/module.ts)，由 [`site/modules/`](../site/modules/index.ts) 注册挂接，核心应用仅保留通用 `homeTop` 插槽与少量通用采集/排版增强。
3. **隐私与脱敏约束**：真实内网地址、SSH 账号、API 密钥与个人本机绝对路径不写入任何 Git 跟踪文件或本交付文档。

---

## 二、系统核心模块与行业体系明细

### 2.1 站点身份、双语文案与条款配置（`site/`）

| 文件路径 | 核心实现内容 |
| :--- | :--- |
| [`site/site.ts`](../site/site.ts) | 设定站名 `AgriBioHot`、行业词 `Agri`、`mcpPrefix: "agribiohot"`、出刊节奏 `EDITION_TIMES`（日报 `08:00` / 周一 `10:00` / 每月 1 日 `10:30` CST）、双语 SEO 标题与分享图 `CARDS` 文案、默认匿名免登录与 `ALERTS` 阈值 |
| [`site/brand/Logo.tsx`](../site/brand/Logo.tsx)、[`site/brand/logo.svg`](../site/brand/logo.svg) | 实现 `AgriBioHot` 叶脉科技品牌图形、字标与 SVG 图标资源 |
| [`site/changelog.json`](../site/changelog.json) | 写入 `2026-11-30` 上线首条平台更新日志 |
| [`site/pages/terms.md`](../site/pages/terms.md)、[`site/pages/privacy.md`](../site/pages/privacy.md) | 替换为智慧农业/生物科学科研参考与合规免责声明、匿名本地存储说明（无残留模板占位符） |
| [`site/public/manifest.webmanifest`](../site/public/manifest.webmanifest) | 适配 `AgriBioHot` Web Manifest 名称与展示元数据 |
| [`site/modules/`](../site/modules/index.ts) | `index.ts`、`server.ts`、`web.ts` 与 `package.json` 挂载自定义模块 `@aihot/module-sections` |

### 2.2 智慧农业与生物科学领域知识体系（`industry/`）

| 文件路径 | 核心实现内容 |
| :--- | :--- |
| [`industry/taxonomy.ts`](../industry/taxonomy.ts) | 定义 **8 大一级分类**（`breakthrough`、`paper`、`tech-product`、`field-case`、`industry`、`policy`、`guide`、`opinion`）及精简 2 字筛选胶囊（突破/论文/装备/落地/产业/政策/实践/观点）；定义 `12` 个分类标签、`24` 个技术主题标签、`21` 个机构实体标签、近义词归并表 `TAG_SYNONYMS` 及防张冠李戴 `ENTITIES`（别名、官网域名、上下文匹配） |
| [`industry/topics.json`](../industry/topics.json) | 收录 **`50` 个公开主题页**（`19` 个农科与生科机构/企业 + `24` 个细分技术方向 + `7` 个体裁类别） |
| [`industry/sections.ts`](../industry/sections.ts) | 定义 **3 大赛道 × 6 大主区块 × 24 个细分技术方向**：`A1` 智慧农机与农业机器人、`A2` 农业物联网遥感与 AI 决策、`A3` 智慧畜牧水产与动物科学、`A4` 现代育种基因编辑与植物科学、`A5` 合成生物学 AI4Bio 与生物制造、`A6` 产业商业碳汇生态与政策监管 |
| [`industry/selection.ts`](../industry/selection.ts) | 按智农生科特性重设双轮平均分入选门槛：`T1=48`、`T1_5=50`、`T2=58`；信源类别下限 `preprint=54`、`commodity=58`；`understandFloor=40`、`browseFloor=15` |
| [`industry/prompts/`](../industry/prompts/selection-score.md) | 全套重写 `9` 份提示词（预筛 `prefilter`、评分 `selection-score`、理解 `content-understanding`、结构抽取 `structure`、摘要 `summarize-article`、领域规则 `rules-domain`、安全 `safety`、周期编报 `report-period` / `report-period-sections`），奖励田间测产、性状改良与生物安全审批里程碑，压制通用养生、纯行情广告与无关软文 |
| [`industry/wording.ts`](../industry/wording.ts)、[`industry/english.ts`](../industry/english.ts) | 同步智农生科中英文术语映射与 2 字英文分类短词，适配英文版界面、API 与周月报模板 |
| [`industry/sources.json`](../industry/sources.json) | 经实测建成 **`105` 路信源配置（`102` 路启用、`3` 路停用）**，详见第三节 |

### 2.3 精细区块与垂直专版模块（`modules/sections/`）

通过 [`@aihot/module-sections`](../modules/sections/module.ts) 插件承载领域区块与纵深专版能力：

1. **6 大主区块与 24 细分方向引擎**（[`registry.ts`](../modules/sections/registry.ts)、[`server.ts`](../modules/sections/server.ts)、[`web.tsx`](../modules/sections/web.tsx)）：
   - 路由与界面：`/sections`、`/sections/:slug`（含 `/en/sections`、`/en/sections/:slug`）、首页顶部可折叠 6 大主区块跳转条 [`HomeSectionBar.tsx`](../modules/sections/web/HomeSectionBar.tsx)（经 [`apps/web/app/modules.ts`](../apps/web/app/modules.ts) 与 [`home.tsx`](../apps/web/app/routes/home.tsx) `homeTop` 插槽注入）。
   - 接口与开放能力：`/api/site/sections`、`/api/site/sections/:slug`、Agent Markdown、站点地图及 MCP 只读工具 `agribiohot_get_sections`。
   - 强一致性校验：[`registry.ts`](../modules/sections/registry.ts) 的 `validateSectionsConfig()` 校验 6 大区块、`24` 子方向与 `topics.json` / `taxonomy.ts` 一一对应。
2. **智慧农业三大纵深专版与 Agent 技能导航**（[`agri-vertical.ts`](../modules/sections/agri-vertical.ts)、[`agri-module.ts`](../modules/sections/agri-module.ts)）：
   - **甘蔗全产业链专版**（`/sugarcane`、`/en/sugarcane`、`/api/site/agri/sugarcane`）：聚合 `12` 路甘蔗核心来源（云南糖网、云南农科院甘蔗所、广西农科院甘蔗所、`Sugar Tech`、`ICAR-SBI JSR`、`ChiniMandi`、`Revista Cultivar`、`NovaCana`、`Ragus`、`The Sugar Association`、`arXiv Sugarcane`、`Crossref Sugarcane`）及全站甘蔗关键词命中条目，按 `industry` / `research` / `market` 分栏展示。
   - **农科期刊与机构源导航**（`/journals`、`/en/journals`、`/api/site/agri/journals`）：按 `journal`（顶刊）、`institute`（科研院所/农科院/国际机构）、`media`（垂直媒体）、`preprint`（预印本）四类实时展示近 30 日入库量、健康度与全文许可状态。
   - **开放数据集与工具资源**（`/resources`、`/en/resources`、`/api/site/agri/resources`）及 [`AgentSkillTrack.tsx`](../modules/sections/web/AgentSkillTrack.tsx) 接入导引。

### 2.4 智慧农业专项热点榜、视觉主题与阅读体验（`contracts` / `api` / `web`）

| 模块范围 | 核心实现说明 |
| :--- | :--- |
| **专项热点榜** | [`packages/contracts/src/site.ts`](../packages/contracts/src/site.ts) 定义 `AGRI_WINDOWS`；[`packages/backend/src/publication/hot.ts`](../packages/backend/src/publication/hot.ts) 提供 `agriRanking()`；[`apps/api/src/routes/site.ts`](../apps/api/src/routes/site.ts) 暴露 `GET /api/site/agri-hot/:board`；[`apps/web/app/routes/hot.tsx`](../apps/web/app/routes/hot.tsx) 支持 `overview`（72h）/ `research`（168h）/ `industry`（168h）/ `sugarcane`（336h）与 `discussion`（48h）榜单切换 |
| **视觉主题与字体** | [`apps/web/app/app.css`](../apps/web/app/app.css)、[`canvas.ts`](../apps/web/app/lib/canvas.ts)、[`local-state.ts`](../apps/web/app/lib/local-state.ts) 采用「植物学实验室 / 深苔藓绿」双主题配色（亮色 `#eff5f0`、暗色 `#0c110f`、`--font-serif` 宋体衬线标题与赤陶高亮） |
| **导航与卡片细节** | [`nav.ts`](../apps/web/app/components/shell/nav.ts) 与 [`all.tsx`](../apps/web/app/routes/all.tsx) 统一「全部智农动态 / 智农日报」双语文案；[`Sidebar.tsx`](../apps/web/app/components/shell/Sidebar.tsx) 与 `modules/sections/web.tsx` 调整选中高对比样式与田块图标；[`SourceAvatar.tsx`](../apps/web/app/components/ui/SourceAvatar.tsx) 增加浅色圆形底托解决透明深色所徽暗色可见度问题；[`FeedItem.tsx`](../apps/web/app/features/feed/FeedItem.tsx) 过滤与主分类重合标签；[`topics.tsx`](../apps/web/app/routes/topics.tsx) 置顶活跃主题并将零更新实体折叠 |

### 2.5 采集管线、正文提取与离线镜像加固（`packages/backend/src/` 与部署配置）

| 文件路径 | 核心实现内容 |
| :--- | :--- |
| [`config.ts`](../packages/backend/src/config.ts)、[`http-fetch.ts`](../packages/backend/src/lib/http-fetch.ts)、[`.env.example`](../.env.example) | 支持 `EGRESS_PROXY_CN`（默认 `false`），允许内网部署宿主机在开启时经正向代理访问 `.cn` 农科官网并继续保持内网地址/SSRF/DoH 阻断 |
| [`collect.ts`](../packages/backend/src/sources/collect.ts)、[`listing-fetch.ts`](../packages/backend/src/sources/listing-fetch.ts) | 通过 `listingService()` 对 `api.crossref.org` 与 `export.arxiv.org` / `rss.arxiv.org` 实施进程内串行节流；故障退避尊重目标源 `Retry-After` 延长等待 |
| [`rss.ts`](../packages/backend/src/sources/rss.ts) | 专门解析 `rss.sciencedirect.com` 条目中的 `"Available online ..."` 实际在线发布日，避免预排未来卷期号覆盖真实时间；补充 `entryCount` 统计 |
| [`json-list.ts`](../packages/backend/src/sources/json-list.ts)、[`web-list.ts`](../packages/backend/src/sources/web-list.ts) | Crossref `<jats:title>` / `<jats:p>` 结构化转 `<h3>` / `<p>` 供「本文目录」与阅读页使用；`web_list` 在 `readableDocument()` 缺失正文时用 `detail.summarySelector`（≥200 字符）降级兜底，支持 `farmer_home` 适配 |
| [`filters.ts`](../packages/backend/src/sources/filters.ts)、[`config-keys.ts`](../packages/backend/src/sources/config-keys.ts) | 扩展 `ingestNoiseFilter.titleWords` 词边界关键词白名单与 `farmer_home` 配置白名单 |
| [`icons.ts`](../packages/backend/src/sources/icons.ts) | 引入 `sharp` 校验白底渲染后的 favicon 像素，自动剔除纯白/空白图并回退字母头像 |
| [`detail.ts`](../packages/backend/src/publication/detail.ts)、[`translate.ts`](../packages/backend/src/editorial/translate.ts) | `body_mode='full'` 且仅存 `body_text` 时自动补齐 `textToHtml` 渲染、Markdown 导出及 `translatePending` 翻译触发 |
| [`Dockerfile`](../Dockerfile)、[`docker-compose.yml`](../docker-compose.yml) | 支持 `ARG OFFLINE_BUILD=false`（设为 `true` 时跳过在线 `apt-get` 并从 `.npm-cache/` 离线装包）；`docker-compose.yml` 设定项目名 `agribiohot`、独立宿主机映射端口 `3002:3000` 并默认关闭全部自动化安全阀 |

---

## 三、全站信源底盘配置与公众号能力说明

### 3.1 信源配置总览（[`industry/sources.json`](../industry/sources.json)）

当前配置共登记 **`105`** 路信源：其中 **`102`** 路启用、**`3`** 路已明确置为 `"enabled": false` 停用（`rss-croplife`、`rss-agdaily`、`rss-agfundernews`，库内历史已采集的 **`47`** 篇文章完整保留不删）。

| 分类维度 | 明细分布 |
| :--- | :--- |
| **按采集协议 (`kind`)** | `rss`: `65` 路 · `json_list`: `20` 路（含 Crossref 期刊 API、WP REST、arXiv/PMC 等）· `web_list`: `17` 路（含国内农科院所/高校及 WUR 官网） |
| **按信源分级 (`tier`)** | `T1`（顶刊与权威机构/官方科研）：`61` 路 · `T1_5`（预印本、学术检索、专业媒体）：`23` 路 · `T2`（科学/行业媒体）：`18` 路 |
| **按全文展示许可 (`site_fulltext`)** | `true`（OA/预印本/摘要正文/官网新闻）：`70` 路 · `false`（Elsevier、Nature、Science、PNAS、Wiley 等受版权限制只保留摘要与原文链接）：`32` 路 |
| **覆盖特色领域** | 甘蔗全产业链（`12` 路专项源）、国内农科院所与高校（中科院遗传发育所/天津工生所、中国农科院及作科所/牧医所、水科院、热科院、华中农大、西北农林、云/桂甘蔗所、中国农网）、全球顶刊（Nature/Science/PNAS/Molecular Plant/Plant Cell/PBJ/TAG/CompAg 等）、智慧畜牧水产与替代蛋白、欧洲/国际粮农及气候机构 |

### 3.2 微信公众号（`mp_account` / RSS 桥）与外部推送就绪状态

1. **内建 `mp_account`**：引擎已通过 [`dajiala.ts`](../packages/backend/src/providers/dajiala.ts) 与 [`mp.ts`](../packages/backend/src/sources/mp.ts) 支持基于极致了（Dajiala）API 的微信公众号监控与头像拉取，当前线上 `.env` 中 `DAJIALA_KEY` 为注释未配置状态。配置 `DAJIALA_KEY` 并设好后台付费额度上限后，可通过后台录入 `{ "ghid": "gh_xxxxxxxx", "nickname": "公众号名称" }` 接入。
2. **免费自建 RSS 桥**：支持自建 `WeWe-RSS` / `RSSHub` 后在 `.env` 配置 `PRIVATE_FEED_HOSTS=<内网主机名>` 走普通 `rss` 入库（默认 `site_fulltext: false`）。
3. **外部推送接口**：支持配置 `INGEST_TOKEN` 后通过 `POST /api/ingest/items` 由外部采集脚本推送入库。

---

## 四、测试与线上验证结果汇总

所有核心测试均在最近一次测试对齐编辑（[`content-publication.test.ts`](../tests/content-publication.test.ts#L79)、[`english.test.ts`](../tests/english.test.ts#L246) 等 `20` 份领域夹具调整）之后执行实测：

| 验证项 | 运行环境与范围 | 实测结果 | 备注 |
| :--- | :--- | :--- | :--- |
| **`npm run typecheck`** | 本地 7 个 workspace 工程 | **PASS** | 0 编译错误 |
| **`npm run test:standalone`** | 本地移除干扰环境变量 `OPENSSL_CONF` | **`330/330` PASS** | 含 `migration-check` 与 `outbound-protocol` |
| **`npm run build -w @aihot/web`** | React Router + Vite client/SSR | **PASS** | 生产静态与 SSR 产物完整生成 |
| **PG 17 集成全量套件** | 隔离 `postgres:17-alpine` 容器，运行 `157` 份 `tests/*.test.ts` 与 `modules/*/tests/*.test.ts` | **`1,209/1,210` PASS，0 失败，1 跳过** | 唯一跳过项为 `english.test.ts` 无英文版分支；未在无 CLI 二进制的容器内跑 `architecture`、`backup`、`migration-check`、`outbound-protocol` |
| **`tests/architecture.test.ts`** | 本地 `git add` 后通过临时 SSH 隧道连 PG 17 隔离库 | **`37/37` PASS** | 覆盖全部导入边界、表列使用、环境变量模板、Web 字体与动效约束 |
| **`npm run test:web`** | 本地 Playwright（指定 `.data/pw-browsers` 与 `NO_PROXY=127.0.0.1,localhost`） | **`74/75` PASS，1 失败** | `navigation-performance.test.ts:317` `deep reading` 在 Windows `webkit-2311` 触发已知长列表 `goBack()` 渲染异常（Chromium 同用例与 `WebKit: pages stay within the screen` 均通过） |
| **`tests/backup.test.ts`** | 本地 Windows + PG 18 客户端 + 系统 `tar` 经隧道连 PG 17 测试库 | **`9/15` PASS，6 失败（部分受限 `NOT_PROVEN`）** | `pg_dump`/`pg_restore`/附件解压/过滤/libpq 转义全过；剩余 6 项依赖 Linux POSIX `chmod 0`、`#!/bin/sh`、`PATH` 冒号分隔与 `SIGSTOP`/`SIGKILL`，且离线镜像内无 `postgresql-client` 暂无法整套容器实跑 |
| **线上冒烟 `scripts/smoke.ts`** | 针对运行中 `:3002` 实例（清理全部测试容器后复验） | **`30/30` PASS** | 覆盖网页、API v1、RSS、MCP initialize、OpenAPI、Sitemap、OG 图与图标 |

**当前线上数据库实时快照（2026-12-15 00:00 CST）**：
- `sources`：`105` 路（`102` 启用、`3` 停用；`64` 路已入库站点图标）
- `articles`：`6,578` 篇（`3,676` 篇 `body_status='ok'`）
- `publications`：`6,573` 篇公开条目（`3,291` 篇全文模式、`674` 篇入选精选、`230` 篇外文正文译文）
- `stories` / `facts`：`2,438` 个事件 / `2,466` 个原子事实 / `2,809` 条事件综述记录
- `reports`：`15` 期（`13` 期日报最新 `2026-12-14`、`2` 期周报最新 `2026-W50`）
- `receipts`：`37,450` 条 `deepseek/deepseek-v4.1-flash` 模型调用回执；`job_runs` 累计调度 `44,223` 次；`embeddings` 表为 `0` 行（未配置向量服务时按框架设计使用文字重合度归组）

---

## 五、当前可选增强项清单（4 项，不阻断日常浏览、采集与备份）

1. **云端对象存储异地灾备（COS / S3）尚未开启**：宿主机已部署每日 `03:15 CST` 自动全库 `pg_dump` + 附件归档与 14 天轮转，但远端镜像采用 `OFFLINE_BUILD=true`（容器内不含 `pg_dump`）且 `.env` 未配置 `DB_BACKUP_STORE_*`，内置每日 `04:10` 对象存储自动上传暂未激活。
2. **向量嵌入召回与主动运维通知尚未开启**：`.env` 未配置 `EMBEDDING_*` 或 `DASHSCOPE_API_KEY`（`embeddings = 0`），事件归组依赖标题词重合度；同时 `FEISHU_CONTENT_PUSH_ENABLED`、`FEISHU_INTERNAL_ENABLED` 与 `DINGTALK_CONTENT_PUSH_ENABLED` 均处于关闭状态。
3. **公网域名 HTTPS、站长推送与站点归属占位信息待补充**：线上当前以局域网 HTTP（`:3002`、`TRUST_PROXY=false`）直连运行，未启用 Caddy `--profile https`、IndexNow / 百度主动推送及 `site/site.ts` 中的对外联系邮箱、ICP 备案与作者展示信息。
4. **扩展高阶信源与少数源间歇限流调优**：微信公众号（`DAJIALA_KEY` / `PRIVATE_FEED_HOSTS`）、X 账号（`SOCIALDATA_API_KEY`）与 Jina 渲染兜底（`JINA_API_KEY`）均未配钥启用；启用信源中少量外部站仍会按内置退避节奏自动重试。
