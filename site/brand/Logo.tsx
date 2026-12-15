// AgriBioHot（智农生科热点）品牌字标与新芽/双螺旋徽标：
// Wordmark 绘制叶片新芽与 DNA 双螺旋交织的几何徽标 + 站名（size 为像素高度），RingMark 为加载与状态环。
import { SITE } from "../site.ts";

export function Wordmark({ size = 24, className = "", title = SITE.name }: { size?: number; className?: string; title?: string }) {
  const iconSize = Math.round(size * 0.96);
  return (
    <span
      className={`inline-flex items-center gap-[0.34em] font-black leading-none tracking-[-0.03em] ${className}`}
      style={{ fontSize: Math.round(size * 0.9) }}
      aria-label={title}
      role="img"
    >
      <svg
        viewBox="0 0 28 28"
        width={iconSize}
        height={iconSize}
        className="shrink-0 text-accent"
        aria-hidden="true"
      >
        {/* 叶片外廓（智慧农业与植物科学） */}
        <path
          d="M23.5 4.5C14.2 4.5 6.5 11.2 5.2 21.2c-.1.9.7 1.7 1.6 1.6 10-1.3 16.7-9 16.7-18.3Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* 叶脉与 DNA 螺旋交汇弧线（现代生物科学与基因工程） */}
        <path
          d="M7 21C11.5 16.5 15.8 12.2 22 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M10.2 11.8c3.2-.4 6.4 2.8 6 6M14.2 7.8c3.2-.4 6.4 2.8 6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="22" cy="6" r="1.9" fill="currentColor" />
      </svg>
      <span aria-hidden="true">{SITE.name}</span>
    </span>
  );
}

/** A ring with a botanical sprout-helix node; spinning, it is the loader. */
export function RingMark({ className = "", spinning = false }: { className?: string; spinning?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g style={spinning ? { transformOrigin: "12px 12px", animation: "spin-slow 1.1s linear infinite" } : undefined}>
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="40 16"
        />
      </g>
      <path
        d="M15.2 8.8C11.8 8.8 9 11.4 8.8 15.2c3.8-.2 6.4-3 6.4-6.4Z"
        fill="currentColor"
      />
    </svg>
  );
}
