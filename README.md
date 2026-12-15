<p align="center">
  <img src="site/brand/logo.svg" alt="AgriBioHot Logo" width="88" height="88">
</p>

<h1 align="center">AgriBioHot · 智农生科热点</h1>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2d8a56?style=flat-square" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Node.js-24-2d8a56?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 24">
  <img src="https://img.shields.io/badge/PostgreSQL-17-2d8a56?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 17">
  <img src="https://img.shields.io/badge/Docker-Compose-2d8a56?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose">
  <img src="https://img.shields.io/badge/Curated%20Sources-102%20Active-176b75?style=flat-square" alt="102 Active Sources">
</p>

<p align="center">
  <b>面向智慧农业工程与现代生物科学 / 合成生物学的自动化前沿情报聚合与研判平台</b><br>
  自动抓取顶刊论文、预印本、农科院所公告与产业动态 · 双轮精选评分 · 多源事件聚簇 · 中英双语日报/周报/月报 · RSS / OpenAPI / MCP
</p>

<p align="center">
  <b>简体中文</b> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="#项目定位">项目定位</a> ·
  <a href="#核心能力与领域定制">核心能力</a> ·
  <a href="#快速启动">快速启动</a> ·
  <a href="#目录结构与文档">文档索引</a> ·
  <a href="docs/DEVELOPMENT_RECORD.md">系统架构记录</a> ·
  <a href="docs/ops/OPERATIONS_AND_MAINTENANCE_MANUAL.md">运维手册</a>
</p>

---

## 项目定位

**AgriBioHot（智农生科热点）** 面向**智慧农业工程**与**现代生物科学 / 合成生物学**双轨打造，围绕**智慧农业装备与 AI 决策**、**现代生物育种与合成生物学**两条主线，持续追踪全球权威学术期刊、预印本仓库、国内外科研院所与行业媒体信源。

每一条入库资讯都会依次经过**去重判重 → 预筛过滤 → 同一评分标准独立两次打分 → 结构化分类与实体消歧 → 中英双语摘要撰写 → 多源事件聚簇与热度计算**；页面阅读全程匿名、零模型触发，同时为 AI Agent 提供规范化的 RSS、OpenAPI v1、Markdown 与 MCP 工具（`agribiohot_*`）。

---

## 核心能力与领域定制

| 维度 | 当前实现 | 代码/配置落点 |
| :--- | :--- | :--- |
| **3 大赛道 × 6 大主区块 × 24 细分方向** | 覆盖 `A1` 智慧农机与农业机器人、`A2` 农业物联网遥感与 AI 决策、`A3` 智慧畜牧水产与动物科学、`A4` 现代育种基因编辑与植物科学、`A5` 合成生物学 AI4Bio 与生物制造、`A6` 产业商业碳汇生态与政策监管，支持首页顶部跳转条及 `/sections`、`/en/sections` 独立浏览 | [`industry/sections.ts`](industry/sections.ts)<br>[`modules/sections/`](modules/sections/module.ts) |
| **三大纵深专版** | `/sugarcane` 甘蔗全产业链专版（聚焦 12 路甘蔗核心来源与全站词筛）、`/journals` 农科期刊与机构源导航（按顶刊/科研院所/媒体/预印本展示近 30 日入库与健康度）、`/resources` 开放数据集与工具资源 | [`modules/sections/agri-vertical.ts`](modules/sections/agri-vertical.ts) |
| **智慧农业专项热点榜** | `/hot` 支持 `overview`（72h）/ `research`（168h）/ `industry`（168h）/ `sugarcane`（336h）四大农科榜单与原生 48h `discussion` 多源事件热榜切换 | [`packages/backend/src/publication/hot.ts`](packages/backend/src/publication/hot.ts)<br>[`apps/web/app/routes/hot.tsx`](apps/web/app/routes/hot.tsx) |
| **分类、主题与防张冠李戴** | 8 大一级分类、50 个实体与技术主题（19 家龙头企事业单位 + 24 技术方向 + 7 体裁），配置 `ENTITIES` 别名/域名消歧词典与 9 套智慧农业领域提示词；双轮门槛 `T1=48` / `T1_5=50` / `T2=58` | [`industry/taxonomy.ts`](industry/taxonomy.ts)<br>[`industry/topics.json`](industry/topics.json)<br>[`industry/prompts/`](industry/prompts/selection-score.md) |
| **105 路信源底盘（102 路启用）** | 含 `61` 路 `T1`、`23` 路 `T1_5`、`18` 路 `T2`（RSS `65` / JSON `20` / 网页列表 `17`；`70` 路授权全文、`32` 路付费墙保留摘要+原文链接）；另有 3 路长期封禁外文源已停用并保留历史文章；支持 `mp_account` 公众号、内网 RSS 桥与 `/api/ingest/items` | [`industry/sources.json`](industry/sources.json)<br>[`docs/sources.md`](docs/sources.md) |
| **采集与离线部署加固** | 新增 `EGRESS_PROXY_CN` 受控 `.cn` 代理开关、Crossref/arXiv 进程内串行限流与 `Retry-After` 退避、ScienceDirect 在线日期识别、Crossref JATS 结构化目录提取、`sharp` 纯白失效图标剔除、安全阀默认关闭与 `OFFLINE_BUILD=true` 离线镜像构建 | [`packages/backend/src/sources/`](packages/backend/src/sources/collect.ts)<br>[`Dockerfile`](Dockerfile) |
| **自动化出版与 Agent 接口** | 北京时间 `08:00` 日报、`10:00` 周报、`10:30` 月报自动编排；完整双语 `/en` 版本；提供 `/feed.xml` 全系列 RSS、`/api/v1/*`、`/openapi-v1.json`、`/api/v1/agent`、`/llms.txt` 与 `/api/mcp` | [`site/site.ts`](site/site.ts)<br>[`apps/worker/src/schedules.ts`](apps/worker/src/schedules.ts) |

---

## 快速启动

### 方式一：Docker Compose 部署（推荐，默认端口 `3002`）

需要安装 [Docker](https://docs.docker.com/get-started/get-docker/) 与 Compose、Node.js ≥ 24.22.1（用于运行配置生成脚本），以及一个 OpenAI 兼容的模型 API Key：

```bash
git clone https://github.com/Elixk/AgribioHot.git agribiohot
cd agribiohot

# 1. 生成 .env（自动生成随机管理员密码与会话/图片代理密钥）
node scripts/init-env.ts --llm-key <你的模型 API Key>
# 修改 .env 中的 SITE_URL（如 http://你的服务器地址:3002）、模型配置，以及按需设置：
# COLLECT_ENABLED=true / MODEL_CALLS_ENABLED=true

# 2. 构建并启动（包含 db / setup / api / worker / web 五个容器）
docker compose up -d --build
```

启动后访问 `http://localhost:3002`，后台管理入口在 `/admin`（密码见 `.env` 的 `ADMIN_PASSWORD`）。  
离线或中国大陆环境构建参数（如 `--build-arg NPM_REGISTRY=https://registry.npmmirror.com` 或 `--build-arg OFFLINE_BUILD=true`）、域名 HTTPS 配置与升级回滚步骤，详见 [生产操作与维护手册](docs/ops/OPERATIONS_AND_MAINTENANCE_MANUAL.md) 与 [部署文档](docs/deploy.md)。

### 方式二：本地源码开发与运行

要求 Node.js `>= 24.22.1` 与 PostgreSQL `16` / `17`：

```bash
npm ci
node scripts/init-env.ts --llm-key <你的模型 API Key>
createdb agribiohot
# 在 .env 设置 DATABASE_URL=postgres://<用户>@127.0.0.1:5432/agribiohot 及 API_BASE_URL=http://127.0.0.1:3001

node --env-file=.env scripts/migrate.ts
node --env-file=.env scripts/seed.ts
npm run build -w @aihot/web

# 三个进程分别运行（或使用 npm run dev:api / dev:worker / dev:web 热更新调试）
NODE_ENV=production node --env-file=.env apps/api/src/main.ts
NODE_ENV=production node --env-file=.env apps/worker/src/main.ts
cd apps/web && NODE_ENV=production node --env-file=../../.env server.ts
```

---

## 测试与检查

```bash
npm run typecheck
npm run test:standalone
npm run build -w @aihot/web && npm run test:web

# 需要连接以 _test 或 _ci 结尾的 PostgreSQL 17 测试库（如 127.0.0.1:5432/agribiohot_test）
DATABASE_URL=postgres://127.0.0.1:5432/agribiohot_test npm test

# 站点启动后运行 30 项全链路烟雾检查
node scripts/smoke.ts --base http://localhost:3002
```

---

## 目录结构与文档

```text
AgribioHot/
├── apps/
│   ├── api/                 # Fastify 公开 API / RSS / MCP / 后台接口 (:3001)
│   ├── web/                 # React Router SSR 双语前端 (:3000 -> 宿主机默认 :3002)
│   └── worker/              # pg-boss 队列与北京时间定时调度器
├── packages/
│   ├── contracts/           # 前后端共享类型、分类、HTTP 缓存与时间契约
│   └── backend/             # 采集、滤波、评分、写作、归组、出版、运营与备份核心逻辑
├── modules/sections/        # 6 大区块 × 24 细分方向与甘蔗/期刊/资源垂直专版模块
├── industry/                # 分类标签、50 主题、105 路信源、精选门槛与 9 套领域提示词
├── site/                    # 站名文案、品牌 Logo、条款页、模块注册与模型预设
├── database/                # PostgreSQL 迁移文件（0055+ 严格遵循在线迁移约束）
├── scripts/                 # init-env、migrate、seed、smoke、mcp-check、评测脚本
└── docs/                    # 系统架构记录、运维手册及全套定制与部署文档
```

| 文档 | 内容说明 |
| :--- | :--- |
| [系统架构与工程实施记录](docs/DEVELOPMENT_RECORD.md) | 领域知识体系、`105` 路信源底盘、核心工程实现、验证基线与当前非阻断收尾清单 |
| [生产操作与维护手册](docs/ops/OPERATIONS_AND_MAINTENANCE_MANUAL.md) | 生产节点拓扑、容器与环境变量矩阵、共存红线、定时任务节律、巡检/升级/加源 SOP、灾备恢复与故障排查（[运维索引](docs/ops/README.md)） |
| [系统架构约定](docs/architecture.md) | 三进程职责、模块插口规范、数据库迁移守则、公开出口与测试约定 |
| [部署说明](docs/deploy.md) | Docker、域名 HTTPS（Caddy）、S3 备份参数、成本控制与非 Docker 部署说明 |
| [信源接入指南](docs/sources.md) | 六类信源格式、`mp_account` 公众号配置、分级与全文规则、`publishedAfter` 与外部推送 |
| [领域定制指南](docs/customize.md) | `site/` 与 `industry/` 全配置修改步骤 |
| [精选与校准](docs/selection.md) | 双轮评分机制与使用 `scripts/eval-selection.ts` 校准门槛 |
| [事件归组评测](docs/grouping.md) & [综述评测](docs/story-digest-evaluation.md) | 多源归组判断评测与事件综述提示词对比 |

技术栈：Node.js 24 · TypeScript · React Router（SSR）· Fastify · PostgreSQL 17 · pg-boss · Tailwind CSS · Docker Compose。

---

## 开源许可与声明

- 本项目代码遵循 [MIT 许可证](LICENSE)；字库与示范信源版权说明详见 [NOTICE](NOTICE)。
- 本项目使用 **AgriBioHot（智农生科热点）** 作为独立品牌名称与标志；受版权限制的信源默认仅展示结构化摘要与原文链接。
