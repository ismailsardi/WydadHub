"use client";

import { useLocale } from "@/i18n/locale-context";
import type { HeadToHead } from "@/lib/rivalries";

/** One horizontal bar split into Wydad wins, draws and opponent wins, with every count written out. */
export function RecordBar({ record, opponent, size = "lg" }: { record: HeadToHead; opponent: string; size?: "lg" | "sm" }) {
  const t = useLocale().t.rivalry;
  const pct = (n: number) => (record.played ? (n / record.played) * 100 : 0);
  const parts = [
    { n: record.wins, label: t.wydadWins, cls: "bg-red-wac", align: "text-start" },
    { n: record.draws, label: t.draws, cls: "bg-draw", align: "text-center" },
    { n: record.losses, label: t.opponentWins(opponent), cls: "bg-rival", align: "text-end" },
  ];
  return (
    <div>
      <div className="grid grid-cols-3 items-end gap-2">
        {parts.map((p) => (
          <div key={p.label} className={p.align}>
            <div className={`font-display font-semibold leading-none tabular-nums ${size === "lg" ? "text-5xl sm:text-6xl" : "text-3xl"}`}>{p.n}</div>
            <div className="mt-1 text-xs text-muted">
              {p.label} · <bdi dir="ltr">{Math.round(pct(p.n))}%</bdi>
            </div>
          </div>
        ))}
      </div>
      <div
        className={`mt-4 flex w-full gap-[2px] overflow-hidden rounded-full ${size === "lg" ? "h-3" : "h-2"}`}
        role="img"
        aria-label={t.recordAria(record.wins, record.draws, record.losses, opponent, record.played)}
      >
        {parts.map((p) => (p.n ? <div key={p.label} className={p.cls} style={{ width: `${pct(p.n)}%` }} /> : null))}
      </div>
    </div>
  );
}
