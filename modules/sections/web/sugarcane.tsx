import { useLoaderData, useNavigation } from "react-router";
import { SITE } from "@aihot/site";
import { PhoneBar } from "@aihot/web/components/shell/PhoneBar";
import type { Screen } from "@aihot/web/components/shell/screens";
import { EmptyState } from "@aihot/web/components/ui/Page";
import { Kicker } from "@aihot/web/components/ui/Kicker";
import { PillTabs, type TabItem } from "@aihot/web/components/ui/Tabs";
import { SourceAvatar } from "@aihot/web/components/ui/SourceAvatar";
import { DayList } from "@aihot/web/features/feed/DayList";
import { cachedPage, loadOr404, pagePathname } from "@aihot/web/lib/api.server";
import { formatCount, relativeTime } from "@aihot/web/lib/format";
import { L, localeOf, localizePath, translator, useLocale, useT } from "@aihot/web/lib/i18n";
import { pageReuse } from "@aihot/web/lib/page-reuse";
import { breadcrumbLd, listPath, pageMeta, titled } from "@aihot/web/lib/seo";
import type { SugarcaneBoardResponse, SugarcaneLane } from "../agri-types.ts";

export const handle: Screen = { home: "me", name: L("甘蔗专版", "Sugarcane") };
export { pageHeaders as headers } from "@aihot/web/lib/api.server";
export const { clientLoader, shouldRevalidate } = pageReuse<typeof loader>();

const VALID_LANES = new Set<SugarcaneLane>(["all", "breeding", "machinery", "market"]);

export async function loader({ request }: { request: Request }) {
  const locale = localeOf(pagePathname(request));
  const rawLane = new URL(request.url).searchParams.get("lane")?.trim() ?? "all";
  const lane: SugarcaneLane = VALID_LANES.has(rawLane as SugarcaneLane) ? (rawLane as SugarcaneLane) : "all";
  const upstream = new Headers();
  const data = await loadOr404<SugarcaneBoardResponse>(
    listPath("/api/site/agri/sugarcane", {
      locale: locale === "en" ? "en" : null,
      lane: lane === "all" ? null : lane,
    }),
    { responseHeaders: upstream, signal: request.signal },
  );
  return cachedPage(60, { data }, upstream);
}

export function meta({ location }: { location: { pathname: string } }) {
  const locale = localeOf(location.pathname);
  const t = translator(locale);
  const title = t("甘蔗全产业链专版：育种、农机与产区行情", "Sugarcane Vertical: Breeding, Machinery & Market");
  const description = t(
    "专项追踪中国云南/广西、巴西、印度甘蔗科研育种论文、收割装备与全球糖业供需政策。",
    "Tracking sugarcane genomics, harvesting robotics, and global sugar output across China, Brazil, and India.",
  );
  return pageMeta({
    locale,
    title: titled(title),
    description,
    path: "/sugarcane",
    jsonLd: [breadcrumbLd([{ name: SITE.name, path: "/" }, { name: L("甘蔗专版", "Sugarcane"), path: "/sugarcane" }], locale)],
  });
}

const BACK = { to: "/more", label: L("我的", "Me") };

export default function SugarcanePage() {
  const { data } = useLoaderData<typeof loader>();
  const locale = useLocale();
  const t = useT();
  const nav = useNavigation();
  const pending = nav.state !== "idle";

  const laneTo = (lane: SugarcaneLane) => localizePath(listPath("/sugarcane", { lane: lane === "all" ? null : lane }), locale);
  const tabs: TabItem[] = [
    { key: "all", label: `${t("全部", "All")} (${data.lanes.all})`, to: laneTo("all"), prefetchOnPress: true },
    { key: "breeding", label: `${t("育种与基因组", "Breeding")} (${data.lanes.breeding})`, to: laneTo("breeding"), prefetchOnPress: true },
    { key: "machinery", label: `${t("农机与工艺", "Machinery")} (${data.lanes.machinery})`, to: laneTo("machinery"), prefetchOnPress: true },
    { key: "market", label: `${t("产区与政策", "Market")} (${data.lanes.market})`, to: laneTo("market"), prefetchOnPress: true },
  ];

  return (
    <div className="pb-12">
      <PhoneBar back={BACK} title={t("甘蔗专版", "Sugarcane")} />
      <header className="pb-4 pt-3 lg:pt-1">
        <Kicker>{t("智慧农业专项", "SMART AG VERTICAL")}</Kicker>
        <h1 data-page-title="" className="mt-2.5 text-ui-title-4 font-semibold leading-[1.3] text-ink">
          {t("甘蔗全产业链科研与产业雷达", "Sugarcane Research & Industry Radar")}
        </h1>
        <p className="mt-2 max-w-[46em] text-ui-body-sm leading-[1.75] text-ink-3">
          {t(
            "汇总广西/云南糖料蔗科研所、ICAR-SBI、Springer Sugar Tech、arXiv 与巴西/印度主产区一线情报，按科研育种、收获农机与产区供需三条主线聚合。",
            "Aggregating breeding breakthroughs, field mechanization, and regional sugar market signals across China, Brazil, and India.",
          )}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="card px-4 py-3">
            <dt className="text-ui-caption text-ink-4">{t("专题收录", "Total tracked")}</dt>
            <dd className="num mt-1 text-ui-heading-lg font-semibold text-ink">{formatCount(data.summary.totalCount, locale)}</dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-ui-caption text-ink-4">{t("首页精选", "Top picks")}</dt>
            <dd className="num mt-1 text-ui-heading-lg font-semibold text-accent">{formatCount(data.summary.selectedCount, locale)}</dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-ui-caption text-ink-4">{t("近 7 天新增", "Last 7 days")}</dt>
            <dd className="num mt-1 text-ui-heading-lg font-semibold text-ink">{formatCount(data.summary.recent7dCount, locale)}</dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-ui-caption text-ink-4">{t("专属信源", "Dedicated feeds")}</dt>
            <dd className="num mt-1 text-ui-heading-lg font-semibold text-ink">{formatCount(data.summary.sourceCount, locale)}</dd>
          </div>
        </dl>
      </header>

      <section className="mt-2" aria-label={t("核心甘蔗信源", "Sugarcane sources")}>
        <div className="mb-2 text-ui-caption font-semibold text-ink-3">{t("在采甘蔗核心信源", "Active Sugarcane Feeds")}</div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {data.sources.map((src) => (
            <div key={src.id} className="card flex min-w-0 items-center gap-2.5 px-3 py-2.5">
              <SourceAvatar id={src.id} name={src.name} iconUrl={src.iconUrl} size={22} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-ui-label font-medium text-ink">{src.name}</div>
                <div className="mono mt-0.5 flex items-center gap-2 text-ui-caption-sm text-ink-4">
                  <span>{src.totalCount} {t("篇", "items")}</span>
                  {src.avgScore !== null && <span>· {t("均分", "avg")} {src.avgScore}</span>}
                  {src.latestAt && <span>· {relativeTime(src.latestAt, Date.now(), locale)}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 border-b border-line pb-3">
        <PillTabs items={tabs} active={data.activeLane} layoutId="sugarcane-lane" label={t("专题切片", "Sugarcane lanes")} />
      </div>

      <div className={`mt-4 transition-opacity ${pending ? "opacity-60" : ""}`}>
        {data.items.length > 0 ? (
          <DayList items={data.items} tagTopics={data.tagTopics} />
        ) : (
          <EmptyState title={t("该切面暂无动态", "No updates in this lane yet")}>
            {t("可先切换至“全部”查看所有甘蔗科研与产区最新收录。", "Switch back to All to inspect every sugarcane report.")}
          </EmptyState>
        )}
      </div>
    </div>
  );
}
