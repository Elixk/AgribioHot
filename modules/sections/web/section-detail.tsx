import { data, useLoaderData, useNavigation } from "react-router";
import { beijingDate } from "@aihot/contracts/time";
import { SITE } from "@aihot/site";
import { BackLink } from "@aihot/web/components/shell/BackLink";
import { PhoneBar } from "@aihot/web/components/shell/PhoneBar";
import type { Screen } from "@aihot/web/components/shell/screens";
import { buttonClass } from "@aihot/web/components/ui/Controls";
import { IntentLink } from "@aihot/web/components/ui/IntentLink";
import { EmptyState } from "@aihot/web/components/ui/Page";
import { DayList } from "@aihot/web/features/feed/DayList";
import { cachedPage, loadOr404, pagePathname } from "@aihot/web/lib/api.server";
import { formatCount, monthDay, monthDayTime } from "@aihot/web/lib/format";
import { L, localeOf, pagePath, translator, useLocale, useT } from "@aihot/web/lib/i18n";
import { pageReuse } from "@aihot/web/lib/page-reuse";
import { breadcrumbLd, listPath, pageMeta, titled, topicLd } from "@aihot/web/lib/seo";
import type { SectionDetailResponse } from "../types.ts";

export const handle: Screen = { home: "me" };
export { pageHeaders as headers } from "@aihot/web/lib/api.server";
export const { clientLoader, shouldRevalidate } = pageReuse<typeof loader>();

export async function loader({
  params,
  request,
}: {
  params: Record<string, string | undefined>;
  request: Request;
}) {
  const slug = params.slug ?? "";
  if (!slug || /[\u0000-\u001f\u007f]/.test(slug)) {
    throw data({ message: "not_found" }, { status: 404 });
  }
  const locale = localeOf(pagePathname(request));
  const sub = new URL(request.url).searchParams.get("sub")?.trim() || null;
  const upstream = new Headers();
  const res = await loadOr404<SectionDetailResponse>(
    listPath(`/api/site/sections/${encodeURIComponent(slug)}`, {
      locale: locale === "en" ? "en" : null,
      sub,
    }),
    { responseHeaders: upstream, signal: request.signal },
  );
  return cachedPage(60, { data: res }, upstream);
}

export function meta({
  loaderData,
  location,
}: {
  loaderData?: { data: SectionDetailResponse };
  location: { pathname: string };
}) {
  const locale = localeOf(location.pathname);
  const t = translator(locale);
  if (!loaderData) {
    return [
      { title: titled(t("区块不存在", "Section not found")) },
      { name: "robots", content: "noindex" },
    ];
  }

  const { section, stories } = loaderData.data;
  const secName = locale === "en" ? section.nameEn : section.name;
  const activeSub = section.activeSubBlock
    ? section.subBlocks.find((sb) => sb.slug === section.activeSubBlock) ?? null
    : null;
  const subName = activeSub ? (locale === "en" ? activeSub.nameEn : activeSub.name) : null;
  const updated = section.latestAt ? monthDay(beijingDate(section.latestAt), Date.now(), locale) : null;

  const title = subName
    ? t(`${secName} · ${subName}`, `${secName} · ${subName}`)
    : t(
        `${secName} 最新情报与动态${updated ? `（${updated}更新）` : ""}`,
        `${secName}: Latest Updates${updated ? ` (Updated ${updated})` : ""}`,
      );

  const summaryText = activeSub
    ? (locale === "en" ? activeSub.descriptionEn : activeSub.description)
    : (locale === "en" ? section.summaryEn : section.summary);

  const path = listPath(`/sections/${section.slug}`, { sub: section.activeSubBlock });
  const crumbs = breadcrumbLd(
    [
      { name: SITE.name, path: "/" },
      { name: L("区块", "Sections"), path: "/sections" },
      { name: secName, path: `/sections/${section.slug}` },
    ],
    locale,
  );

  return pageMeta({
    locale,
    title,
    description: summaryText,
    path,
    noindex: !!section.activeSubBlock,
    jsonLd: section.activeSubBlock
      ? crumbs
      : [
          topicLd({
            locale,
            path: `/sections/${section.slug}`,
            name: secName,
            description: summaryText,
            dateModified: section.latestAt,
            lists: stories.length > 0
              ? [
                  {
                    name: t("关联事件", "Related stories"),
                    entries: stories.map((st) => ({ title: st.title, href: `/story/${st.publicId}` })),
                  },
                ]
              : [],
          }),
          crumbs,
        ],
  });
}

export default function SectionDetailRoute() {
  const { data: res } = useLoaderData<typeof loader>();
  const { section, items, stories } = res;
  const locale = useLocale();
  const t = useT();
  const navigation = useNavigation();

  const secName = locale === "en" ? section.nameEn : section.name;
  const summary = locale === "en" ? section.summaryEn : section.summary;
  const trackLabel = locale === "en" ? section.trackLabelEn : section.trackLabel;
  const activeSub = section.activeSubBlock
    ? section.subBlocks.find((sb) => sb.slug === section.activeSubBlock) ?? null
    : null;

  const switching =
    navigation.state === "loading" &&
    !!navigation.location &&
    pagePath(navigation.location.pathname).startsWith(`/sections/${section.slug}`);

  return (
    <div className="pb-8">
      <PhoneBar back={{ to: "/sections", label: L("区块", "Sections") }} title={secName} />
      <BackLink to="/sections" label={L("全部区块", "All sections")} showPrevious={false} />

      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 pb-4 pt-3 lg:pt-1">
        <div className="min-w-0 max-w-[780px]">
          <p className="flex items-center gap-2 text-ui-caption font-semibold text-accent">
            <span className="mono tabular-nums rounded-mark bg-accent-soft px-1.5 py-0.5 text-ui-caption-sm">
              {section.code}
            </span>
            <span>{trackLabel}</span>
          </p>
          <h1
            data-page-title=""
            className="mt-1.5 text-ui-heading-lg font-bold leading-[1.3] tracking-[-0.01em] text-ink lg:text-ui-title-2"
          >
            {secName}
          </h1>
          <p className="mt-1.5 text-pretty text-ui-label-lg leading-relaxed text-ink-3">
            {summary}
          </p>
          <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-ui-caption-lg text-ink-4">
            <span>
              {t(
                <>
                  近 7 天 <span className="num tabular-nums font-semibold text-ink-2">{formatCount(section.recent7dCount, "zh")}</span> 条
                </>,
                <>
                  <span className="num tabular-nums font-semibold text-ink-2">{formatCount(section.recent7dCount, "en")}</span> in the last 7 days
                </>,
              )}
            </span>
            <span>
              {t(
                <>
                  精选累计 <span className="num tabular-nums font-semibold text-ink-2">{formatCount(section.totalCount, "zh")}</span> 条
                </>,
                <>
                  <span className="num tabular-nums font-semibold text-ink-2">{formatCount(section.totalCount, "en")}</span> selected
                </>,
              )}
            </span>
            <span>
              {t(
                <>
                  共收录 <span className="num tabular-nums font-semibold text-ink-2">{formatCount(section.poolTotalCount, "zh")}</span> 条
                </>,
                <>
                  <span className="num tabular-nums font-semibold text-ink-2">{formatCount(section.poolTotalCount, "en")}</span> in pool
                </>,
              )}
            </span>
          </p>
        </div>
        {section.latestAt && (
          <div className="text-ui-caption text-ink-4">
            {t(
              <>
                <time dateTime={section.latestAt} className="num tabular-nums">
                  {monthDayTime(section.latestAt, "zh")}
                </time>{" "}
                更新
              </>,
              <>
                Updated{" "}
                <time dateTime={section.latestAt} className="num tabular-nums">
                  {monthDayTime(section.latestAt, "en")}
                </time>{" "}
                GMT+8
              </>,
            )}
          </div>
        )}
      </header>

      <nav
        aria-label={t("细分子块筛选", "Filter by sub-block")}
        className="mb-6 border-y border-line-soft py-3"
      >
        <div className="scrollbar-none flex items-center gap-2 overflow-x-auto lg:flex-wrap lg:overflow-visible">
          <IntentLink
            to={`/sections/${section.slug}`}
            preventScrollReset
            aria-current={!activeSub ? "page" : undefined}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-ui-label font-medium press touch:h-11 ${
              !activeSub
                ? "border-accent/35 bg-accent-soft text-accent"
                : "border-line-strong bg-surface text-ink-2 hover:border-ink-4 hover:text-ink"
            }`}
          >
            <span>{t("全部子块", "All sub-blocks")}</span>
            <span className="num tabular-nums text-ui-caption text-ink-4">
              {formatCount(section.totalCount, locale)}
            </span>
          </IntentLink>

          {section.subBlocks.map((sub) => {
            const on = section.activeSubBlock === sub.slug;
            return (
              <IntentLink
                key={sub.slug}
                to={`/sections/${section.slug}?sub=${encodeURIComponent(sub.slug)}`}
                rel="nofollow"
                preventScrollReset
                aria-current={on ? "page" : undefined}
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-ui-label font-medium press touch:h-11 ${
                  on
                    ? "border-accent/35 bg-accent-soft text-accent"
                    : "border-line-strong bg-surface text-ink-2 hover:border-ink-4 hover:text-ink"
                }`}
              >
                <span>{locale === "en" ? sub.nameEn : sub.name}</span>
                <span className={`num tabular-nums text-ui-caption ${on ? "text-accent" : "text-ink-4"}`}>
                  {formatCount(sub.totalCount, locale)}
                </span>
              </IntentLink>
            );
          })}
        </div>

        {activeSub && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-ui-caption-lg text-ink-3">
            <span>{locale === "en" ? activeSub.descriptionEn : activeSub.description}</span>
            <IntentLink
              to={`/topics/${activeSub.slug}`}
              className="font-medium text-accent hover:text-accent-ink"
            >
              {t("查看对应主题页 →", "Open topic archive →")}
            </IntentLink>
          </div>
        )}
      </nav>

      <div className={`transition-opacity ${switching ? "opacity-55" : ""}`}>
        {stories.length > 0 && (
          <section aria-labelledby="section-related-stories" className="mb-7">
            <h2 id="section-related-stories" className="text-ui-body font-bold text-ink">
              {t("关联事件脉络", "Related Stories")}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {stories.map((story) => (
                <IntentLink
                  key={story.publicId}
                  viewTransition
                  to={`/story/${story.publicId}`}
                  className="card card-hover flex flex-col justify-between p-4"
                >
                  <div>
                    <h3 className="line-clamp-2 text-ui-body-sm-plus font-semibold leading-[1.45] text-ink">
                      {story.title}
                    </h3>
                    {story.summary && (
                      <p className="mt-1.5 line-clamp-2 text-ui-caption-lg leading-relaxed text-ink-3">
                        {story.summary}
                      </p>
                    )}
                  </div>
                  <p className="mt-3 flex items-center justify-between text-ui-caption-sm text-ink-4">
                    <span className="num tabular-nums">
                      {t(
                        <>
                          {story.sourceCount} 个信源 · {story.reportCount} 篇报道
                        </>,
                        <>
                          {story.sourceCount} {story.sourceCount === 1 ? "source" : "sources"} · {story.reportCount}{" "}
                          {story.reportCount === 1 ? "report" : "reports"}
                        </>,
                      )}
                    </span>
                    <time dateTime={story.latestAt} className="num tabular-nums">
                      {monthDay(beijingDate(story.latestAt), Date.now(), locale)}
                    </time>
                  </p>
                </IntentLink>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="section-feed-heading">
          <h2 id="section-feed-heading" className="sr-only">
            {t("精选动态流", "Curated feed")}
          </h2>
          {items.length === 0 ? (
            <div className="card">
              <EmptyState
                title={
                  activeSub
                    ? t("该细分子块暂时还没有精选内容", "No top picks in this sub-block yet")
                    : t("这个区块暂时还没有精选内容", "No top picks in this section yet")
                }
                action={
                  activeSub ? (
                    <IntentLink to={`/sections/${section.slug}`} className={buttonClass("secondary", "sm")}>
                      {t("查看本区块全部动态", "Show all items in this section")}
                    </IntentLink>
                  ) : undefined
                }
              >
                {activeSub
                  ? t("可以先查看本区块下的其他子块或完整区块动态。", "Browse all sub-blocks in this section or check back later.")
                  : t("新入库并入选的报道会自动归入对应区块与子块。", "Newly selected reports will appear here automatically.")}
              </EmptyState>
            </div>
          ) : (
            <DayList
              items={items}
              tagTopics={res.tagTopics}
              currentTopicSlug={activeSub?.slug}
              headerAside={
                <span className="num tabular-nums whitespace-nowrap">
                  {t(
                    <>最新 {items.length} 条精选</>,
                    <>Latest {formatCount(items.length, "en")} {items.length === 1 ? "pick" : "picks"}</>,
                  )}
                </span>
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}
