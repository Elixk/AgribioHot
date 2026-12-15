import { SECTIONS } from "@aihot/industry/sections";
import { IconArrowRight } from "@aihot/web/components/icons";
import { IntentLink } from "@aihot/web/components/ui/IntentLink";
import { useLocale, useT } from "@aihot/web/lib/i18n";

export default function HomeSectionBar() {
  const locale = useLocale();
  const t = useT();
  if (SECTIONS.length === 0) return null;

  return (
    <nav
      aria-label={t("核心区块", "Core Sections")}
      className="mb-4 mt-3 flex items-start gap-2 border-b border-line-soft pb-3 lg:mt-0"
    >
      <div className="scrollbar-none flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto lg:flex-wrap lg:overflow-visible">
        {SECTIONS.map((sec) => (
          <IntentLink
            key={sec.slug}
            viewTransition
            to={`/sections/${sec.slug}`}
            className="group inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-ui-caption-lg font-medium text-ink-2 transition-colors hover:border-line-strong hover:text-accent active:bg-bg-sunk touch:h-11"
          >
            <span className="mono tabular-nums text-ui-caption-sm font-semibold text-accent">
              {sec.code}
            </span>
            <span className="whitespace-nowrap">
              {locale === "en" ? sec.nameEn : sec.name}
            </span>
          </IntentLink>
        ))}
      </div>
      <IntentLink
        viewTransition
        to="/sections"
        className="group inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-ui-caption-lg font-medium text-ink-3 transition-colors hover:text-accent touch:h-11"
      >
        <span>{t("全部区块", "All Sections")}</span>
        <IconArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
      </IntentLink>
    </nav>
  );
}
