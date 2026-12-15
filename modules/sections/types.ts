import type { Locale } from "@aihot/contracts/i18n";
import type { FeedItemSummary } from "@aihot/contracts/site";

export interface SectionTrackView {
  key: string;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
  sectionCount: number;
  recent7dCount: number;
  totalCount: number;
}

export interface SubBlockSummaryView {
  slug: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  keywords: readonly string[];
  recent7dCount: number;
  totalCount: number;
}

export interface SectionItemView extends FeedItemSummary {
  subBlockSlugs: string[];
  story: {
    publicId: string;
    title: string;
  } | null;
}

export interface SectionStoryView {
  publicId: string;
  title: string;
  summary: string | null;
  reportCount: number;
  sourceCount: number;
  latestAt: string;
}

export interface SectionSummaryView {
  slug: string;
  code: string;
  name: string;
  nameEn: string;
  summary: string;
  summaryEn: string;
  track: string;
  trackLabel: string;
  trackLabelEn: string;
  categoryKeys: readonly string[];
  recent7dCount: number;
  totalCount: number;
  latestAt: string | null;
  subBlocks: SubBlockSummaryView[];
  recentItems: SectionItemView[];
}

export interface SectionDetailView extends Omit<SectionSummaryView, "recentItems"> {
  activeSubBlock: string | null;
  poolTotalCount: number;
}

export interface SectionsOverviewResponse {
  locale: Locale;
  activeTrack: string | null;
  tracks: SectionTrackView[];
  sections: SectionSummaryView[];
  generatedAt: string;
}

export interface SectionDetailResponse {
  locale: Locale;
  section: SectionDetailView;
  items: SectionItemView[];
  stories: SectionStoryView[];
  tagTopics: Record<string, string>;
  limit: number;
  generatedAt: string;
}
