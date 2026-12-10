"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RivalryMatch } from "@/lib/types";
import { dir } from "@/i18n/config";
import { useLocale } from "@/i18n/locale-context";
import { matchDate, scoreline } from "@/i18n/sport";
import { type HeadToHead, matchYear, outcome } from "@/lib/rivalries";

const RED = "#e0101e";
const DRAW = "#6b6b78";
const RIVAL = "#1fa35c";
const SURFACE = "#141418";

export function Legend({ opponent }: { opponent: string }) {
  const t = useLocale().t.rivalry;
  const item = (cls: string, label: string) => (
    <span className="flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-sm ${cls}`} aria-hidden="true" />
      {label}
    </span>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-soft">
      {item("bg-red-wac", t.wydadWin)}
      {item("bg-draw", t.draw)}
      {item("bg-rival", t.opponentWin(opponent))}
    </div>
  );
}

function useWidth(initial = 960) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** Wins, draws and losses per decade as stacked columns, Wydad wins at the base. */
export function DecadeResults({ data, opponent }: { data: { decade: number; record: HeadToHead }[]; opponent: string }) {
  const { locale, t: all } = useLocale();
  const t = all.rivalry;
  const decade = all.common.decade;
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.record.played), 1);
  const h = hover != null ? data[hover] : null;
  return (
    <figure className="card p-4 sm:p-6">
      <figcaption className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-white">{t.decadeChartTitle}</div>
          <div className="text-xs text-muted">{t.decadeChartHint}</div>
        </div>
        <Legend opponent={opponent} />
      </figcaption>
      <div className="relative" dir="ltr">
        <div className="flex h-56 items-end gap-2 sm:gap-4" role="img" aria-label={t.decadeChartAria(opponent)}>
          {data.map((d, i) => {
            const r = d.record;
            return (
              <button
                key={d.decade}
                type="button"
                className="focus-ring group relative flex h-full flex-1 flex-col items-center justify-end rounded"
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onClick={() => setHover(i)}
                aria-label={t.decadeAria(decade(d.decade), r.wins, r.draws, r.losses, opponent)}
              >
                <span className={`mb-1.5 text-xs tabular-nums ${hover === i ? "text-white" : "text-muted"}`}>{r.played}</span>
                <div className={`flex w-full max-w-14 flex-col-reverse overflow-hidden rounded-t-[4px] transition-opacity ${hover != null && hover !== i ? "opacity-50" : ""}`} style={{ height: `${(r.played / max) * 100}%` }}>
                  <div style={{ height: `${(r.wins / r.played) * 100}%`, background: RED }} />
                  <div style={{ height: `${(r.draws / r.played) * 100}%`, background: DRAW, borderBottom: r.wins ? `2px solid ${SURFACE}` : undefined }} />
                  <div style={{ height: `${(r.losses / r.played) * 100}%`, background: RIVAL, borderBottom: `2px solid ${SURFACE}` }} />
                </div>
                <span className="mt-2 text-[11px] text-muted">
                  <span className="hidden sm:inline">{decade(d.decade)}</span>
                  <span className="sm:hidden">’{String(d.decade).slice(2)}</span>
                </span>
              </button>
            );
          })}
        </div>
        {h && (
          <div
            className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-ink/95 px-3 py-2 text-start text-xs shadow-xl"
            dir={dir(locale)}
          >
            <div className="font-semibold text-white">
              {decade(h.decade)} · {t.meetings(h.record.played)}
            </div>
            <div className="text-soft">{t.tally(h.record.wins, h.record.draws, h.record.losses, opponent)}</div>
            <div className="text-muted">{t.goals(h.record.goalsFor, h.record.goalsAgainst)}</div>
          </div>
        )}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-xs text-muted hover:text-soft">{t.showTable}</summary>
        <table className="mt-3 w-full text-start text-soft">
          <thead className="text-xs text-muted">
            <tr>
              <th className="py-1 text-start font-medium">{t.decade}</th>
              <th className="text-start font-medium">{t.p}</th>
              <th className="text-start font-medium">{t.wydad}</th>
              <th className="text-start font-medium">{t.d}</th>
              <th className="text-start font-medium">{opponent}</th>
              <th className="text-start font-medium">{t.goalsCol}</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {data.map((d) => (
              <tr key={d.decade} className="border-t border-line/60">
                <td className="py-1">{decade(d.decade)}</td>
                <td>{d.record.played}</td>
                <td>{d.record.wins}</td>
                <td>{d.record.draws}</td>
                <td>{d.record.losses}</td>
                <td dir="ltr" className="text-start">
                  {d.record.goalsFor}–{d.record.goalsAgainst}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

const PAD = { top: 18, right: 14, bottom: 30, left: 36 };

/** Running balance of wins: +1 for each Wydad win, −1 for each opponent win, flat on a draw. */
export function MomentumChart({ points, opponent, opponentShort }: { points: { index: number; balance: number; match: RivalryMatch }[]; opponent: string; opponentShort: string }) {
  const { locale, t: all } = useLocale();
  const t = all.rivalry;
  const [box, W] = useWidth();
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const H = W < 600 ? 220 : 280;
  const n = points.length;
  const lo = Math.min(0, ...points.map((p) => p.balance));
  const hi = Math.max(0, ...points.map((p) => p.balance));
  const span = Math.max(hi - lo, 4);
  const yMin = lo - span * 0.08;
  const yMax = hi + span * 0.08;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (i / Math.max(n - 1, 1)) * innerW;
  const y = (v: number) => PAD.top + ((yMax - v) / (yMax - yMin)) * innerH;

  const path = useMemo(() => points.map((p, i) => `${i ? "L" : "M"}${x(p.index).toFixed(1)},${y(p.balance).toFixed(1)}`).join(" "), [points, W]); // eslint-disable-line react-hooks/exhaustive-deps
  const ticks = useMemo(() => {
    const step = span > 12 ? 5 : 2;
    const out: number[] = [];
    for (let t = Math.ceil(yMin / step) * step; t <= yMax; t += step) out.push(t);
    return out;
  }, [span, yMin, yMax]);
  // Label the x axis with the year of the first meeting in each new decade.
  const decadeTicks = useMemo(() => {
    const seen = new Set<number>();
    const out: { i: number; label: string }[] = [];
    points.forEach((p) => {
      const y0 = matchYear(p.match);
      const d = Math.floor(y0 / 10) * 10;
      if (!seen.has(d)) {
        seen.add(d);
        out.push({ i: p.index, label: String(d) });
      }
    });
    // Drop labels that would sit on top of the previous one (the 1950s only have a handful of meetings).
    const minGap = W < 600 ? 56 : 44;
    const kept: typeof out = [];
    for (const t of out) if (!kept.length || x(t.i) - x(kept[kept.length - 1].i) >= minGap) kept.push(t);
    return kept;
  }, [points, W]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - PAD.left) / innerW) * (n - 1));
    setHover(Math.min(Math.max(i, 0), n - 1));
  };

  const h = hover != null ? points[hover] : null;
  const last = points[n - 1];
  const zeroY = y(0);

  return (
    <figure className="card p-4 sm:p-6">
      <figcaption className="mb-4">
        <div className="text-sm font-semibold text-white">{t.momentumTitle}</div>
        <div className="text-xs text-muted">{t.momentumHint(opponent)}</div>
      </figcaption>
      <div className="relative" ref={box} dir="ltr">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={t.momentumAria(n, `${last.balance > 0 ? "+" : ""}${last.balance}`)}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <clipPath id="above">
              <rect x="0" y="0" width={W} height={zeroY} />
            </clipPath>
            <clipPath id="below">
              <rect x="0" y={zeroY} width={W} height={H - zeroY} />
            </clipPath>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#2a2a32" strokeDasharray={t === 0 ? undefined : "2 4"} />
              <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" className="fill-muted text-[12px] tabular-nums">
                {t > 0 ? `+${t}` : t}
              </text>
            </g>
          ))}
          {decadeTicks.map((d) => (
            <text key={d.label} x={x(d.i)} y={H - 8} textAnchor="middle" className="fill-muted text-[12px]">
              {d.label}
            </text>
          ))}
          <path d={`${path} L${x(n - 1)},${zeroY} L${x(0)},${zeroY} Z`} fill={RED} fillOpacity="0.18" clipPath="url(#above)" />
          <path d={`${path} L${x(n - 1)},${zeroY} L${x(0)},${zeroY} Z`} fill={RIVAL} fillOpacity="0.18" clipPath="url(#below)" />
          <path d={path} fill="none" stroke={RED} strokeWidth="2" strokeLinejoin="round" clipPath="url(#above)" />
          <path d={path} fill="none" stroke={RIVAL} strokeWidth="2" strokeLinejoin="round" clipPath="url(#below)" />
          <text x={W - PAD.right} y={PAD.top + 4} textAnchor="end" className="fill-white text-[12px] font-semibold">
            {t.today(last.balance > 0 ? `${t.wydad} +${last.balance}` : last.balance < 0 ? `${opponentShort} +${-last.balance}` : t.level)}
          </text>
          {h && (
            <g pointerEvents="none">
              <line x1={x(h.index)} x2={x(h.index)} y1={PAD.top} y2={PAD.top + innerH} stroke="#fff" strokeOpacity="0.25" />
              <circle cx={x(h.index)} cy={y(h.balance)} r="5" fill="#fff" stroke={h.balance >= 0 ? RED : RIVAL} strokeWidth="2" />
            </g>
          )}
        </svg>
        {h && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-ink/95 px-3 py-2 text-start text-xs shadow-xl"
            dir={dir(locale)}
            style={{ left: `clamp(90px, ${(x(h.index) / W) * 100}%, calc(100% - 90px))` }}
          >
            <div className="font-semibold text-white">{scoreline(locale, h.match, opponentShort)}</div>
            <div className="text-soft">
              {matchDate(locale, h.match)} · {t.competition[h.match.competition]}
            </div>
            <div className="text-muted">{t.meetingBalance(h.index + 1, h.balance > 0 ? `+${h.balance}` : String(h.balance))}</div>
          </div>
        )}
      </div>
    </figure>
  );
}

export function FormStrip({ matches, opponentShort }: { matches: RivalryMatch[]; opponentShort: string }) {
  const { locale, t: all } = useLocale();
  const t = all.rivalry;
  const tone = { W: "bg-red-wac text-white", D: "bg-draw text-white", L: "bg-rival text-white" } as const;
  const word = { W: t.wydadWin, D: t.draw, L: t.opponentWin(opponentShort) } as const;
  // One letter per result: the winner's initial, or the first letter of "draw". Arabic drops the article "ال".
  const initial = (name: string) => name.replace(/^ال/, "").charAt(0).toUpperCase();
  const letter = { W: initial(t.wydad), D: initial(t.draw), L: initial(opponentShort) } as const;
  return (
    <ol className="flex flex-wrap gap-1.5" aria-label={t.last10Aria} dir="ltr">
      {matches.map((m, i) => {
        const o = outcome(m);
        return (
          <li key={i} className="group relative">
            <span
              tabIndex={0}
              className={`focus-ring grid h-9 w-9 place-items-center rounded-lg text-sm font-semibold ${tone[o]}`}
              aria-label={`${word[o]}: ${scoreline(locale, m, opponentShort)}, ${matchDate(locale, m)}`}
            >
              {letter[o]}
            </span>
            <span
              className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-ink/95 px-2.5 py-1.5 text-xs text-soft shadow-xl group-hover:block group-focus-within:block"
              dir={dir(locale)}
            >
              <span className="font-semibold text-white">{scoreline(locale, m, opponentShort)}</span>
              <br />
              {matchDate(locale, m)} · {t.competition[m.competition]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
