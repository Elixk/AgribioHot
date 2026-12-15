# AgriBioHot 生产操作与维护手册

> 收敛基线日期：2026-12-15  
> 适用范围：`AgriBioHot` 生产运行与后续接手运维（Docker Compose 离线构建与日常运维）  
> 关联文档：[运维文档索引](README.md) · [系统架构与工程实施记录](../DEVELOPMENT_RECORD.md) · [部署指南](../deploy.md) · [信源配置规则](../sources.md)

---

## 一、系统拓扑与节点职责总览

`AgriBioHot` 运行时横跨 **2 台内网物理节点 + 1 组外部 OpenAI 兼容推理接口**（本地 Windows 开发机仅负责源码编辑、测试与打包同步，不承载任何线上业务服务）：

| 节点角色 | 宿主机配置 | 运行/存放内容 | 运行的模型或代理依赖 |
| :--- | :--- | :--- | :--- |
| **应用与数据库主节点 (`linux2`)** | Linux `x86_64` · 128 核 `Intel Xeon Gold 6454S` · `880 GiB` 内存 · ZFS 根/家目录 | Compose 项目 `agribiohot`（目录 `<DEPLOY_BASE_DIR>/agribiohot/`）：`db`、`setup`、`api`、`worker`、`web` 容器与持久化卷 `agribiohot_db`、`agribiohot_data` | **不运行本地 LLM**（GPU 不承担本站推理）；后端 Node 24 调度采集与规则编排，出网统一经环境变量正向代理 |
| **出网正向代理网关 (`mac2`)** | macOS `arm64` · Apple M3 Ultra（32 核 / `512 GiB` 统一内存） | HTTP 正向代理监听 `172.21` 类局域网网卡（端口 `<EGRESS_PROXY_PORT>`，实际监听 `:18888`）供无外网的 `linux2` 抓取海外与国内 `.cn` 信源 | 未为 `AgriBioHot` 部署独立的嵌入/重排或 LLM 服务 |
| **云端 OpenAI 兼容推理接口** | 外部 API 服务（`.env` 中 `LLM_BASE_URL` 配置） | 无持久化业务存储；仅接受 `worker` 异步队列单次请求 | 默认模型 `deepseek/deepseek-v4.1-flash`（`LLM_REASONING_TOKENS=4000`） |
| **本地 Windows 开发机** | 本地工作区 `sites/agribiohot/` | Git 仓库源码、`typecheck`/`test:standalone`/`test:web`、SSH 同步脚本 | 无线上服务 |

> **安全边界约定**：宿主机真实内网 IP、SSH 账密、`LLM_API_KEY`、`ADMIN_PASSWORD`、`SESSION_SECRET` 与 `IMG_PROXY_SIGN_SECRET` 仅存放在目标机 `.env`（权限 `600`）与运维私密凭据库中，严禁写入本手册或提交至 Git。

---

## 二、服务清单、端口映射与严禁触碰的共存禁区

### 2.1 `linux2` 容器、定时备份与存储清单（`<DEPLOY_BASE_DIR>/agribiohot/`）

*(另配宿主机每日 `03:15 CST` 定时热备脚本 `<DEPLOY_BASE_DIR>/backups/agribiohot-backup.sh` 负责 `pg_dump` 与附件归档；详见第六节。)*

| 容器名 / 资源 | 镜像 / 类型 | 端口与网络 | 职责与当前配置 |
| :--- | :--- | :--- | :--- |
| `agribiohot-web-1` | `agribiohot-app:latest` | `0.0.0.0:3002 -> 3000/tcp` | React Router SSR 网页入口（唯一对外 HTTP 端口），通过内部网络直连 `http://api:3001` |
| `agribiohot-api-1` | `agribiohot-app:latest` | 内部 `3001/tcp`（不直接对外暴露） | Fastify HTTP 服务：公开 `/api/v1/*`、`/api/site/*`、`/api/mcp`、RSS/OG/管理后台接口；读页面绝不调模型 |
| `agribiohot-worker-1` | `agribiohot-app:latest` | 无监听端口（`stop_grace_period: 515s`） | `pg-boss` 后台队列与 cron 调度器：采集、精选评分、写作、翻译、事件归组、出刊（`COLLECT_ENABLED=true`、`MODEL_CALLS_ENABLED=true`） |
| `agribiohot-db-1` | `postgres:17-alpine` | 内部 `5432/tcp`（卷 `agribiohot_db`，当前 ~`645 MB`） | PostgreSQL 17 主库（库名 `aihot`，`48` 张表），健康检查 `pg_isready -U aihot` |
| `agribiohot-setup-1` | `agribiohot-app:latest` | 一次性容器（正常 `Exited (0)`） | 每次启动先执行 `scripts/migrate.ts` 与 `scripts/seed.ts`，成功后才拉起 `api` 与 `worker` |
| 数据卷 `agribiohot_data` | Docker Named Volume | 挂载至 `setup/api/worker` 的 `/data` | 存图片 Proxy 缓存、上传文件、反馈截图与本地备份目录（当前约 `45.8 MB`） |
| `agribiohot-caddy-1`（可选） | `caddy:2-alpine` | 仅 `--profile https` 时启用 `80/443` | 自动 TLS 终止与反代，当前局域网部署未启用 |

### 2.2 环境变量与安全阀矩阵（`.env` 核心项）

| 变量名 | 线上当前状态 | 说明与影响 |
| :--- | :--- | :--- |
| `SITE_URL` / `TRUST_PROXY` | `http://<LINUX2_HOST>:3002` / `false` | 控制所有绝对链接、RSS、Sitemap、OG 与 MCP；若前置 Nginx/Caddy HTTPS 必须同步改 `SITE_URL=https://...` 并设 `TRUST_PROXY=true` |
| `COLLECT_ENABLED` / `MODEL_CALLS_ENABLED` | `true` / `true` | 安全阀：只有字符串严格为 `"true"` 才打开采集与模型调用；改后须重启/重建 `worker` 生效 |
| `LLM_BASE_URL` / `LLM_MODEL` / `LLM_REASONING_TOKENS` | `<LLM_BASE_URL>` / `deepseek/deepseek-v4.1-flash` / `4000` | 全部模型步骤默认共用的接口与思考额度配置；按步骤覆写需加 `PREFILTER_MODEL` 等并配对应密钥 |
| `EGRESS_PROXY_URL` / `HTTP_PROXY` / `HTTPS_PROXY` | `http://<MAC2_HOST>:<EGRESS_PROXY_PORT>` | 代理外网抓取、`NODE_OPTIONS=--use-env-proxy` 与 `EGRESS_DNS_UPSTREAMS`（国内 DoH）配合完成 DNS 解析与出网 |
| `EGRESS_PROXY_CN` / `NO_PROXY` | `true` / `api,db,web,localhost,127.0.0.1` | 允许多数 `.cn` 农科官网走同代理，同时保障容器间内部通信不绕代理 |
| `FEISHU_*` / `DINGTALK_*` / `INDEXNOW_*` / `BAIDU_*` | 全部 `false` | 推送与 SEO 提交阀门均关闭 |
| `DAJIALA_KEY` / `PRIVATE_FEED_HOSTS` / `EMBEDDING_*` / `DB_BACKUP_STORE_*` | 未启用（注释或未配置） | 对应微信公众号、内网 RSS 桥、向量语义检索与 COS/S3 自动备份尚未激活 |

### 2.3 宿主机环境与严禁触碰的共存禁区

1. **`linux2` 兄弟站点与 GPU 红线**：
   - **严禁触碰 `secpulse-*`**（`secpulse-web-1` `:3001`、`secpulse-api-1`、`secpulse-worker-1`、`secpulse-db-1`）：切勿对同目录外做全局 `docker compose down`、`docker system prune` 或跨项目停容器。
   - **严禁修改 `/etc/docker/daemon.json` 中的 `bip` 与 `default-address-pools`**（已划定专用地址池规避代理虚拟网卡网段冲突），Compose 中禁止写死固定子网。
   - **严禁清理运行中 GPU 显存进程**：`linux2` 的 RTX 4090 上存在其他科研任务，不属于 `AgriBioHot`。
2. **`mac2` 代理与共存服务红线**：
   - `mac2` 正向 HTTP 代理现由用户级 LaunchAgent `local.agribiohot.egress-proxy`（`KeepAlive: true`、`RunAtLoad: true`，运行 `~/.local/share/agribiohot-egress/proxy.py`）常驻守护并支持开机自动拉起。此外 `mac2` 还运行其他独立项目服务（`cn.edu.gxu.qwen38`、`local.cropcanon.*`、`local.paperpipe.*`、`dev.beszel.agent` 等）。**未经明确许可，严禁停止、卸载或修改用户原有代理进程、LaunchAgent 与系统网络配置**。

---

## 三、自动化定时任务节奏（北京时间 `Asia/Shanghai`）

所有后台计划任务由 `worker` 通过 `pg-boss` 统一注册并记录于数据库 `job_runs`（定义见 [`apps/worker/src/schedules.ts`](../../apps/worker/src/schedules.ts)）：

| Cron 表达式（CST） | 任务名 | 触发条件 / 作用 |
| :--- | :--- | :--- |
| `* * * * *` | `sources.schedule` | 当 `COLLECT_ENABLED=true` 时每分钟扫描到期信源；同轮 Crossref 与 arXiv 各自最多派发 1 条并在进程内串行间隔调度 |
| `*/5 * * * *` | `content.sweep` / `content.translate` / `hot.rank` | 未处理文章入队、精选外文全文翻译、事件 48h 讨论热度榜重算 |
| `2-59/5 * * * *` | `content.english` | 当 `ENGLISH !== null` 时同步翻译英文站 `/en` 文案与精选列表 |
| `*/10 * * * *` | `ops.recover` / `ops.alerts` / `feedback.forward` | 释放超时滞留的未知状态付费回执、检查系统异常告警、转发待处理用户反馈 |
| `*/15 * * * *` | `sources.mp-reconcile` | 仅当 `COLLECT_ENABLED=true` 且配置 `DAJIALA_KEY` 时按信源间隔调度微信公众号抓取 |
| `2 * * * *` / `12 * * * *` | `hot.snapshot` / `stories.links` | 小时级热度快照与多篇支撑的关联事件建立/复核 |
| `0,30 * * * *` | `reports.compose` | 检查已到 `EDITION_TIMES` 却尚未生成的日报（`08:00`）、周一（`10:00`）、月报（每月 1 日 `10:30`） |
| `30 3 * * *` | `ops.retention` | 按隐私条款执行超期访问日志/匿名状态清理 |
| `10 4 * * *` | `ops.backup` | 仅当 `DB_BACKUP_STORE_*` 四项全配置时上传全量 `.dump` 与附件归档包 |
| `20 4 * * *` / `40 4 * * *` | `sources.adapt-intervals` / `sources.icons` | 根据近 7 天产出动态调整抓取频率（15–180 分钟）；刷新站点 Favicon 并用 `sharp` 过滤纯白无效图标 |
| `0 9 * * *` / `0 9 * * 1` | `ops.digest` / `reports.source-health` | 每日告警汇总；每周一生成信源健康周报（配置飞书内部群后发送） |

---

## 四、日常使用与管理员操作指南

### 4.1 读者与 Agent 接入入口

- **网页阅读**：`/`（每日精选与 6 大主区块直达条）、`/sections`（6 大区块 × 24 细分方向）、`/sugarcane`（甘蔗全产业链专版）、`/journals`（期刊与机构源导航）、`/resources`（开放数据集）、`/all`（全部智农动态）、`/hot`（4 农科专榜 + 事件热榜）、`/topics`（50 主题目录）、`/daily` · `/weekly` · `/monthly`（刊期归档）；全部公共路由均提供 `/en/*` 英文镜像。
- **机器可读出口**：访问 `/agent` 一键复制 **MCP 端点**（`/api/mcp`）、**Agent Markdown**（`/api/v1/agent`）、**OpenAPI**（`/openapi-v1.json`）、**RSS 全家桶**（`/feed.xml`、`/feed/full.xml`、`/feed/all.xml`、`/feed/category/<key>.xml`）。

### 4.2 管理员后台 (`/admin`) 常用操作

使用 `.env` 中的 `ADMIN_PASSWORD` 登录 `<SITE_URL>/admin`：
1. **信源运维（`/admin/sources` & `/admin/sources/new`）**：查看每路信源最近抓取状态、`fail_count` 与报错摘要；支持手动试抓（`mp_account` 与 `external` 除外）、暂停问题源、调整 `site_fulltext` 许可（注意仅对明确允许全文转载的来源开启）。
2. **内容诊断与人工纠偏**：在对应文章打开内容诊断，可覆写分类/标签/精选状态、重评估分数、脱离或合并错误归组事件（人工覆写受 `origin='manual'` 保护，不会被后台模型覆盖）。
3. **付费服务与模型路由（`/admin/models` & `/admin/settings`）**：按步骤查看 `receipts` 调用次数与成功/失败分布，调校每分钟/每小时/每天付费调用熔断上限（设为 `0` 即立刻熔断停用对应付费渠道）。
4. **精选质量评估（SelectBench）**：修改 `industry/prompts/selection-score.md` 或 `industry/selection.ts` 后，可利用后台 `SelectBench` 或本地 `node --env-file=.env scripts/eval-selection.ts` 对标注样本做改动前后盲评对比。

---

## 五、标准运维 SOP

### 5.1 一键健康巡检 SOP

```bash
# 1. 在 linux2 部署目录检查容器与心跳
cd <DEPLOY_BASE_DIR>/agribiohot
docker compose ps
docker compose exec -T db pg_isready -U aihot -d aihot

# 2. 检查健康接口与日志尾部（确认无持续 crash / uncaughtException）
docker compose exec -T api node -e 'fetch("http://127.0.0.1:3001/api/health").then(r=>r.text()).then(console.log)'
docker compose logs --since 15m --tail 60 api worker web

# 3. 检查启用源失败分布（fail_count >= 5 会在后台标红）
docker compose exec -T db psql -U aihot -d aihot -c "
SELECT id, kind, fail_count, left(COALESCE(last_error,''), 80) AS err
FROM sources WHERE enabled AND fail_count > 0
ORDER BY fail_count DESC, id LIMIT 20;"

# 4. 在本地或有连通环境运行 30 项端到端烟雾测试
cd sites/agribiohot
node scripts/smoke.ts --base http://<LINUX2_HOST>:3002
```

### 5.2 安全停止、重启与环境变量变更 SOP

1. **常规重启 `worker`（必须保留优雅排空窗口）**：
   `docker-compose.yml` 已配置 `stop_grace_period: 515s`（覆盖队列 470s 排空在途 LLM 调用与连接释放）。直接使用：
   ```bash
   docker compose restart api web worker
   ```
   **严禁对 `worker` 执行 `docker kill` 或带超时强杀**，否则在途 `receipts` 将处于 `received` 未知态，需等待 `ops.recover` 自动释放或重跑。
2. **严禁执行带删卷参数的停止命令**：
   **严禁执行 `docker compose down -v`**，该命令会永久销毁 `agribiohot_db` 与 `agribiohot_data` 数据卷。
3. **修改 `.env` 后使其生效**：
   Docker Compose 容器仅在**创建时**加载 `env_file`。修改 `ADMIN_PASSWORD`、`SESSION_SECRET`、`DAJIALA_KEY`、`LLM_*` 或代理/安全阀开关后，必须使用 `up -d` 重建对应容器（仅 `restart` 不会重读 `.env`）：
   ```bash
   docker compose up -d --force-recreate api worker web
   ```
   修改 `ADMIN_PASSWORD` 或 `SESSION_SECRET` 后，旧管理员 Cookie 会话会在首次校验时自动撤销失效。

### 5.3 离线同步代码与版本升级 SOP

当 `linux2` 处于无外网离线编译环境时，从本地工作区同步至远端并保留 `.npm-cache/` 离线缓存与 `.env`、`.data/`：

```bash
# 本地打包（严格排除 node_modules、.env、.data、web 构建产物，不覆盖远端运行态）
cd sites/agribiohot
tar --exclude=node_modules --exclude=.data --exclude=.env --exclude=apps/web/build --exclude=.react-router -cf - . \
  | ssh <LINUX2_HOST> "tar -xf - -C <DEPLOY_BASE_DIR>/agribiohot"
```

在远端 `linux2` 严格按顺序停服 → 迁移 → 启动：

```bash
cd <DEPLOY_BASE_DIR>/agribiohot
# 1. 离线构建镜像（如宿主机可直接联网且需包含 pg_dump，去掉 OFFLINE_BUILD=true）
docker compose build --build-arg OFFLINE_BUILD=true

# 2. 先停业务容器再执行迁移（避免旧代码读写新表/删列冲突）
docker compose stop api worker web
docker compose run --rm setup

# 3. 拉起全部服务并执行 smoke 验证
docker compose up -d
```

> **关键注意事项（`seed.ts` 幂等特性）**：`scripts/seed.ts` 插入信源采用 `ON CONFLICT (id) DO NOTHING`。**仅当新增 `id` 时会自动写入数据库**；若修改了既有信源的 `enabled`、`config`、`tags` 或 `site_fulltext`，更新代码后还必须针对 PostgreSQL `sources` 表执行对应的 `UPDATE sources SET ... WHERE id = '...'`（或先核对再手动生效）。

### 5.4 新增信源与接入微信公众号 SOP

1. **通用 RSS / JSON / HTML 网页信源上线前干跑检验**：
   - 先在远端 `agribiohot-worker-1` 容器内调用 `fetchRss` / `fetchJsonList` / `fetchWebList` + `fetchDetail` 验证确实返回 ≥1 条带**可信发布日期**与合法标题/URL 的候选条目。
   - 若为付费墙学术期刊（Elsevier、Nature、Science、PNAS、Wiley 等），**严格保持 `"site_fulltext": false`** 与 `"syndicate_fulltext": false`。
   - 批量新导入多个 Crossref / 慢速站点时，建议分批设置 `sources.next_fetch_at` 错峰 20–30 秒起抓，并先设置较小 `_aihot.initialBackfillLimit`（如 `8`–`12`）避免瞬时并发打满下游队列与模型配额。
2. **启用微信公众号 `mp_account`（Dajiala API）**：
   - 获取极致了（Dajiala）API Key，写入远端 `.env` 的 `DAJIALA_KEY=`（同步核查 `DAJIALA_BASE_URL` 默认为 `https://www.dajiala.com`）；
   - 执行 `docker compose up -d --force-recreate api worker` 令容器读取密钥；
   - 登录 `/admin/settings` 设置 `dajiala` 付费请求熔断上限；
   - 在 `/admin/sources/new` 选择 `mp_account`，`config` 严格填 `{ "ghid": "gh_xxxxxxxx", "nickname": "公众号名称" }`（不可用 `biz`/`name`），`site_fulltext` 保持 `false`。
3. **免 API 费用的自建 RSS 桥路径（`WeWe-RSS` / `RSSHub`）**：
   - 将自建服务挂在可访问内网地址，在 `.env` 配置 `PRIVATE_FEED_HOSTS=<服务主机名>` 并重建 `api` 与 `worker`；
   - 通过普通 `kind: "rss"` 添加其订阅 URL（仅放行订阅/列表请求，正文与图片仍遵守内网 SSRF 隔离规则；`site_fulltext` 保持 `false`）。

---

## 六、数据备份与灾难恢复框架

### 6.1 当前环境灾备状态识别

- **宿主机定时冷备已激活**：`linux2` 已在 `crontab` 配置每日 `03:15 CST` 执行 `<DEPLOY_BASE_DIR>/backups/agribiohot-backup.sh`（输出至 `<DEPLOY_BASE_DIR>/backups/agribiohot/`，含原子化 `pg_dump` 自定义格式全库备份、`uploads`/`feedback-screenshots` 归档及 `.sha256` 校验文件），保留近 `14` 天（至少保留最新 `3` 份）并已通过真实 `pg_restore --exit-on-error` 还原演练验证表行一致。
- **对象存储自动上传按需启用**：因当前镜像采用 `OFFLINE_BUILD=true` 构建，`api` / `worker` 容器与宿主机均不含独立 `pg_dump` 客户端，且 `.env` 尚未填报 `DB_BACKUP_STORE_*`，故内置每日 `04:10` 对象存储自动备份处于未开启状态。

### 6.2 手动热备与标准恢复流程

1. **手动触发或独立导出 PostgreSQL 自定义格式备份**：
   ```bash
   # 方式 A：直接复用宿主机已配置好的幂等定时脚本（带 flock 锁、SHA-256 校验与 14 天轮转）
   /bin/bash <DEPLOY_BASE_DIR>/backups/agribiohot-backup.sh

   # 方式 B：在部署目录内手动导出一次性备份
   cd <DEPLOY_BASE_DIR>/agribiohot
   mkdir -p backups
   TS=$(date +%F-%H%M)
   docker compose exec -T db pg_dump -U aihot --format=custom --compress=6 --no-owner aihot > "backups/agribiohot-${TS}.dump"
   # 若需同步留存上传文件与反馈截图（不含图片缓存），打包命名卷内 uploads/ 与 feedback-screenshots/
   docker compose exec -T worker sh -c \
     'tar -czf - -C /data $(for d in uploads feedback-screenshots; do [ -d "/data/$d" ] && echo "$d"; done)' > "backups/agribiohot-files-${TS}.tar.gz"
   ```
   *(若某次备份无附件目录则仅生成 `.dump`；严禁连带打包 `/data/img-cache` 等缓存目录以免膨胀。)*
2. **若启用内置 COS / S3 自动备份**：
   须同时满足两项条件：（a）制作包含 `postgresql-client`（可离线挂载 `.deb` 或有网环境去掉 `OFFLINE_BUILD=true` 重建镜像）的运行镜像；（b）在 `.env` 补齐 `DB_BACKUP_STORE_SECRET_ID`、`DB_BACKUP_STORE_SECRET_KEY`、`DB_BACKUP_STORE_BUCKET`、`DB_BACKUP_STORE_REGION`（及按需 `DB_BACKUP_STORE_DOMAIN`），并重建 `worker`。
3. **灾难恢复标准步骤（先验证于隔离库再切生产）**：
   ```bash
   # 1. 停止 api、worker 与 web，保留 db 运行
   docker compose stop api worker web
   # 2. 还原至干净空库并验证零报错退出（使用 --exit-on-error）
   docker compose exec -T db psql -U aihot -d postgres -c "DROP DATABASE IF EXISTS aihot_restore_check WITH (FORCE);"
   docker compose exec -T db psql -U aihot -d postgres -c "CREATE DATABASE aihot_restore_check;"
   docker compose exec -T db pg_restore --exit-on-error --no-owner -U aihot -d aihot_restore_check < <BACKUP_DIR>/agribiohot-<TS>.dump
   # 3. 确认行记录与关键表无误后再按维护窗口切回目标库，并同步解包附件 tar.gz 至 /data（确保权限归属 node:node）
   ```

---

## 七、高频故障排查速查表

| 现象 | 常见根因 | 排查与处置办法 |
| :--- | :--- | :--- |
| **外文或 `.cn` 信源批量报错 `timeout` / `Blocked proxy address`** | `mac2` 代理端不可达、`EGRESS_PROXY_URL` 变更或 DoH 上游无法解析 | 只读测试宿主机与容器网络：`docker compose exec -T worker node -e ...` 或只读检查 `mac2` 端口连通性（**禁止重启/改写用户代理进程**）；若 DoH 握手超时核对 `EGRESS_DNS_UPSTREAMS` |
| **个别信源持续报 `HTTP 403` / `HTTP 406`（`fail_count` 升高）** | 目标站开启 Cloudflare / 严格 WAF 拦截非浏览器请求 | 经容器 `guardedFetch` 实测确认长期不可用后，在后台「信源」暂停或置 `sources.enabled=false` 保留历史文章，换入替代官方/Crossref/OpenAlex RSS 入口 |
| **Crossref 或 arXiv 批量报 `HTTP 429` / `timeout`** | 短时间内同进程或人工预览与自动队列并发冲击上游 | `listingService()` 已对自动调度加进程内串行限流与 `Retry-After` 退避；人工触发试抓避开整点批任务，适当加大 `interval_minutes`（90–180 分） |
| **新入库条目只显示摘要或缺少「本文目录」** | 源配置 `site_fulltext=false`（受版权策略限制），或 `web_list` 原站结构变化导致正文解析未命中 | 先核查 `sources.site_fulltext` 许可与版权合规性；已获许可但抽取空正文时，检查 HTML 结构并校准 `detail.summarySelector` / `allowUrlPrefixes` |
| **后台出现异常 `received` 卡滞或模型调用停滞** | `worker` 曾被非正常强杀，或 `MODEL_CALLS_ENABLED` 关闭 / 触发日预算熔断 | 检查 `.env` 中 `MODEL_CALLS_ENABLED=true`，登录 `/admin/settings` 查看每日付费限额，核对 `docker compose logs worker` 与 `receipts` 近一小时状态；等待 `ops.recover`（每 10 分钟）自动释放未知态回执 |
| **修改 `sources.json` 后线上未生效** | `scripts/seed.ts` 仅插入新增 `id`，不覆写已有源行 | 除同步文件运行 `setup` 外，需对 PG `sources` 表对应 `id` 执行显式 `UPDATE` 并触发一次重新收集 |
| **修改 `.env`（密码/代理/开关）未生效** | 仅运行了 `docker compose restart`，未重建容器加载新环境变量 | 执行 `docker compose up -d --force-recreate api worker web` |
| **离线 `docker compose build` 报 npm 网络错误** | 未传 `OFFLINE_BUILD=true` 或 `.npm-cache/` 缺失增量依赖 | 使用 `--build-arg OFFLINE_BUILD=true`；如 `package-lock.json` 有新增包，须先在联网环境同步补齐 `.npm-cache/` 后再传至远端 |
| **本地 Windows 运行 `npm run test:web` 卡在加载页或报错 `400`** | 本机代理环境变量劫持了 `127.0.0.1` 回环测试流量，或未指定本地浏览器路径 | 测试命令中设置 `PLAYWRIGHT_BROWSERS_PATH=<repo>/sites/agribiohot/.data/pw-browsers`、`NO_PROXY=127.0.0.1,localhost` 并临时清除子进程 `HTTP_PROXY`/`HTTPS_PROXY` |
