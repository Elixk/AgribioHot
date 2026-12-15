import type { SVGProps } from "react";
import { defineWebModule } from "@aihot/web/modules";
import { L } from "@aihot/web/lib/i18n";
import { AgentSkillPanel } from "./web/AgentSkillTrack.tsx";

function IconSections({ size = 18, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      <path d="M12 3L3 8l9 5 9-5-9-5z" />
      <path d="M3 13l9 5 9-5" />
      <path d="M3 18l9 5 9-5" />
    </svg>
  );
}

function IconSugarcane({ size = 18, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d="M10 3v18M14 5v16" />
      <path d="M8 9h8M8 15h8M14 6c2.5-1.5 4.5-1 5 0M10 11c-2.5-1.5-4.5-1-5 0" />
    </svg>
  );
}

function IconJournals({ size = 18, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d="M4 19h16" />
      <rect x="5" y="11" width="3.5" height="8" rx="1" />
      <rect x="10.25" y="5" width="3.5" height="14" rx="1" />
      <rect x="15.5" y="8" width="3.5" height="11" rx="1" />
    </svg>
  );
}

function IconResources({ size = 18, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <ellipse cx="12" cy="6.5" rx="7" ry="3" />
      <path d="M5 6.5v5c0 1.66 3.13 3 7 3s7-1.34 7-3v-5" />
      <path d="M5 11.5v5c0 1.66 3.13 3 7 3s7-1.34 7-3v-5" />
    </svg>
  );
}

function IconSkill({ size = 18, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d="M12 3l2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2L12 3z" />
      <path d="M18.5 16.5l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z" />
    </svg>
  );
}

export const sectionsWebModule = defineWebModule({
  name: "sections",
  sidebar: {
    sectionKey: "content",
    section: L("内容", "News"),
    items: [
      { to: "/sections", label: L("区块", "Sections"), icon: IconSections },
    ],
  },
  tools: [
    { to: "/sections", label: L("区块", "Sections"), icon: <IconSections size={18} /> },
  ],
  homeTop: () => import("./web/HomeSectionBar.tsx"),
});

export const agriToolsWebModule = defineWebModule({
  name: "agri-tools",
  sidebar: {
    sectionKey: "agri-tools",
    section: L("智农", "Smart Ag"),
    items: [
      { to: "/sugarcane", label: L("甘蔗专版", "Sugarcane"), icon: IconSugarcane },
      { to: "/journals", label: L("顶刊院所", "Journals"), icon: IconJournals },
      { to: "/resources", label: L("开放资源", "Resources"), icon: IconResources },
    ],
  },
  tools: [
    { to: "/sugarcane", label: L("甘蔗专版", "Sugarcane"), icon: <IconSugarcane size={18} /> },
    { to: "/journals", label: L("顶刊院所", "Journals"), icon: <IconJournals size={18} /> },
    { to: "/resources", label: L("开放资源", "Resources"), icon: <IconResources size={18} /> },
  ],
  agent: async () => ({
    default: {
      tracks: [
        {
          key: "skill",
          name: "Agent Skill",
          short: "Agent Skill",
          badge: L("推荐", "New"),
          pitch: L("一行复制 SKILL.md，让 Agent 直接研判农科与甘蔗情报", "Copy one SKILL.md to query Smart-Ag & sugarcane intelligence"),
          fit: L("Claude Code、Antigravity、Cursor", "Claude Code, Antigravity, Cursor"),
          icon: IconSkill,
          Panel: AgentSkillPanel,
        },
      ],
    },
  }),
});
