"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Season } from "@/lib/types";
import { useLocale } from "@/i18n/locale-context";
import { seasonSlug } from "@/lib/stats";

const PAD = { top: 20, right: 16, bottom: 32, left: 36 };

/** League finish per season. Position 1 sits at the top; title seasons get a gold marker. */
export function PositionChart({ seasons }: { seasons: Season[] }) {
  const { t, href } = useLocale();
  const ordinal = t.common.ordinal;
  const data = useMemo(() => seasons.filter((s) => s.leaguePosition != null).sort((a, b) => a.startYear - b.startYear), [seasons]);
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  // Draw in real pixels so labels stay readable on phones instead of shrinking with a fixed viewBox.
  const [W, setW] = useState(960);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(280, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = W < 600 ? 220 : 300;

  if (data.length < 2) return null;

  const maxPos = Math.max(...data.map((d) => d.leaguePosition as number));
  const yMax = Math.max(maxPos, 4);
  const x0 = data[0].startYear;
  const x1 = data[data.length - 1].startYear;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (year: number) => PAD.left + ((year - x0) / (x1 - x0)) * innerW;
  const y = (pos: number) => PAD.top + ((pos - 1) / (yMax - 1)) * innerH;

  const path = data.map((d, i) => `${i ? "L" : "M"}${x(d.startYear).toFixed(1)},${y(d.leaguePosition as number).toFixed(1)}`).join(" ");
  const area = `${path} L${x(x1)},${PAD.top + innerH} L${x(x0)},${PAD.top + innerH} Z`;
  const decades = [];
  const step = W < 600 ? 20 : 10;
  for (let d = Math.ceil(x0 / step) * step; d <= x1; d += step) decades.push(d);
  const yTicks = [1, ...Array.from({ length: Math.floor(yMax / 3) }, (_, i) => (i + 1) * 3).filter((t) => t <= yMax)];

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const year = Math.round(x0 + ((px - PAD.left) / innerW) * (x1 - x0));
    const idx = data.findIndex((d) => d.startYear === Math.min(Math.max(year, x0), x1));
    setHover(idx >= 0 ? idx : null);
  };

  const h = hover != null ? data[hover] : null;
  const hx = h ? (x(h.startYear) / W) * 100 : 0;

  return (
    <figure className="card p-4 sm:p-6">
      <figcaption className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-white">{t.chart.title(data[0].label, data[data.length - 1].label)}</div>
          <div className="text-xs text-muted">{t.chart.subtitle}</div>
        </div>
        <div className="flex items-center gap-2 text-xs text-soft">
          <span className="h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-panel" aria-hidden="true" /> {t.chart.legend}
        </div>
      </figcaption>
      <div className="relative" ref={boxRef} dir="ltr">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={t.chart.aria(data.length)}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id="posArea" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#e0101e" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#e0101e" stopOpacity="0" />
            </linearGradient>
          </defs>
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#2a2a32" strokeDasharray={t === 1 ? undefined : "2 4"} />
              <text x={PAD.left - 10} y={y(t) + 4} textAnchor="end" className="fill-muted text-[12px]">
                {ordinal(t)}
              </text>
            </g>
          ))}
          {decades.map((d) => (
            <text key={d} x={x(d)} y={H - 8} textAnchor="middle" className="fill-muted text-[12px]">
              {d}
            </text>
          ))}
          <path d={area} fill="url(#posArea)" />
          <path d={path} fill="none" stroke="#e0101e" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {data
            .filter((d) => d.leaguePosition === 1)
            .map((d) => (
              <circle key={d.label} cx={x(d.startYear)} cy={y(1)} r={W < 600 ? 4 : 5} fill="#e8b64c" stroke="#141418" strokeWidth="2" />
            ))}
          {h && (
            <g pointerEvents="none">
              <line x1={x(h.startYear)} x2={x(h.startYear)} y1={PAD.top} y2={PAD.top + innerH} stroke="#ffffff" strokeOpacity="0.25" />
              <circle cx={x(h.startYear)} cy={y(h.leaguePosition as number)} r="6" fill="#fff" stroke="#e0101e" strokeWidth="2" />
            </g>
          )}
        </svg>
        {h && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-ink/95 px-3 py-2 text-xs shadow-xl"
            style={{ left: `clamp(60px, ${hx}%, calc(100% - 60px))` }}
          >
            <div className="font-semibold text-white">{h.label}</div>
            <div className="text-soft">{h.leaguePosition === 1 ? t.common.champions : t.common.finished(h.leaguePosition as number)}</div>
          </div>
        )}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-xs text-muted hover:text-soft">{t.chart.table}</summary>
        <div className="mt-3 grid grid-cols-3 gap-x-6 gap-y-1 sm:grid-cols-6" dir="ltr">
          {data.map((d) => (
            <Link key={d.label} href={href(`/seasons/${seasonSlug(d.label)}`)} className="flex justify-between gap-2 text-soft hover:text-white">
              <span>{d.label}</span>
              <span className="tabular-nums text-muted">{d.leaguePosition}</span>
            </Link>
          ))}
        </div>
      </details>
    </figure>
  );
}
