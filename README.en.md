<p align="center">
  <img src="site/brand/logo.svg" alt="AgriBioHot Logo" width="88" height="88">
</p>

<h1 align="center">AgriBioHot · Smart Agri &amp; BioScience Frontier Pulse</h1>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2d8a56?style=flat-square" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Node.js-24-2d8a56?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 24">
  <img src="https://img.shields.io/badge/PostgreSQL-17-2d8a56?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 17">
  <img src="https://img.shields.io/badge/Docker-Compose-2d8a56?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose">
  <img src="https://img.shields.io/badge/Curated%20Sources-102%20Active-176b75?style=flat-square" alt="102 Active Sources">
</p>

<p align="center">
  <b>Automated intelligence aggregator, dual-pass selector, and bilingual digest publisher for Smart Agriculture &amp; Modern BioScience.</b><br>
  Tracks peer-reviewed journals, preprints, research institutes, and agri-tech feeds with event clustering, heat rankings, RSS, OpenAPI v1, and MCP.
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <b>English</b> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#domain-features">Features</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="docs/DEVELOPMENT_RECORD.md">Engineering Record</a> ·
  <a href="docs/ops/OPERATIONS_AND_MAINTENANCE_MANUAL.md">Operations Manual</a>
</p>

---

## Overview

**AgriBioHot** is an automated intelligence aggregation, dual-pass evaluation, and bilingual digest platform built for **Smart Agriculture Engineering** and **Modern BioScience / Synthetic Biology**.

Incoming items flow through deduplication, pre-filtering, independent dual-pass scoring, entity disambiguation, bilingual summarization, and event clustering, producing automated daily (`08:00` GMT+8), weekly (Monday `10:00` GMT+8), and monthly (1st `10:30` GMT+8) briefings alongside anonymous read-only interfaces for human readers and AI agents.

---

## Domain Features

- **3 Tracks × 6 Major Sections × 24 Sub-Directions**: Covers Smart Machinery & Agri-Robotics (`A1`), Agri-IoT, Remote Sensing & AI DSS (`A2`), Smart Livestock, Aquaculture & Animal Science (`A3`), Modern Breeding, Gene Editing & Plant Science (`A4`), Synthetic Biology, AI4Bio & Biomanufacturing (`A5`), and Agri-Bio Policy, Carbon & Market (`A6`) via [`industry/sections.ts`](industry/sections.ts) and [`modules/sections/`](modules/sections/module.ts).
- **3 Vertical Boards & Multi-Board Heat Rankings**: Dedicated `/sugarcane` (12 core sugarcane sources + full-corpus keyword filter), `/journals` (source health & 30-day output directory), and `/resources` pages, plus `/hot` switching across `overview` (72h), `research` (168h), `industry` (168h), `sugarcane` (336h), and 48h multi-source event heat.
- **Curated 105-Source Registry (`102` active / `3` archived)**: spans top journals (Nature/Science/PNAS/Molecular Plant/Plant Cell/PBJ/TAG/CompAg/Frontiers), preprints (bioRxiv/arXiv), Chinese & global agri research institutes (CAAS, CAS, HZAU, NWAFU, WUR, JIC, FAO), and industry feeds with strict `site_fulltext` licensing controls (`70` full-text / `32` summary-only). Supports WeChat Official Accounts (`mp_account` / self-hosted RSS bridge via `PRIVATE_FEED_HOSTS`) and push ingestion (`POST /api/ingest/items`).
- **Collection & Offline Deployment Hardening**: Controlled `.cn` egress proxy switch (`EGRESS_PROXY_CN`), serialized Crossref/arXiv throttling with `Retry-After` backoff, ScienceDirect `"Available online"` date parsing, Crossref JATS section extraction, `sharp` blank-favicon filtering, fail-closed safety valves, and `OFFLINE_BUILD=true` Docker support.

---

## Quick Start

### Docker Compose (Recommended, default port `3002`)

Requires Docker with Compose, Node.js `>= 24.22.1` (for `init-env.ts`), and an OpenAI-compatible LLM API key:

```bash
git clone https://github.com/Elixk/AgribioHot.git agribiohot
cd agribiohot

node scripts/init-env.ts --llm-key <YOUR_LLM_API_KEY>
# Update SITE_URL (e.g. http://localhost:3002) and model settings in .env,
# and set COLLECT_ENABLED=true / MODEL_CALLS_ENABLED=true when ready to ingest.

docker compose up -d --build
```

Open `http://localhost:3002` (admin console at `/admin`, RSS/OpenAPI/MCP guide at `/agent`). For air-gapped offline builds (`--build-arg OFFLINE_BUILD=true`), backup/restore SOPs, and coexistence rules, see the [Operations & Maintenance Manual](docs/ops/OPERATIONS_AND_MAINTENANCE_MANUAL.md).

### Verification

```bash
npm run typecheck
npm run test:standalone
npm run build -w @aihot/web && npm run test:web
DATABASE_URL=postgres://127.0.0.1:5432/agribiohot_test npm test
node scripts/smoke.ts --base http://localhost:3002
```

---

## Documentation

Most engineering and operational docs are written in Simplified Chinese:

- [Engineering & Architecture Record (`docs/DEVELOPMENT_RECORD.md`)](docs/DEVELOPMENT_RECORD.md) — system modules, curated 105-source registry, verified test matrix, and open items.
- [Operations & Maintenance Manual (`docs/ops/OPERATIONS_AND_MAINTENANCE_MANUAL.md`)](docs/ops/OPERATIONS_AND_MAINTENANCE_MANUAL.md) & [Ops Index](docs/ops/README.md) — node topology, service inventory, coexistence guardrails, SOPs, and troubleshooting.
- [Architecture](docs/architecture.md) · [Deployment](docs/deploy.md) · [Sources](docs/sources.md) · [Customization](docs/customize.md) · [Selection & Calibration](docs/selection.md)

Stack: Node.js 24 · TypeScript · React Router (SSR) · Fastify · PostgreSQL 17 · pg-boss · Tailwind CSS · Docker Compose.

---

## License & Third-Party Notices

Licensed under the [MIT License](LICENSE); third-party font and feed ownership notices are recorded in [NOTICE](NOTICE). Feed publishers retain copyright over linked source materials; by default the platform displays structured summaries and source links unless full text is explicitly permitted.
