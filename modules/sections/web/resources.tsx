import { useLoaderData, useNavigation } from "react-router";
import { SITE } from "@aihot/site";
import { IconArrowUpRight } from "@aihot/web/components/icons";
import { PhoneBar } from "@aihot/web/components/shell/PhoneBar";
import type { Screen } from "@aihot/web/components/shell/screens";
import { Badge } from "@aihot/web/components/ui/Badge";
import { EmptyState } from "@aihot/web/components/ui/Page";
import { Kicker } from "@aihot/web/components/ui/Kicker";
import { PillTabs, type TabItem } from "@aihot/web/components/ui/Tabs";
import { DayList } from "@aihot/web/features/feed/DayList";
import { cachedPage, loadOr404, pagePathname } from "@aihot/web/lib/api.server";
import { L, localeOf, localizePath, translator, useLocale, useT } from "@aihot/web/lib/i18n";
import { pageReuse } from "@aihot/web/lib/page-reuse";
import { breadcrumbLd, listPath, pageMeta, titled } from "@aihot/web/lib/seo";
import type { ResourceKind, ResourcesBoardResponse } from "../agri-types.ts";

export const handle: Screen = { home: "me", name: L("开放资源", "Open Resources") };
export { pageHeaders as headers } from "@aihot/web/lib/api.server";
export const { clientLoader, shouldRevalidate } = pageReuse<typeof loader>();

const VALID_KINDS = new Set<ResourceKind>(["all", "dataset", "equipment", "policy"]);

export async function loader({ request }: { request: Request }) {
  const locale = localeOf(pagePathname(request));
  const rawKind = new URL(request.url).searchParams.get("kind")?.trim() ?? "all";
  const kind: ResourceKind = VALID_KINDS.has(rawKind as ResourceKind) ? (rawKind as ResourceKind) : "all";
  const upstream = new Headers();
  const data = await loadOr404<ResourcesBoardResponse>(
    listPath("/api/site/agri/resources", {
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
  const title = t("农科开放数据集、智能装备与官方审批索引", "Open Agri Datasets, Smart Gear & Official Portals");
  const description = t(
    "汇集开源作物基因组与农业大模型数据集、无人农机新品与科研院所/部委生物安全审批直达入口。",
    "Curated open crop datasets, agricultural foundation models, smart machinery launches, and official biosafety portals.",
  );
  return pageMeta({
    locale,
    title: titled(title),
    description,
    path: "/resources",
    jsonLd: [breadcrumbLd([{ name: SITE.name, path: "/" }, { name: L("开放资源", "Open Resources"), path: "/resources" }], locale)],
  });
}

const BACK = { to: "/more", label: L("我的", "Me") };

export default function ResourcesPage() {
  const { data } = useLoaderData<typeof loader>();
  const locale = useLocale();
  const t = useT();
  const nav = useNavigation();
  const pending = nav.state !== "idle";

  const kindTo = (kind: ResourceKind) => localizePath(listPath("/resources", { kind: kind === "all" ? null : kind }), locale);
  const tabs: TabItem[] = [
    { key: "all", label: `${t("全部", "All")} (${data.counts.all})`, to: kindTo("all"), prefetchOnPress: true },
    { key: "dataset", label: `${t("数据集与模型", "Datasets & AI")} (${data.counts.dataset})`, to: kindTo("dataset"), prefetchOnPress: true },
    { key: "equipment", label: `${t("装备与产品", "Equipment")} (${data.counts.equipment})`, to: kindTo("equipment"), prefetchOnPress: true },
    { key: "policy", label: `${t("政策与审批", "Policy & Biosafety")} (${data.counts.policy})`, to: kindTo("policy"), prefetchOnPress: true },
  ];

  return (
    <div className="pb-12">
      <PhoneBar back={BACK} title={t("开放资源", "Resources")} />
      <header className="pb-4 pt-3 lg:pt-1">
        <Kicker>{t("科研与产业工具箱", "OPEN AGRI TOOLKIT")}</Kicker>
        <h1 data-page-title="" className="mt-2.5 text-ui-title-4 font-semibold leading-[1.3] text-ink">
          {t("农科开放数据集、智能装备与官媒审批索引", "Open Datasets, Smart Equipment & Official Portals")}
        </h1>
        <p className="mt-2 max-w-[46em] text-ui-body-sm leading-[1.75] text-ink-3">
          {t(
            "集中展示已核验可直连的一手农科院所/审批入口，以及最新收录的农业开源数据集、生信工具、无人农机与基因编辑安全公告。",
            "Direct verified access to public agricultural research portals alongside newly indexed open datasets, smart machinery, and biosafety notices.",
          )}
        </p>
      </header>

      <div className="border-b border-line pb-3">
        <PillTabs items={tabs} active={data.activeKind} layoutId="resources-kind" label={t("资源分类", "Resource filter")} />
      </div>

      <section className="mt-6" aria-label={t("已核验直达入口", "Verified official portals")}>
        <h2 className="mb-3 text-ui-body font-semibold text-ink">{t("已核验一手官方与开放入口", "Verified Official & Open Portals")}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {data.portals.map((portal) => (
            <a
              key={portal.id}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card card-hover group flex flex-col justify-between p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="text-ui-body-sm-plus font-semibold text-ink transition-colors group-hover:text-accent">
                    {locale === "en" ? portal.nameEn : portal.name}
                  </div>
                  <IconArrowUpRight size={15} className="mt-0.5 shrink-0 text-ink-4 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                </div>
                <p className="mt-1.5 text-ui-label leading-[1.65] text-ink-3">
                  {locale === "en" ? portal.summaryEn : portal.summary}
                </p>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge tone="accent">{locale === "en" ? portal.accessEn : portal.access}</Badge>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className={`mt-8 transition-opacity ${pending ? "opacity-60" : ""}`} aria-label={t("近期收录资源", "Recent indexed items")}>
        <h2 className="mb-2 text-ui-body font-semibold text-ink">{t("近期数据集、装备新品与审批动态", "Recent Datasets, Equipment & Policy Notices")}</h2>
        {data.items.length > 0 ? (
          <DayList items={data.items} tagTopics={data.tagTopics} />
        ) : (
          <EmptyState title={t("该分类暂无新收录", "No items in this category yet")} />
        )}
      </section>
    </div>
  );
}
