import { useLoaderData, useNavigation } from "react-router";
import { SITE } from "@aihot/site";
import { PhoneBar } from "@aihot/web/components/shell/PhoneBar";
import type { Screen } from "@aihot/web/components/shell/screens";
import { Badge } from "@aihot/web/components/ui/Badge";
import { EmptyState } from "@aihot/web/components/ui/Page";
import { Kicker } from "@aihot/web/components/ui/Kicker";
import { ScoreLabel } from "@aihot/web/components/ui/Score";
import { SourceAvatar } from "@aihot/web/components/ui/SourceAvatar";
import { PillTabs, type TabItem } from "@aihot/web/components/ui/Tabs";
import { cachedPage, loadOr404, pagePathname } from "@aihot/web/lib/api.server";
import { formatCount, relativeTime } from "@aihot/web/lib/format";
import { L, localeOf, localizePath, translator, useLocale, useT } from "@aihot/web/lib/i18n";
import { Link } from "@aihot/web/lib/link";
import { pageReuse } from "@aihot/web/lib/page-reuse";
import { breadcrumbLd, listPath, pageMeta, titled } from "@aihot/web/lib/seo";
import type { JournalKind, JournalsBoardResponse } from "../agri-types.ts";

export const handle: Screen = { home: "me", name: L("顶刊与院所榜", "Journals & Institutes") };
export { pageHeaders as headers } from "@aihot/web/lib/api.server";
export const { clientLoader, shouldRevalidate } = pageReuse<typeof loader>();

const VALID_KINDS = new Set<JournalKind>(["all", "journal", "preprint", "institute", "media"]);

export async function loader({ request }: { request: Request }) {
  const locale = localeOf(pagePathname(request));
  const rawKind = new URL(request.url).searchParams.get("kind")?.trim() ?? "all";
  const kind: JournalKind = VALID_KINDS.has(rawKind as JournalKind) ? (rawKind as JournalKind) : "all";
  const upstream = new Headers();
  const data = await loadOr404<JournalsBoardResponse>(
    listPath("/api/site/agri/journals", {
      locale: locale === "en" ? "en" : null,
      kind: kind === "all" ? null : kind,
    }),
    { responseHeaders: upstream, signal: request.signal },
  );
  return cachedPage(60, { data }, upstream);
}

export function meta({ location }: { location: { pathname: string } }) {
  const locale = localeOf(location.pathname);
  const t = translator(locale);
  const title = t("农科顶刊与科研院所活跃榜", "Agri-Science Journals & Institutes Leaderboard");
  const description = t(
    "查看农科期刊、预印本平台及科研院所近 30 天的产出、平均评分与精选率。",
    "Compare 30-day output, average AI scores and selection rates across agricultural journals, preprint servers and research institutes.",
  );
  return pageMeta({
    locale,
    title: titled(title),
    description,
    path: "/journals",
    jsonLd: [breadcrumbLd([{ name: SITE.name, path: "/" }, { name: L("顶刊与院所榜", "Journals & Institutes"), path: "/journals" }], locale)],
  });
}

const BACK = { to: "/more", label: L("我的", "Me") };

const KIND_LABELS: Record<Exclude<JournalKind, "all">, { zh: string; en: string }> = {
  journal: L("学术期刊", "Journal"),
  institute: L("院所/部委", "Institute"),
  preprint: L("预印本", "Preprint"),
  media: L("装备/产业", "Media"),
};

export default function JournalsPage() {
  const { data } = useLoaderData<typeof loader>();
  const locale = useLocale();
  const t = useT();
  const nav = useNavigation();
  const pending = nav.state !== "idle";

  const kindTo = (kind: JournalKind) => localizePath(listPath("/journals", { kind: kind === "all" ? null : kind }), locale);
  const tabs: TabItem[] = [
    { key: "all", label: `${t("全部", "All")} (${data.kinds.all})`, to: kindTo("all"), prefetchOnPress: true },
    { key: "journal", label: `${t("学术期刊", "Journals")} (${data.kinds.journal})`, to: kindTo("journal"), prefetchOnPress: true },
    { key: "institute", label: `${t("科研院所与部委", "Institutes")} (${data.kinds.institute})`, to: kindTo("institute"), prefetchOnPress: true },
    { key: "preprint", label: `${t("预印本", "Preprints")} (${data.kinds.preprint})`, to: kindTo("preprint"), prefetchOnPress: true },
    { key: "media", label: `${t("农机与产业媒体", "Industry Media")} (${data.kinds.media})`, to: kindTo("media"), prefetchOnPress: true },
  ];

  return (
    <div className="pb-12">
      <PhoneBar back={BACK} title={t("顶刊与院所榜", "Journals")} />
      <header className="pb-4 pt-3 lg:pt-1">
        <Kicker>{t("信源实测排行", "SOURCE LEADERBOARD")}</Kicker>
        <h1 data-page-title="" className="mt-2.5 text-ui-title-4 font-semibold leading-[1.3] text-ink">
          {t("农科顶刊、预印本与科研院所活跃榜", "Agricultural Journals & Research Institutes")}
        </h1>
        <p className="mt-2 max-w-[46em] text-ui-body-sm leading-[1.75] text-ink-3">
          {t(
            "依据最近 30 天实际抓回并评分的公开数据排序，透明展示各顶刊与院所源的精选转化率、AI 平均分、最新代表成果与站内全文可用情况。",
            "Ranked dynamically from live collected articles by top-pick yield, average AI score, and full-text availability.",
          )}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="card px-4 py-3">
            <dt className="text-ui-caption text-ink-4">{t("无连续失败 / 已启用", "No current failures / Enabled")}</dt>
            <dd className="num mt-1 text-ui-heading-lg font-semibold text-ink">
              {data.summary.healthyCount}/{data.summary.sourceCount}
            </dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-ui-caption text-ink-4">{t("支持正文/译文", "Full-text enabled")}</dt>
            <dd className="num mt-1 text-ui-heading-lg font-semibold text-accent">{formatCount(data.summary.fulltextCount, locale)}</dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-ui-caption text-ink-4">{t("近 30 天入池", "30d published")}</dt>
            <dd className="num mt-1 text-ui-heading-lg font-semibold text-ink">{formatCount(data.summary.recent30dItems, locale)}</dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-ui-caption text-ink-4">{t("累计精选数", "Selected total")}</dt>
            <dd className="num mt-1 text-ui-heading-lg font-semibold text-ink">{formatCount(data.summary.selectedCount, locale)}</dd>
          </div>
        </dl>
      </header>

      <div className="mt-3 border-b border-line pb-3">
        <PillTabs items={tabs} active={data.activeKind} layoutId="journals-kind" label={t("信源类型", "Source kind")} />
      </div>

      <div className={`mt-4 space-y-2.5 transition-opacity ${pending ? "opacity-60" : ""}`}>
        {data.sources.length === 0 ? (
          <EmptyState title={t("暂无符合条件的信源", "No matching sources yet")} />
        ) : (
          data.sources.map((src, idx) => {
            const pickRate = src.totalCount > 0 ? Math.round((src.selectedCount / src.totalCount) * 100) : 0;
            const kindLabel = KIND_LABELS[src.categoryKind];
            return (
              <div key={src.id} className="card card-hover px-4 py-3.5 sm:px-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className={`mono w-6 shrink-0 text-ui-body-sm font-bold tabular-nums ${idx < 3 ? "text-accent" : "text-ink-4"}`}>
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <SourceAvatar id={src.id} name={src.name} iconUrl={src.iconUrl} size={22} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="min-w-0 text-ui-body-sm-plus font-semibold text-ink [overflow-wrap:anywhere]">{src.name}</span>
                      <Badge tone="neutral">{t(kindLabel.zh, kindLabel.en)}</Badge>
                      {src.siteFulltext && <Badge tone="accent">{t("含正文/译文", "Full text")}</Badge>}
                      <span
                        title={src.failCount === 0 ? t("采集正常", "Healthy") : t("退避重试中", "Retrying")}
                        className={`size-1.5 rounded-full ${src.failCount === 0 ? "bg-ok" : "bg-amber"}`}
                      />
                    </div>
                  </div>
                  <div className="mono flex w-full flex-wrap items-center gap-x-4 gap-y-1 text-ui-caption-lg tabular-nums text-ink-3 md:w-auto">
                    <span>{t("近30天", "30d")} <strong className="text-ink">{src.recent30dCount}</strong></span>
                    <span>{t("精选", "Picks")} <strong className="text-accent">{src.selectedCount}</strong> ({pickRate}%)</span>
                    {src.avgScore !== null && (
                      <span>{t("均分", "Avg")} <strong className="text-ink">{src.avgScore}</strong></span>
                    )}
                  </div>
                </div>
                {src.latestItem && (
                  <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-line-soft pt-2 text-ui-label">
                    <Link viewTransition to={`/items/${src.latestItem.id}`} className="min-w-0 truncate text-ink-2 transition-colors hover:text-accent">
                      {t("代表成果：", "Top highlight: ")}
                      {src.latestItem.title}
                    </Link>
                    <div className="flex shrink-0 items-center gap-2">
                      <ScoreLabel score={src.latestItem.score} compact />
                      <span className="text-ui-caption text-ink-4">{relativeTime(src.latestItem.at, Date.now(), locale)}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
