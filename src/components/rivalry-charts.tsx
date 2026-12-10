"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RivalryMatch } from "@/lib/types";
import { COMPETITION_LABEL, formatMatchDate, type HeadToHead, matchYear, outcome, scoreline } from "@/lib/rivalries";

const RED = "#e0101e";
const DRAW = "#6b6b78";
const RIVAL = "#1fa35c";
const SURFACE = "#141418";

export function Legend({ opponent }: { opponent: string }) {
  const item = (cls: string, label: string) => (
    <span className="flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-sm ${cls}`} aria-hidden="true" />
      {label}
    </span>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-soft">
      {item("bg-red-wac", "Wydad win")}
      {item("bg-draw", "Draw")}
      {item("bg-rival", `${opponent} win`)}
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
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.record.played), 1);
  const h = hover != null ? data[hover] : null;
  return (
    <figure className="card p-4 sm:p-6">
      <figcaption className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-white">Results by decade, all competitions</div>
          <div className="text-xs text-muted">Hover or tap a decade for the numbers.</div>
        </div>
        <Legend opponent={opponent} />
      </figcaption>
      <div className="relative">
        <div className="flex h-56 items-end gap-2 sm:gap-4" role="img" aria-label={`Stacked columns of derby results per decade against ${opponent}.`}>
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
                aria-label={`${d.decade}s: ${r.wins} Wydad wins, ${r.draws} draws, ${r.losses} ${opponent} wins`}
              >
                <span className={`mb-1.5 text-xs tabular-nums ${hover === i ? "text-white" : "text-muted"}`}>{r.played}</span>
                <div className={`flex w-full max-w-14 flex-col-reverse overflow-hidden rounded-t-[4px] transition-opacity ${hover != null && hover !== i ? "opacity-50" : ""}`} style={{ height: `${(r.played / max) * 100}%` }}>
                  <div style={{ height: `${(r.wins / r.played) * 100}%`, background: RED }} />
                  <div style={{ height: `${(r.draws / r.played) * 100}%`, background: DRAW, borderBottom: r.wins ? `2px solid ${SURFACE}` : undefined }} />
                  <div style={{ height: `${(r.losses / r.played) * 100}%`, background: RIVAL, borderBottom: `2px solid ${SURFACE}` }} />
                </div>
                <span className="mt-2 text-[11px] text-muted">
                  <span className="hidden sm:inline">{d.decade}s</span>
                  <span className="sm:hidden">’{String(d.decade).slice(2)}</span>
                </span>
              </button>
            );
          })}
        </div>
        {h && (
          <div className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-ink/95 px-3 py-2 text-xs shadow-xl">
            <div className="font-semibold text-white">
              {h.decade}s · {h.record.played} meetings
            </div>
            <div className="text-soft">
              Wydad {h.record.wins} · Draws {h.record.draws} · {opponent} {h.record.losses}
            </div>
            <div className="text-muted">
              Goals {h.record.goalsFor}–{h.record.goalsAgainst}
            </div>
          </div>
        )}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-xs text-muted hover:text-soft">Show as table</summary>
        <table className="mt-3 w-full text-left text-soft">
          <thead className="text-xs text-muted">
            <tr>
              <th className="py-1 font-medium">Decade</th>
              <th className="font-medium">P</th>
              <th className="font-medium">Wydad</th>
              <th className="font-medium">D</th>
              <th className="font-medium">{opponent}</th>
              <th className="font-medium">Goals</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {data.map((d) => (
              <tr key={d.decade} className="border-t border-line/60">
                <td className="py-1">{d.decade}s</td>
                <td>{d.record.played}</td>
                <td>{d.record.wins}</td>
                <td>{d.record.draws}</td>
                <td>{d.record.losses}</td>
                <td>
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
        <div className="text-sm font-semibold text-white">Running balance of wins, meeting by meeting</div>
        <div className="text-xs text-muted">
          Up one for each Wydad win, down one for each {opponent} win. Above the line means Wydad were ahead at that point.
        </div>
      </figcaption>
      <div className="relative" ref={box}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={`Line chart of the running balance of wins over ${n} meetings. It ends at ${last.balance > 0 ? "+" : ""}${last.balance}.`}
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
            Today: {last.balance > 0 ? `Wydad +${last.balance}` : last.balance < 0 ? `${opponentShort} +${-last.balance}` : "level"}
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
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-ink/95 px-3 py-2 text-xs shadow-xl"
            style={{ left: `clamp(90px, ${(x(h.index) / W) * 100}%, calc(100% - 90px))` }}
          >
            <div className="font-semibold text-white">{scoreline(h.match, opponentShort)}</div>
            <div className="text-soft">
              {formatMatchDate(h.match)} · {COMPETITION_LABEL[h.match.competition]}
            </div>
            <div className="text-muted">
              Meeting {h.index + 1} · balance {h.balance > 0 ? `+${h.balance}` : h.balance}
            </div>
          </div>
        )}
      </div>
    </figure>
  );
}

export function FormStrip({ matches, opponentShort }: { matches: RivalryMatch[]; opponentShort: string }) {
  const tone = { W: "bg-red-wac text-white", D: "bg-draw text-white", L: "bg-rival text-white" } as const;
  const word = { W: "Wydad win", D: "Draw", L: `${opponentShort} win` } as const;
  return (
    <ol className="flex flex-wrap gap-1.5" aria-label="Last ten meetings, oldest first">
      {matches.map((m, i) => {
        const o = outcome(m);
        return (
          <li key={i} className="group relative">
            <span
              tabIndex={0}
              className={`focus-ring grid h-9 w-9 place-items-center rounded-lg text-sm font-semibold ${tone[o]}`}
              aria-label={`${word[o]}: ${scoreline(m, opponentShort)}, ${formatMatchDate(m)}`}
            >
              {o === "L" ? opponentShort[0] : o}
            </span>
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-ink/95 px-2.5 py-1.5 text-xs text-soft shadow-xl group-hover:block group-focus-within:block">
              <span className="font-semibold text-white">{scoreline(m, opponentShort)}</span>
              <br />
              {formatMatchDate(m)} · {COMPETITION_LABEL[m.competition]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
