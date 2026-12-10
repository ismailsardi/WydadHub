import type { HeadToHead } from "@/lib/rivalries";

/** One horizontal bar split into Wydad wins, draws and opponent wins, with every count written out. */
export function RecordBar({ record, opponent, size = "lg" }: { record: HeadToHead; opponent: string; size?: "lg" | "sm" }) {
  const pct = (n: number) => (record.played ? (n / record.played) * 100 : 0);
  const parts = [
    { n: record.wins, label: "Wydad wins", cls: "bg-red-wac", align: "text-left" },
    { n: record.draws, label: "Draws", cls: "bg-draw", align: "text-center" },
    { n: record.losses, label: `${opponent} wins`, cls: "bg-rival", align: "text-right" },
  ];
  return (
    <div>
      <div className="grid grid-cols-3 items-end gap-2">
        {parts.map((p) => (
          <div key={p.label} className={p.align}>
            <div className={`font-display font-semibold leading-none tabular-nums ${size === "lg" ? "text-5xl sm:text-6xl" : "text-3xl"}`}>{p.n}</div>
            <div className="mt-1 text-xs text-muted">
              {p.label} · {Math.round(pct(p.n))}%
            </div>
          </div>
        ))}
      </div>
      <div
        className={`mt-4 flex w-full gap-[2px] overflow-hidden rounded-full ${size === "lg" ? "h-3" : "h-2"}`}
        role="img"
        aria-label={`${record.wins} Wydad wins, ${record.draws} draws, ${record.losses} ${opponent} wins in ${record.played} meetings`}
      >
        {parts.map((p) => (p.n ? <div key={p.label} className={p.cls} style={{ width: `${pct(p.n)}%` }} /> : null))}
      </div>
    </div>
  );
}
