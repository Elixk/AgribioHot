import { readFileSync } from "node:fs";
import {
  SECTION_TRACKS,
  SECTIONS,
  type SectionBlockDefinition,
  type SectionTrackDefinition,
  type SubBlockDefinition,
} from "@aihot/industry/sections";
import { CATEGORIES } from "@aihot/industry/taxonomy";

export const EXPECTED_SECTION_COUNT = 6;
export const EXPECTED_SUB_BLOCKS_PER_SECTION = 4;
export const EXPECTED_TOTAL_SUB_BLOCKS = EXPECTED_SECTION_COUNT * EXPECTED_SUB_BLOCKS_PER_SECTION;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface TopicConfigEntry {
  slug: string;
  name: string;
  group: string;
  entityId?: string;
  aliases?: readonly string[];
  tags?: readonly string[];
  definition: string;
}

interface RawTopicsFile {
  groups: ReadonlyArray<{ key: string; name: string; blurb: string }>;
  topics: readonly TopicConfigEntry[];
}

export interface SectionsConfigSectionCandidate {
  slug: string;
  code: string;
  name: string;
  nameEn: string;
  summary: string;
  summaryEn: string;
  track: string;
  categoryKeys: readonly string[];
  subBlocks: readonly SubBlockDefinition[];
}

export interface SectionsConfigInput {
  tracks?: readonly SectionTrackDefinition[];
  sections?: readonly SectionsConfigSectionCandidate[];
  categories?: ReadonlyArray<{ key: string }>;
  topics?: ReadonlyArray<{ slug: string }>;
}

export interface ValidatedSectionsConfig {
  tracks: readonly SectionTrackDefinition[];
  sections: readonly SectionsConfigSectionCandidate[];
  totalSubBlocks: number;
  topicSlugs: string[];
}

export interface FoundSubBlock {
  section: SectionBlockDefinition;
  subBlock: SubBlockDefinition;
}

export class SectionsConfigError extends Error {
  readonly code = "invalid_sections_config" as const;
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Invalid sections configuration:\n- ${issues.join("\n- ")}`);
    this.name = "SectionsConfigError";
    this.issues = issues;
  }
}

export class SectionNotFoundError extends Error {
  readonly status = 404 as const;
  readonly code = "section_not_found" as const;
  readonly slug: string;

  constructor(slug: string) {
    super(`Section not found: "${slug}"`);
    this.name = "SectionNotFoundError";
    this.slug = slug;
  }
}

export class InvalidSubBlockError extends Error {
  readonly status = 400 as const;
  readonly code = "invalid_sub_block" as const;
  readonly sectionSlug: string;
  readonly subSlug: string;

  constructor(sectionSlug: string, subSlug: string) {
    super(`Invalid sub-block "${subSlug}" for section "${sectionSlug}"`);
    this.name = "InvalidSubBlockError";
    this.sectionSlug = sectionSlug;
    this.subSlug = subSlug;
  }
}

const rawTopics = JSON.parse(
  readFileSync(new URL("../../industry/topics.json", import.meta.url), "utf8"),
) as RawTopicsFile;

export const SITE_TOPICS: readonly TopicConfigEntry[] = rawTopics.topics;
const SITE_TOPIC_MAP = new Map<string, TopicConfigEntry>(SITE_TOPICS.map((t) => [t.slug, t]));

export function validateSectionsConfig(input: SectionsConfigInput = {}): ValidatedSectionsConfig {
  const tracks = input.tracks ?? SECTION_TRACKS;
  const sections = input.sections ?? SECTIONS;
  const categories = input.categories ?? CATEGORIES;
  const topics = input.topics ?? SITE_TOPICS;

  const issues: string[] = [];

  if (tracks.length === 0) {
    issues.push("SECTION_TRACKS must contain at least 1 track.");
  }

  const trackKeys = new Set<string>();
  for (const track of tracks) {
    if (!track.key?.trim()) {
      issues.push("Track key must be non-empty.");
      continue;
    }
    if (trackKeys.has(track.key)) {
      issues.push(`Duplicate track key "${track.key}".`);
    }
    trackKeys.add(track.key);
    if (!track.label?.trim() || !track.labelEn?.trim()) {
      issues.push(`Track "${track.key}" must have non-empty label and labelEn.`);
    }
  }

  const categoryKeys = new Set(categories.map((c) => c.key));
  const topicSlugs = new Set(topics.map((t) => t.slug));

  if (sections.length !== EXPECTED_SECTION_COUNT) {
    issues.push(`Expected exactly ${EXPECTED_SECTION_COUNT} sections, got ${sections.length}.`);
  }

  const sectionSlugs = new Set<string>();
  const sectionCodes = new Set<string>();
  const subBlockSlugs = new Set<string>();
  let totalSubBlocks = 0;

  for (const section of sections) {
    if (!section.slug?.trim() || !SLUG_PATTERN.test(section.slug)) {
      issues.push(`Invalid section slug "${section.slug}".`);
    } else if (sectionSlugs.has(section.slug)) {
      issues.push(`Duplicate section slug "${section.slug}".`);
    } else {
      sectionSlugs.add(section.slug);
    }

    if (!section.code?.trim()) {
      issues.push(`Section "${section.slug}" must have a non-empty code.`);
    } else if (sectionCodes.has(section.code)) {
      issues.push(`Duplicate section code "${section.code}".`);
    } else {
      sectionCodes.add(section.code);
    }

    if (!section.name?.trim() || !section.nameEn?.trim()) {
      issues.push(`Section "${section.slug}" must have non-empty name and nameEn.`);
    }
    if (!section.summary?.trim() || !section.summaryEn?.trim()) {
      issues.push(`Section "${section.slug}" must have non-empty summary and summaryEn.`);
    }

    if (!trackKeys.has(section.track)) {
      issues.push(`Section "${section.slug}" references unknown track "${section.track}".`);
    }

    if (section.categoryKeys.length === 0) {
      issues.push(`Section "${section.slug}" must list at least one categoryKey.`);
    }
    for (const catKey of section.categoryKeys) {
      if (!categoryKeys.has(catKey)) {
        issues.push(`Section "${section.slug}" references missing categoryKey "${catKey}".`);
      }
    }

    if (section.subBlocks.length !== EXPECTED_SUB_BLOCKS_PER_SECTION) {
      issues.push(
        `Section "${section.slug}" must have exactly ${EXPECTED_SUB_BLOCKS_PER_SECTION} subBlocks, got ${section.subBlocks.length}.`,
      );
    }

    for (const sub of section.subBlocks) {
      totalSubBlocks += 1;
      if (!sub.slug?.trim() || !SLUG_PATTERN.test(sub.slug)) {
        issues.push(`Invalid sub-block slug "${sub.slug}" in section "${section.slug}".`);
      } else {
        if (subBlockSlugs.has(sub.slug)) {
          issues.push(`Duplicate sub-block slug "${sub.slug}".`);
        }
        subBlockSlugs.add(sub.slug);
        if (!topicSlugs.has(sub.slug)) {
          issues.push(`Sub-block "${sub.slug}" in section "${section.slug}" is missing from industry/topics.json.`);
        }
      }
      if (!sub.name?.trim() || !sub.nameEn?.trim()) {
        issues.push(`Sub-block "${sub.slug}" in section "${section.slug}" must have non-empty name and nameEn.`);
      }
      if (!sub.description?.trim() || !sub.descriptionEn?.trim()) {
        issues.push(`Sub-block "${sub.slug}" in section "${section.slug}" must have non-empty description and descriptionEn.`);
      }
    }
  }

  if (sections.length === EXPECTED_SECTION_COUNT && totalSubBlocks !== EXPECTED_TOTAL_SUB_BLOCKS) {
    issues.push(`Expected ${EXPECTED_TOTAL_SUB_BLOCKS} total subBlocks, got ${totalSubBlocks}.`);
  }

  if (issues.length > 0) {
    throw new SectionsConfigError(issues);
  }

  return {
    tracks,
    sections,
    totalSubBlocks,
    topicSlugs: [...subBlockSlugs],
  };
}

export function findTrack(
  key: string,
  tracks: readonly SectionTrackDefinition[] = SECTION_TRACKS,
): SectionTrackDefinition | null {
  const normalized = key.trim();
  if (!normalized) return null;
  return tracks.find((t) => t.key === normalized) ?? null;
}

export function listSections(
  options: { track?: string | null } = {},
  sections: readonly SectionBlockDefinition[] = SECTIONS,
): SectionBlockDefinition[] {
  const track = options.track?.trim();
  if (!track || track === "all") return [...sections];
  return sections.filter((s) => s.track === track);
}

export function findSection(
  slug: string,
  sections: readonly SectionBlockDefinition[] = SECTIONS,
): SectionBlockDefinition | null {
  const normalized = slug.trim();
  if (!normalized || /[\u0000-\u001f\u007f]/.test(normalized)) return null;
  return sections.find((s) => s.slug === normalized) ?? null;
}

export function findSubBlock(subSlug: string): FoundSubBlock | null;
export function findSubBlock(
  sectionOrSlug: string | SectionBlockDefinition,
  subSlug: string,
  sections?: readonly SectionBlockDefinition[],
): FoundSubBlock | null;
export function findSubBlock(
  first: string | SectionBlockDefinition,
  second?: string,
  sections: readonly SectionBlockDefinition[] = SECTIONS,
): FoundSubBlock | null {
  if (second === undefined) {
    if (typeof first !== "string") return null;
    const target = first.trim();
    if (!target || /[\u0000-\u001f\u007f]/.test(target)) return null;
    for (const section of sections) {
      const subBlock = section.subBlocks.find((sub) => sub.slug === target);
      if (subBlock) return { section, subBlock };
    }
    return null;
  }

  const section = typeof first === "string" ? findSection(first, sections) : first;
  if (!section) return null;
  const target = second.trim();
  if (!target || /[\u0000-\u001f\u007f]/.test(target)) return null;
  const subBlock = section.subBlocks.find((sub) => sub.slug === target);
  return subBlock ? { section, subBlock } : null;
}

export function requireSection(
  slug: string,
  sections: readonly SectionBlockDefinition[] = SECTIONS,
): SectionBlockDefinition {
  const section = findSection(slug, sections);
  if (!section) throw new SectionNotFoundError(slug);
  return section;
}

export function requireSubBlock(
  sectionOrSlug: string | SectionBlockDefinition,
  subSlug: string,
  sections: readonly SectionBlockDefinition[] = SECTIONS,
): FoundSubBlock {
  const section = typeof sectionOrSlug === "string" ? requireSection(sectionOrSlug, sections) : sectionOrSlug;
  const found = findSubBlock(section, subSlug, sections);
  if (!found) throw new InvalidSubBlockError(section.slug, subSlug);
  return found;
}

export function resolveSectionTopics(
  sectionOrSlug: string | SectionBlockDefinition,
  subSlug?: string | null,
  options: {
    sections?: readonly SectionBlockDefinition[];
    topics?: readonly TopicConfigEntry[];
  } = {},
): TopicConfigEntry[] {
  const sections = options.sections ?? SECTIONS;
  const topicMap = options.topics ? new Map(options.topics.map((t) => [t.slug, t])) : SITE_TOPIC_MAP;
  const section = typeof sectionOrSlug === "string" ? requireSection(sectionOrSlug, sections) : sectionOrSlug;

  const targetSlugs = subSlug && subSlug.trim() !== ""
    ? [requireSubBlock(section, subSlug, sections).subBlock.slug]
    : section.subBlocks.map((sub) => sub.slug);

  return targetSlugs
    .map((slug) => topicMap.get(slug))
    .filter((entry): entry is TopicConfigEntry => entry !== undefined);
}
