import assert from "node:assert/strict";
import { test } from "node:test";
import { SECTION_TRACKS, SECTIONS } from "@aihot/industry/sections";
import { sectionsModule } from "../module.ts";
import {
  EXPECTED_SECTION_COUNT,
  EXPECTED_SUB_BLOCKS_PER_SECTION,
  EXPECTED_TOTAL_SUB_BLOCKS,
  findSection,
  findSubBlock,
  findTrack,
  InvalidSubBlockError,
  listSections,
  requireSection,
  requireSubBlock,
  resolveSectionTopics,
  SectionNotFoundError,
  SectionsConfigError,
  validateSectionsConfig,
} from "../registry.ts";

test("validateSectionsConfig passes for the site's configured sections, tracks, categories, and topics", () => {
  const validated = validateSectionsConfig();
  assert.equal(validated.sections.length, EXPECTED_SECTION_COUNT);
  assert.equal(validated.totalSubBlocks, EXPECTED_TOTAL_SUB_BLOCKS);
  assert.equal(new Set(validated.topicSlugs).size, EXPECTED_TOTAL_SUB_BLOCKS);
});

test("validateSectionsConfig rejects wrong section count and wrong subBlock count", () => {
  assert.throws(
    () => validateSectionsConfig({ sections: SECTIONS.slice(0, 5) }),
    (err: unknown) =>
      err instanceof SectionsConfigError &&
      err.issues.some((msg) => msg.includes(`Expected exactly ${EXPECTED_SECTION_COUNT} sections`)),
  );

  const shortSubBlocks = SECTIONS.map((sec, idx) =>
    idx === 0 ? { ...sec, subBlocks: sec.subBlocks.slice(0, 3) } : sec,
  );
  assert.throws(
    () => validateSectionsConfig({ sections: shortSubBlocks }),
    (err: unknown) =>
      err instanceof SectionsConfigError &&
      err.issues.some((msg) => msg.includes(`must have exactly ${EXPECTED_SUB_BLOCKS_PER_SECTION} subBlocks`)),
  );
});

test("validateSectionsConfig rejects duplicate section slugs and duplicate sub-block slugs", () => {
  const duplicateSectionSlug = SECTIONS.map((sec, idx) =>
    idx === 1 ? { ...sec, slug: SECTIONS[0]!.slug } : sec,
  );
  assert.throws(
    () => validateSectionsConfig({ sections: duplicateSectionSlug }),
    (err: unknown) =>
      err instanceof SectionsConfigError &&
      err.issues.some((msg) => msg.includes(`Duplicate section slug "${SECTIONS[0]!.slug}"`)),
  );

  const firstSub = SECTIONS[0]!.subBlocks[0]!;
  const duplicateSubSlug = SECTIONS.map((sec, idx) =>
    idx === 1
      ? {
          ...sec,
          subBlocks: [firstSub, sec.subBlocks[1], sec.subBlocks[2], sec.subBlocks[3]],
        }
      : sec,
  );
  assert.throws(
    () => validateSectionsConfig({ sections: duplicateSubSlug }),
    (err: unknown) =>
      err instanceof SectionsConfigError &&
      err.issues.some((msg) => msg.includes(`Duplicate sub-block slug "${firstSub.slug}"`)),
  );
});

test("validateSectionsConfig rejects unknown track, missing categoryKey, and missing topicSlug", () => {
  const badTrack = SECTIONS.map((sec, idx) =>
    idx === 0 ? { ...sec, track: "nonexistent-track-key" } : sec,
  );
  assert.throws(
    () => validateSectionsConfig({ sections: badTrack }),
    (err: unknown) =>
      err instanceof SectionsConfigError &&
      err.issues.some((msg) => msg.includes('unknown track "nonexistent-track-key"')),
  );

  const badCategory = SECTIONS.map((sec, idx) =>
    idx === 0 ? { ...sec, categoryKeys: ["missing-category-key"] } : sec,
  );
  assert.throws(
    () => validateSectionsConfig({ sections: badCategory }),
    (err: unknown) =>
      err instanceof SectionsConfigError &&
      err.issues.some((msg) => msg.includes('missing categoryKey "missing-category-key"')),
  );

  const missingTopic = SECTIONS.map((sec, idx) =>
    idx === 0
      ? {
          ...sec,
          subBlocks: [
            { ...sec.subBlocks[0], slug: "unregistered-topic-slug" },
            sec.subBlocks[1],
            sec.subBlocks[2],
            sec.subBlocks[3],
          ],
        }
      : sec,
  );
  assert.throws(
    () => validateSectionsConfig({ sections: missingTopic }),
    (err: unknown) =>
      err instanceof SectionsConfigError &&
      err.issues.some((msg) => msg.includes('"unregistered-topic-slug"') && msg.includes("topics.json")),
  );
});

test("lookup and error-handling helpers resolve sections, sub-blocks, tracks, and topic mappings", () => {
  const firstSection = SECTIONS[0]!;
  const secondSection = SECTIONS[1]!;
  const firstSub = firstSection.subBlocks[0]!;
  const otherSectionSub = secondSection.subBlocks[0]!;

  assert.equal(listSections().length, EXPECTED_SECTION_COUNT);
  assert.equal(listSections({ track: "all" }).length, EXPECTED_SECTION_COUNT);

  for (const track of SECTION_TRACKS) {
    assert.equal(findTrack(track.key)?.key, track.key);
    const filtered = listSections({ track: track.key });
    assert.ok(filtered.length > 0);
    assert.ok(filtered.every((s) => s.track === track.key));
  }
  assert.equal(findTrack("missing-track"), null);

  assert.equal(findSection(firstSection.slug)?.slug, firstSection.slug);
  assert.equal(findSection("unknown-section-slug"), null);
  assert.equal(findSection("bad\u0000slug"), null);

  assert.equal(findSubBlock(firstSub.slug)?.section.slug, firstSection.slug);
  assert.equal(findSubBlock(firstSection.slug, firstSub.slug)?.subBlock.slug, firstSub.slug);
  assert.equal(findSubBlock(firstSection.slug, otherSectionSub.slug), null);

  assert.equal(requireSection(firstSection.slug).slug, firstSection.slug);
  assert.throws(
    () => requireSection("unknown-section"),
    (err: unknown) =>
      err instanceof SectionNotFoundError &&
      err.status === 404 &&
      err.code === "section_not_found",
  );

  assert.equal(requireSubBlock(firstSection, firstSub.slug).subBlock.slug, firstSub.slug);
  assert.throws(
    () => requireSubBlock(firstSection.slug, otherSectionSub.slug),
    (err: unknown) =>
      err instanceof InvalidSubBlockError &&
      err.status === 400 &&
      err.code === "invalid_sub_block",
  );

  const allSectionTopics = resolveSectionTopics(firstSection.slug);
  assert.equal(allSectionTopics.length, EXPECTED_SUB_BLOCKS_PER_SECTION);
  assert.deepEqual(
    allSectionTopics.map((t) => t.slug),
    firstSection.subBlocks.map((s) => s.slug),
  );

  const singleSubTopic = resolveSectionTopics(firstSection.slug, firstSub.slug);
  assert.equal(singleSubTopic.length, 1);
  assert.equal(singleSubTopic[0]?.slug, firstSub.slug);

  assert.throws(
    () => resolveSectionTopics(firstSection.slug, "nonexistent-sub"),
    (err: unknown) => err instanceof InvalidSubBlockError && err.code === "invalid_sub_block",
  );
});

test("sectionsModule declares public routes and API ownership patterns", () => {
  assert.equal(sectionsModule.name, "sections");
  assert.equal(sectionsModule.en, true);
  assert.equal(sectionsModule.pages?.length, 2);
  const patterns = sectionsModule.apiPaths ?? [];
  assert.ok(patterns.some((re) => re.test("/api/site/sections")));
  assert.ok(patterns.some((re) => re.test("/api/site/sections/threat-intel")));
  assert.ok(!patterns.some((re) => re.test("/api/v1/items")));
});
