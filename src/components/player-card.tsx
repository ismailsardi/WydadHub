import Link from "next/link";
import type { Player } from "@/lib/types";
import { countryName } from "@/lib/countries";

const POS_NAME = { GK: "Goalkeeper", DF: "Defender", MF: "Midfielder", FW: "Forward" } as const;

export function PlayerCard({ player }: { player: Player }) {
  const legend = player.status === "LEGEND";
  return (
    <Link
      href={`/players/${player.slug}`}
      className="focus-ring card group relative flex min-h-32 flex-col justify-between overflow-hidden p-4 transition-all hover:-translate-y-0.5 hover:border-white/20 hover:bg-panel-2"
    >
      <span
        className={`pointer-events-none absolute -right-2 -top-4 font-display text-[4.5rem] sm:text-[5.5rem] font-bold leading-none tabular-nums transition-colors ${
          legend ? "text-gold/10 group-hover:text-gold/20" : "text-white/[0.06] group-hover:text-red-wac/25"
        }`}
        aria-hidden="true"
      >
        {legend ? "★" : player.shirtNumber}
      </span>
      <div className="relative flex items-center gap-2">
        {player.position && (
          <span className="rounded-md bg-red-wac/15 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-red-glow">{player.position}</span>
        )}
        {legend && <span className="rounded-md bg-gold/15 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-gold">Legend</span>}
        {player.nationality && <span className="text-[11px] font-medium text-muted">{player.nationality}</span>}
      </div>
      <div className="relative">
        {!legend && player.shirtNumber != null && <div className="font-display text-sm text-muted">#{player.shirtNumber}</div>}
        <div className="font-display text-lg font-semibold uppercase leading-tight sm:text-xl tracking-tight">{player.name}</div>
        <div className="mt-0.5 line-clamp-2 text-xs text-muted">
          {legend ? (player.note ?? "Club legend") : [player.position ? POS_NAME[player.position] : null, countryName(player.nationality)].filter(Boolean).join(" · ")}
        </div>
      </div>
    </Link>
  );
}
