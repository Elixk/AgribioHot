<p align="center">
  <img src="site/brand/logo.svg" alt="AgriBioHot Logo" width="88" height="88">
</p>

<h1 align="center">AgriBioHot · スマート農業・バイオサイエンス情報ハブ</h1>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2d8a56?style=flat-square" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Node.js-24-2d8a56?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 24">
  <img src="https://img.shields.io/badge/PostgreSQL-17-2d8a56?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 17">
  <img src="https://img.shields.io/badge/Docker-Compose-2d8a56?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose">
  <img src="https://img.shields.io/badge/Curated%20Sources-102%20Active-176b75?style=flat-square" alt="102 Active Sources">
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a> · <b>日本語</b>
</p>

**AgriBioHot** は、**スマート農業工学**および**現代バイオサイエンス／合成生物学**向けに構築された自動ニュース・論文収集、二段階スコアリング、イベントクラスタリング、および日次／週次／月次ダイジェスト配信プラットフォームです。

## 主な特徴

- **3 トラック × 6 セクション × 24 サブ領域**（スマート農機・ロボット、農業 IoT・リモートセンシング・AI 意思決定、スマート畜産・水産、ゲノム編集・分子育種、合成生物学・AI4Bio・バイオものづくり、産業政策・カーボンクレジット）: [`industry/sections.ts`](industry/sections.ts)・[`modules/sections/`](modules/sections/module.ts)
- **専用バーティカル & 専門ランキング**: `/sugarcane`（サトウキビ全産業ボード）・`/journals`（ジャーナル／研究機関健全性ナビ）・`/resources`（オープンデータセット）、および `/hot` 農学・バイオ多軸ランキング
- **検証済み 105 情報源（102 稼働中 / 3 停止）**: [`industry/sources.json`](industry/sources.json)（著作権保護メディアは要約＋元リンクのみ表示）
- **API / Agent 対応**: `/feed.xml`、`/api/v1/*`、`/openapi-v1.json`、`/api/v1/agent`、`/llms.txt`、`/api/mcp`

## クイックスタート（Docker Compose · デフォルトポート `3002`）

```bash
git clone https://github.com/Elixk/AgribioHot.git agribiohot
cd agribiohot
node scripts/init-env.ts --llm-key <YOUR_LLM_API_KEY>
docker compose up -d --build
```

詳細なシステム構成と運用手順は、中国語版 [README.md](README.md)・[システム構築・設計記録](docs/DEVELOPMENT_RECORD.md)・[運用保守マニュアル](docs/ops/OPERATIONS_AND_MAINTENANCE_MANUAL.md)・[English README](README.en.md) をご参照ください。

## ライセンスと権利表記

コードは [MIT License](LICENSE) の下で提供されます。フォントや配信元に関する権利表記は [NOTICE](NOTICE) をご確認ください。
