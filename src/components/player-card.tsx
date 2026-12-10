"use client";

import Link from "next/link";
import { countryName } from "@/i18n";
import { useLocale } from "@/i18n/locale-context";
import type { Player } from "@/lib/types";

export function PlayerCard({ player }: { player: Player }) {
  const legend = player.status === "LEGEND";
  const hasProfile = legend && !!player.why;
  return (
    <div className="group/card relative hover:z-20 focus-within:z-20">
      <CardLink player={player} legend={legend} />
      {hasProfile && <LegendTooltip player={player} />}
    </div>
  );
}

/** Hover/focus card for legends: who they were and why they matter. Touch users get the same content on the player page. */
function LegendTooltip({ player }: { player: Player }) {
  const { locale, t } = useLocale();
  return (
    <div
      role="tooltip"
      className="pointer-events-none invisible absolute left-1/2 top-[calc(100%+8px)] z-30 w-72 -translate-x-1/2 translate-y-1 rounded-xl border border-gold/30 bg-[#121216]/95 p-4 text-start opacity-0 shadow-2xl shadow-black/60 backdrop-blur transition-all duration-150 group-hover/card:visible group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-within/card:visible group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-base font-semibold uppercase leading-tight">{player.name}</span>
        {player.wydadYears && <span className="shrink-0 text-[11px] tabular-nums text-gold">{player.wydadYears}</span>}
      </div>
      {(player.position || player.nationality) && (
        <div className="mt-0.5 text-[11px] text-muted">
          {[player.position ? t.players.position[player.position] : null, countryName(locale, player.nationality)].filter(Boolean).join(" · ")}
        </div>
      )}
      <p className="mt-2 text-sm leading-snug text-white">{player.why}</p>
      {player.highlights && player.highlights.length > 0 && (
        <ul className="mt-2 space-y-1 text-xs text-soft">
          {player.highlights.map((h) => (
            <li key={h} className="flex gap-1.5">
              <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden="true" />
              {h}
            </li>
          ))}
        </ul>
      )}
      {player.sourceTitle && (
        <p className="mt-2 text-[10px] text-muted">
          {t.common.source}: <span dir="ltr">{player.sourceTitle}</span>
        </p>
      )}
    </div>
  );
}

function CardLink({ player, legend }: { player: Player; legend: boolean }) {
  const { locale, t, href } = useLocale();
  return (
    <Link
      href={href(`/players/${player.slug}`)}
      className="focus-ring card group relative flex h-full min-h-32 flex-col justify-between overflow-hidden p-4 transition-all hover:-translate-y-0.5 hover:border-white/20 hover:bg-panel-2"
    >
      <span
        className={`pointer-events-none absolute -end-2 -top-4 font-display text-[4.5rem] sm:text-[5.5rem] font-bold leading-none tabular-nums transition-colors ${
          legend ? "text-gold/10 group-hover:text-gold/20" : "text-white/[0.06] group-hover:text-red-wac/25"
        }`}
        aria-hidden="true"
      >
        {legend ? "★" : player.shirtNumber}
      </span>
      <div className="relative flex items-center gap-2">
        {player.position && (
          <span className="rounded-md bg-red-wac/15 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-red-glow" dir="ltr">
            {player.position}
          </span>
        )}
        {legend && <span className="rounded-md bg-gold/15 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-gold">{t.common.legend}</span>}
        {player.nationality && <span className="text-[11px] font-medium text-muted">{player.nationality}</span>}
      </div>
      <div className="relative">
        {!legend && player.shirtNumber != null && <div className="font-display text-sm text-muted">#{player.shirtNumber}</div>}
        <div className="font-display text-lg font-semibold uppercase leading-tight sm:text-xl tracking-tight">{player.name}</div>
        <div className="mt-0.5 line-clamp-2 text-xs text-muted">
          {legend
            ? (player.note ?? t.common.clubLegend)
            : [player.position ? t.players.position[player.position] : null, countryName(locale, player.nationality)].filter(Boolean).join(" · ")}
        </div>
      </div>
    </Link>
  );
}
