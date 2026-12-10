"use client";

import Link from "next/link";
import { useState } from "react";
import type { AwayMapGeometry } from "@/lib/away-map";
import { countryName } from "@/i18n";
import { useLocale } from "@/i18n/locale-context";

const RESULT_TONE = { W: "text-emerald-400", D: "text-soft", L: "text-red-glow" } as const;

/**
 * Away trips drawn as arcs from Casablanca. Hover, tap or tab to a city to see every visit.
 * The list beside the map carries the same data for screen readers and small screens.
 */
export function AwayMap({ geo, title, caption, showCampaign = true }: { geo: AwayMapGeometry; title: string; caption: string; showCampaign?: boolean }) {
  const { locale, t: all, href } = useLocale();
  const t = all.continental;
  const country = (code: string) => countryName(locale, code);
  const [active, setActive] = useState<number | null>(null);
  const maxTrips = Math.max(1, ...geo.pins.map((p) => p.trips.length));
  const radius = (n: number) => 3.5 + 5.5 * Math.sqrt(n / maxTrips);
  const sel = active === null ? null : geo.pins[active];
  const totalTrips = geo.pins.reduce((n, p) => n + p.trips.length, 0);

  if (geo.pins.length === 0) return null;

  return (
    <figure className="card overflow-hidden">
      <figcaption className="flex flex-wrap items-end justify-between gap-2 border-b border-line px-4 py-4 sm:px-6">
        <div>
          <div className="text-sm font-semibold text-white">{title}</div>
          <div className="text-xs text-muted">{caption}</div>
        </div>
        <div className="text-xs text-muted">
          <span className="font-display text-lg text-white">{totalTrips}</span> {t.awayLegs(totalTrips)} ·{" "}
          <span className="font-display text-lg text-white">{geo.pins.length}</span> {t.cities(geo.pins.length)}
        </div>
      </figcaption>
      <div className="grid lg:grid-cols-[1fr_300px]">
        <div className="relative" dir="ltr">
          <svg viewBox={`0 0 ${geo.width} ${geo.height}`} className="block h-auto w-full" role="img" aria-label={`${title}. ${caption}`}>
            <g fill="#1b1b21" stroke="#2a2a32" strokeWidth={0.6}>
              {geo.land.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
            <g fill="none" strokeLinecap="round">
              {geo.pins.map((p, i) => (
                <path
                  key={p.city}
                  d={p.arc}
                  stroke={active === i ? "#ff3341" : "#e0101e"}
                  strokeOpacity={active === null ? 0.35 : active === i ? 1 : 0.1}
                  strokeWidth={active === i ? 2 : 1 + Math.min(p.trips.length, 6) * 0.2}
                  className="transition-[stroke-opacity] duration-200"
                />
              ))}
            </g>
            {geo.pins.map((p, i) => (
              <g
                key={p.city}
                tabIndex={0}
                role="button"
                aria-label={t.pinAria(p.city, country(p.country), p.trips.length)}
                aria-pressed={active === i}
                className="cursor-pointer outline-none [&:focus-visible>circle:last-child]:stroke-white"
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
              >
                <circle cx={p.x} cy={p.y} r={14} fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={radius(p.trips.length)}
                  fill={active === i ? "#ff3341" : "#e0101e"}
                  fillOpacity={active === null || active === i ? 0.9 : 0.35}
                  stroke="#0b0b0d"
                  strokeWidth={1.5}
                />
              </g>
            ))}
            <g aria-hidden="true">
              <circle cx={geo.home.x} cy={geo.home.y} r={10} fill="#e8b64c" fillOpacity={0.2} />
              <circle cx={geo.home.x} cy={geo.home.y} r={5} fill="#e8b64c" stroke="#0b0b0d" strokeWidth={1.5} />
              <text x={geo.home.x + 10} y={geo.home.y - 9} fill="#e8b64c" fontSize={13} fontWeight={600}>
                {t.casablanca}
              </text>
            </g>
            {sel && (
              <text
                x={sel.x + (sel.x > geo.width - 140 ? -12 : 12)}
                y={sel.y + 4}
                textAnchor={sel.x > geo.width - 140 ? "end" : "start"}
                fill="#fff"
                fontSize={13}
                fontWeight={600}
                paintOrder="stroke"
                stroke="#0b0b0d"
                strokeWidth={4}
                pointerEvents="none"
              >
                {sel.city}
              </text>
            )}
          </svg>
        </div>
        <div className="border-t border-line lg:border-s lg:border-t-0">
          {sel ? (
            <div className="p-4 sm:p-5" aria-live="polite">
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-display text-2xl uppercase">{sel.city}</div>
                <button onClick={() => setActive(null)} className="focus-ring rounded text-xs text-muted hover:text-white">
                  {t.showAll}
                </button>
              </div>
              <div className="text-xs text-muted">
                {country(sel.country)} · {t.visits(sel.trips.length)}
              </div>
              <ul className="mt-4 space-y-2.5">
                {sel.trips.map((trip, i) => (
                  <li key={i} className="flex items-start justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <div className="truncate text-white">{trip.opponent}</div>
                      <div className="text-xs text-muted">
                        {showCampaign ? (
                          <Link href={href(`/continental/${trip.campaign}`)} className="hover:text-soft hover:underline">
                            <bdi dir="ltr">{trip.season}</bdi> {trip.competitionLabel}
                          </Link>
                        ) : null}
                        {showCampaign ? " · " : ""}
                        {trip.round}
                      </div>
                    </div>
                    <span dir="ltr" className={`shrink-0 font-display text-lg tabular-nums ${trip.result ? RESULT_TONE[trip.result] : "text-muted"}`}>
                      {trip.score}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="p-4 sm:p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">{t.mostVisited}</div>
              <ol className="mt-3 max-h-[420px] space-y-1 overflow-y-auto pe-1">
                {geo.pins.map((p, i) => (
                  <li key={p.city}>
                    <button
                      onClick={() => setActive(i)}
                      className="focus-ring flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-start text-sm hover:bg-white/[0.05]"
                    >
                      <span className="truncate">
                        <span className="text-white">{p.city}</span> <span className="text-xs text-muted">{country(p.country)}</span>
                      </span>
                      <span className="tabular-nums text-muted">{p.trips.length}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </figure>
  );
}
