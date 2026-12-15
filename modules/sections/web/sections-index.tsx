import { useLoaderData, useNavigation } from "react-router";
import { SECTION_TRACKS } from "@aihot/industry/sections";
import { SITE, subjectAfter, withSubject } from "@aihot/site";
import { IconArrowRight, IconChevronRight } from "@aihot/web/components/icons";
import { PhoneBar } from "@aihot/web/components/shell/PhoneBar";
import type { Screen } from "@aihot/web/components/shell/screens";
import { IntentLink } from "@aihot/web/components/ui/IntentLink";
import { EmptyState } from "@aihot/web/components/ui/Page";
import { PillTabs, type TabItem } from "@aihot/web/components/ui/Tabs";
import { cachedPage, loadOr404, pagePathname } from "@aihot/web/lib/api.server";
import { formatCount, relativeTime } from "@aihot/web/lib/format";
import { L, localeOf, localizePath, translator, useLocale, useT } from "@aihot/web/lib/i18n";
import { pageReuse } from "@aihot/web/lib/page-reuse";
import { breadcrumbLd, listPath, pageMeta, siteUrl, titled } from "@aihot/web/lib/seo";
import type { SectionsOverviewResponse, SectionSummaryView } from "../types.ts";

export const handle: Screen = { home: "me", name: L("区块", "Sections") };
export { pageHeaders as headers } from "@aihot/web/lib/api.server";
export const { clientLoader, shouldRevalidate } = pageReuse<typeof loader>();

export async function loader({ request }: { request: Request }) {
  const locale = localeOf(pagePathname(request));
  const rawTrack = new URL(request.url).searchParams.get("track")?.trim() || null;
  const track = rawTrack && SECTION_TRACKS.some((tr) => tr.key === rawTrack) ? rawTrack : null;
  const upstream = new Headers();
  const data = await loadOr404<SectionsOverviewResponse>(
    listPath("/api/site/sections", {
      locale: locale === "en" ? "en" : null,
      track,
    }),
    { responseHeaders: upstream, signal: request.signal },
  );
  return cachedPage(60, { data, track }, upstream);
}

export function meta({
  loaderData,
  location,
}: {
  loaderData?: { data: SectionsOverviewResponse; track: string | null };
  location: { pathname: string };
}) {
  const locale = localeOf(location.pathname);
  const t = translator(locale);
  const title = t(withSubject("核心区块与细分领域"), `${SITE.subject} Core Sections & Sub-blocks`);
  if (!loaderData) return [{ title: titled(title) }];

  const { data, track } = loaderData;
  const totalSections = data.tracks.reduce((sum, tr) => sum + tr.sectionCount, 0) || data.sections.length;
  const totalSubs = totalSections * 4;
  const trackNames = data.tracks
    .map((tr) => (locale === "en" ? tr.labelEn : tr.label))
    .join(t("、", ", "));
  const base = siteUrl();
  const url = (p: string) => `${base}${localizePath(p, locale)}`;
  const path = listPath("/sections", { track });

  return pageMeta({
    locale,
    title,
    description: t(
      `按${trackNames}划分 ${totalSections} 大核心区块与 ${totalSubs} 个细分方向，实时汇总各区块近期精选与事件脉络。`,
      `Explore ${totalSections} core ${SITE.subject} sections and ${totalSubs} sub-blocks across ${trackNames}, with 7-day activity and curated highlights.`,
    ),
    path,
    noindex: !!track,
    jsonLd: track
      ? breadcrumbLd([{ name: SITE.name, path: "/" }, { name: L("区块", "Sections"), path: "/sections" }], locale)
      : [
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${url("/sections")}#collection`,
            url: url("/sections"),
            name: title,
            inLanguage: locale === "en" ? "en" : SITE.locale,
            isPartOf: { "@id": `${url("/")}#website` },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: data.sections.length,
              itemListElement: data.sections.map((sec, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: locale === "en" ? sec.nameEn : sec.name,
                url: url(`/sections/${sec.slug}`),
              })),
            },
          },
          breadcrumbLd([{ name: SITE.name, path: "/" }, { name: L("区块", "Sections"), path: "/sections" }], locale),
        ],
  });
}

const BACK = { to: "/more", label: L("我的", "Me") };

function SectionCard({ section }: { section: SectionSummaryView }) {
  const locale = useLocale();
  const t = useT();
  const name = locale === "en" ? section.nameEn : section.name;
  const summary = locale === "en" ? section.summaryEn : section.summary;
  const trackLabel = locale === "en" ? section.trackLabelEn : section.trackLabel;

  return (
    <article className="card card-hover flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between gap-2 text-ui-caption">
          <span className="inline-flex items-center gap-2">
            <span className="mono tabular-nums rounded-mark bg-accent-soft px-1.5 py-0.5 text-ui-caption-sm font-semibold text-accent">
              {section.code}
            </span>
            <span className="font-medium text-ink-4">{trackLabel}</span>
          </span>
          <span className="num tabular-nums text-ink-4">
            {t(
              <>
                近 7 天 <span className="font-semibold text-ink-2">{section.recent7dCount}</span>
              </>,
              <>
                <span className="font-semibold text-ink-2">{formatCount(section.recent7dCount, "en")}</span> 7d
              </>,
            )}
          </span>
        </div>

        <IntentLink
          viewTransition
          to={`/sections/${section.slug}`}
          className="group mt-2.5 flex items-center justify-between gap-2"
        >
          <h2 className="text-ui-heading-sm font-bold leading-[1.35] text-ink transition-colors group-hover:text-accent">
            {name}
          </h2>
          <IconChevronRight size={16} className="shrink-0 text-ink-4 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
        </IntentLink>

        <p className="mt-1.5 line-clamp-2 text-ui-label leading-[1.65] text-ink-3">
          {summary}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5 touch:gap-y-4">
          {section.subBlocks.map((sub) => (
            <IntentLink
              key={sub.slug}
              viewTransition
              to={`/sections/${section.slug}?sub=${encodeURIComponent(sub.slug)}`}
              className="chip"
            >
              <span>{locale === "en" ? sub.nameEn : sub.name}</span>
              {sub.totalCount > 0 && (
                <span className="num tabular-nums font-medium text-ink-3">
                  {formatCount(sub.totalCount, locale)}
                </span>
              )}
            </IntentLink>
          ))}
        </div>

        {section.recentItems.length > 0 ? (
          <ul className="mt-4 divide-y divide-line-soft border-t border-line-soft pt-2.5">
            {section.recentItems.slice(0, 3).map((item) => (
              <li key={item.id} className="py-1.5 first:pt-0 last:pb-0">
                <IntentLink
                  viewTransition
                  to={`/items/${item.id}`}
                  className="group flex items-baseline justify-between gap-3 text-ui-label"
                >
                  <span className="line-clamp-1 min-w-0 flex-1 text-ink-2 transition-colors group-hover:text-accent">
                    {item.title}
                  </span>
                  <time
                    dateTime={item.timelineAt}
                    suppressHydrationWarning
                    className="num tabular-nums shrink-0 text-ui-caption-sm text-ink-4"
                  >
                    {relativeTime(item.timelineAt, Date.now(), locale)}
                  </time>
                </IntentLink>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 border-t border-line-soft pt-3 text-ui-caption-lg text-ink-4">
            {t("暂无近期精选条目", "No recent top picks yet")}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line-soft pt-3 text-ui-caption text-ink-4">
        <span className="num tabular-nums">
          {t(
            <>
              累计精选 <span className="font-semibold text-ink-2">{section.totalCount}</span> 条
            </>,
            <>
              <span className="font-semibold text-ink-2">{formatCount(section.totalCount, "en")}</span> selected total
            </>,
          )}
        </span>
        <IntentLink
          viewTransition
          to={`/sections/${section.slug}`}
          className="group inline-flex items-center gap-1 font-semibold text-accent hover:text-accent-ink"
        >
          <span>{t("进入区块", "Open section")}</span>
          <IconArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
        </IntentLink>
      </div>
    </article>
  );
}

export default function SectionsIndexPage() {
  const { data, track } = useLoaderData<typeof loader>();
  const locale = useLocale();
  const t = useT();
  const navigation = useNavigation();
  const switching = navigation.state === "loading";

  const totalSections = data.tracks.reduce((sum, tr) => sum + tr.sectionCount, 0) || data.sections.length;
  const totalSubBlocks = totalSections * 4;

  const trackTabs: TabItem[] = [
    {
      key: "all",
      label: t("全部赛道", "All Tracks"),
      count: totalSections,
      to: "/sections",
      prefetchOnPress: true,
    },
    ...data.tracks.map((tr) => ({
      key: tr.key,
      label: locale === "en" ? tr.labelEn : tr.label,
      count: tr.sectionCount,
      to: `/sections?track=${encodeURIComponent(tr.key)}`,
      rel: "nofollow",
      prefetchOnPress: true,
    })),
  ];

  const activeTrackInfo = track ? data.tracks.find((tr) => tr.key === track) ?? null : null;

  return (
    <div className="pb-10">
      <PhoneBar back={BACK} title={t("区块", "Sections")} />

      <header className="pb-3 pt-3 lg:pt-1">
        <h1 data-page-title="" className="text-ui-heading-lg font-semibold leading-[1.3] text-ink">
          {t(subjectAfter("按核心区块看"), `Browse ${SITE.subject} by Section`)}
        </h1>
        <p className="mt-1.5 text-ui-label leading-relaxed text-ink-3">
          {t(
            <>
              共 <span className="num tabular-nums font-semibold text-ink-2">{totalSections}</span> 大核心区块、
              <span className="num tabular-nums font-semibold text-ink-2">{totalSubBlocks}</span> 个细分子块，集中追踪各方向精选情报与事件进展。
            </>,
            <>
              <span className="num tabular-nums font-semibold text-ink-2">{totalSections}</span> core sections and{" "}
              <span className="num tabular-nums font-semibold text-ink-2">{totalSubBlocks}</span> sub-blocks tracking curated intelligence and multi-source developments.
            </>,
          )}
        </p>
      </header>

      {data.tracks.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <PillTabs
            items={trackTabs}
            active={track ?? "all"}
            layoutId="sections-track-tabs"
            size="sm"
            label={t("赛道筛选", "Filter by track")}
          />
          {activeTrackInfo && (
            <p className="text-ui-caption-lg text-ink-4">
              {locale === "en" ? activeTrackInfo.descriptionEn : activeTrackInfo.description}
            </p>
          )}
        </div>
      )}

      <div className={`mt-5 transition-opacity ${switching ? "opacity-55" : ""}`}>
        {data.sections.length === 0 ? (
          <div className="card">
            <EmptyState title={t("当前赛道下暂无区块", "No sections match this track")}>
              {t("切换到「全部赛道」查看完整区块矩阵。", "Switch back to All Tracks to browse every section.")}
            </EmptyState>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.sections.map((section) => (
              <SectionCard key={section.slug} section={section} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
