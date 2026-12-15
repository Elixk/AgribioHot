import type { FeedItemSummary } from "@aihot/contracts/site";

export type SugarcaneLane = "all" | "breeding" | "machinery" | "market";

export interface SugarcaneSourceSummary {
  id: string;
  name: string;
  iconUrl: string | null;
  totalCount: number;
  selectedCount: number;
  avgScore: number | null;
  latestAt: string | null;
}

export interface SugarcaneBoardResponse {
  activeLane: SugarcaneLane;
  summary: {
    totalCount: number;
    selectedCount: number;
    recent7dCount: number;
    sourceCount: number;
  };
  lanes: Record<SugarcaneLane, number>;
  sources: SugarcaneSourceSummary[];
  items: FeedItemSummary[];
  tagTopics: Record<string, string>;
  generatedAt: string;
}

export type JournalKind = "all" | "journal" | "preprint" | "institute" | "media";

export interface JournalSourceEntry {
  id: string;
  name: string;
  kind: string;
  categoryKind: Exclude<JournalKind, "all">;
  tier: string;
  iconUrl: string | null;
  siteFulltext: boolean;
  failCount: number;
  totalCount: number;
  recent7dCount: number;
  recent30dCount: number;
  selectedCount: number;
  avgScore: number | null;
  maxScore: number | null;
  latestAt: string | null;
  latestItem: {
    id: string;
    title: string;
    score: number | null;
    at: string;
  } | null;
}

export interface JournalsBoardResponse {
  activeKind: JournalKind;
  summary: {
    sourceCount: number;
    healthyCount: number;
    fulltextCount: number;
    recent30dItems: number;
    selectedCount: number;
  };
  kinds: Record<JournalKind, number>;
  sources: JournalSourceEntry[];
  generatedAt: string;
}

export type ResourceKind = "all" | "dataset" | "equipment" | "policy";

export interface CuratedAgriPortal {
  id: string;
  name: string;
  nameEn: string;
  kind: Exclude<ResourceKind, "all">;
  access: string;
  accessEn: string;
  summary: string;
  summaryEn: string;
  url: string;
}

export interface ResourcesBoardResponse {
  activeKind: ResourceKind;
  counts: Record<ResourceKind, number>;
  items: FeedItemSummary[];
  tagTopics: Record<string, string>;
  portals: CuratedAgriPortal[];
  generatedAt: string;
}
