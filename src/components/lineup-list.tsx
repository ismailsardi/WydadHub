"use client";

import { formatDate } from "@/i18n";
import { useLocale } from "@/i18n/locale-context";
import type { Lineup } from "@/lib/types";

/** A sourced starting XI. Positions are not shown because the source doesn't give them. */
export function LineupList({ lineup, compact = false }: { lineup: Lineup; compact?: boolean }) {
  const { locale, t } = useLocale();
  const date = formatDate(locale, lineup.date, "short");
  return (
    <div>
      <div className={compact ? "text-[11px] text-muted" : "text-sm text-muted"}>
        {lineup.match} · {date}
      </div>
      <div className={`font-medium text-white ${compact ? "text-xs" : "text-base"}`}>{lineup.result}</div>
      <ol className={`mt-2 grid grid-cols-2 gap-x-3 ${compact ? "gap-y-0.5 text-[11px]" : "gap-y-1.5 text-sm"} text-soft`}>
        {lineup.players.map((p) => (
          <li key={`${p.number}-${p.name}`} className="flex gap-1.5">
            <span className="w-5 shrink-0 text-end tabular-nums text-muted">{p.number}</span>
            <span className="truncate">{p.name}</span>
          </li>
        ))}
      </ol>
      <p className={`mt-2 text-muted ${compact ? "text-[10px]" : "text-xs"}`}>
        {t.lineup.from}{" "}
        {compact ? (
          lineup.sourceTitle
        ) : (
          <a href={lineup.sourceUrl} className="underline decoration-line underline-offset-4 hover:text-soft">
            {lineup.sourceTitle}
          </a>
        )}
      </p>
    </div>
  );
}
