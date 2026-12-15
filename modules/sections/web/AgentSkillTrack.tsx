import { SITE } from "@aihot/site";
import { CodeBlock } from "@aihot/web/features/agent/CodeBlock";
import { Ask, Block, PanelHead, Step, Steps, Tips } from "@aihot/web/features/agent/parts";
import type { AgentPanelProps } from "@aihot/web/modules";
import { useT } from "@aihot/web/lib/i18n";

export function AgentSkillPanel({ base }: AgentPanelProps) {
  const t = useT();
  const skillMarkdown = t(
    `---
name: agribiohot-intel
description: 从 AgriBioHot 获取智慧农业、甘蔗育种、无人农机、基因编辑与农科政策实时情报（匿名只读，免 API Key）。
---

# AgriBioHot 智慧农业研究技能

1. 若客户端支持 MCP，优先直连 \`${base}/api/mcp\`，按需调用：
   - \`agribiohot_get_latest\`（过去 24 小时/7 天农科精选与全量池）
   - \`agribiohot_search\`（按作物、基因靶点、农机型号或院所检索）
   - \`agribiohot_get_section_feed\`（按 A1–A6 区块获取动态流）
   - \`agribiohot_get_sugarcane_pulse\`（甘蔗科研育种、收获机械与糖业供需专版）
2. 若使用命令行或脚本直读 JSON（无需 Key）：
   - 甘蔗全链专版：\`GET ${base}/api/site/agri/sugarcane?lane=all|breeding|machinery|market\`
   - 顶刊与院所榜：\`GET ${base}/api/site/agri/journals\`
   - 开放资源索引：\`GET ${base}/api/site/agri/resources\`
3. 输出研报时必须附带信源名称、AI 评分、发布日期及站内原文链接，不做未经实测的结论外推。`,
    `---
name: agribiohot-intel
description: Query AgriBioHot for curated Smart Agriculture, Sugarcane, Crop Breeding, and Agri-Robotics intelligence via MCP or REST API.
---

# AgriBioHot Intelligence Skill

1. Prefer read-only MCP at \`${base}/api/mcp\` (\`agribiohot_get_latest\`, \`agribiohot_search\`, \`agribiohot_get_section_feed\`, \`agribiohot_get_sugarcane_pulse\`).
2. For REST / scripting without MCP, query:
   - Sugarcane vertical: \`GET ${base}/api/site/agri/sugarcane?lane=all|breeding|machinery|market\`
   - Source leaderboard: \`GET ${base}/api/site/agri/journals\`
   - Open datasets & portals: \`GET ${base}/api/site/agri/resources\`
   - Standard feed & search: \`GET ${base}/api/v1/items?q=sugarcane\`
3. Cite source name, score, publication date, and direct AgriBioHot item link in your summary.`,
  );

  return (
    <>
      <PanelHead
        label={t("AGENT SKILL · 智慧农业专用", "AGENT SKILL · SMART AG")}
        title={t(`给你的 Agent 装上 ${SITE.name} 农科研究技能`, `Give your agent the ${SITE.name} Smart-Ag Skill`)}
      >
        {t(
          "将下方 SKILL.md 复制到 Claude Code、Cursor 或 Antigravity 的技能目录（如 .agents/skills/agribiohot-intel/SKILL.md），即可查询农科与甘蔗资讯，无需 API Key。",
          "Copy the SKILL.md template below into Claude Code, Cursor, or Antigravity to search agricultural and sugarcane news without an API key.",
        )}
      </PanelHead>

      <Steps>
        <Step n={1} title={t("保存或粘贴智慧农业研究 Skill", "Save or paste the SKILL.md definition")}>
          <p>{t("支持任意遵循 SKILL.md 规范的编码/研究型 Agent：", "Works with any agent supporting SKILL.md workflows:")}</p>
          <CodeBlock code={skillMarkdown} lang="markdown" title="SKILL.md" wrap />
        </Step>
        <Step n={2} title={t("直接下达垂直领域调研指令", "Ask domain-specific agricultural questions")}>
          <Ask
            text={t(
              `用 ${SITE.name} 汇总本周广西农科院甘蔗所、Sugar Tech 和国际产区在甘蔗育种与收获机械方面的最新突破，附上评分与原文链接。`,
              `Summarize this week's sugarcane breeding and harvester updates from ${SITE.name} with scores and source links.`,
            )}
          />
          <Ask
            text={t(
              `查询 ${SITE.name} 的 A1 智慧农机与 A4 基因编辑区块，梳理最近 7 天大疆农业、CAS-IGDB 与 USDA-APHIS 的重要动态。`,
              `Check ${SITE.name} sections A1 (Agri-Robotics) and A4 (Gene Editing) for top advances in the past 7 days.`,
            )}
          />
        </Step>
      </Steps>

      <Block title={t("适用场景对比", "Where this Skill shines")}>
        <Tips
          items={[
            {
              title: t("甘蔗专项日更周报", "Sugarcane Briefings"),
              text: t("自动串联桂糖/滇蔗科研成果、收获机械改良与印度/巴西产区行情。", "Combines Chinese, Brazilian, and Indian cane research with policy & supply shifts."),
            },
            {
              title: t("作物育种与生信追踪", "Breeding & Genomics"),
              text: t("直读作科所、遗传发育所、PBJ、TAG、Plant Cell 与 bioRxiv 预印本。", "Find studies from research institutes, PBJ, TAG and The Plant Cell, plus preprints from bioRxiv."),
            },
            {
              title: t("农机与生物安全合规", "Machinery & Biosafety"),
              text: t("同步跟踪植保无人机、农田传感器及农业农村部/USDA-APHIS 审批进展。", "Tracks autonomous farm gear alongside official biosafety & regulatory filings."),
            },
          ]}
        />
      </Block>
    </>
  );
}
