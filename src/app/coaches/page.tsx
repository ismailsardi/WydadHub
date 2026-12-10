import type { Metadata } from "next";
import { PageHeader, SourceNote, StatTile } from "@/components/ui";
import { getRepository } from "@/lib/data";
import { bestWinRate, formatPartialDate, parseSpells, toYearFraction, winRate } from "@/lib/stats";
import type { Coach, CoachRecord } from "@/lib/types";

export const metadata: Metadata = { title: "Coaches", description: "Every Wydad AC head coach since 1939, with dates, games and win rates where recorded." };

interface Bar {
  from: number; // fractional year
  to: number;
  label: string; // dates as precise as the source allows
  record?: CoachRecord;
}

/** Bars come from the detailed records when we have them (exact dates and results), otherwise from the year ranges. */
function barsFor(c: Coach): Bar[] {
  if (c.records && c.records.length > 0) {
    return c.records.map((r) => ({
      from: toYearFraction(r.from),
      to: toYearFraction(r.to, true),
      label: `${formatPartialDate(r.from)} – ${formatPartialDate(r.to)}`,
      record: r,
    }));
  }
  // "1972–74" covers the seasons 1972–73 and 1973–74, so it ends in 1974; a single year fills that year.
  return parseSpells(c.spells).map(([f, t]) => ({ from: f, to: f === t ? t + 1 : t, label: f === t ? String(f) : `${f} – ${t}` }));
}

const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;

export default async function CoachesPage() {
  const repo = await getRepository();
  const coaches = (await repo.coaches()).sort((a, b) => a.firstYear - b.firstYear);
  const rows = coaches.map((c) => ({ ...c, bars: barsFor(c), parsed: parseSpells(c.spells) }));
  const mostSpells = [...rows].sort((a, b) => b.parsed.length - a.parsed.length)[0];
  const best = bestWinRate(coaches);
  const withRecords = coaches.filter((c) => c.records?.some((r) => r.played)).length;
  const minYear = rows[0]?.firstYear ?? 1939;
  const maxYear = Math.ceil(Math.max(...rows.flatMap((c) => c.bars.map((b) => b.to))));
  const span = maxYear - minYear;
  const decades = [...new Set(coaches.map((c) => Math.floor(c.firstYear / 10) * 10))];
  const left = (y: number) => ((y - minYear) / span) * 100;

  return (
    <>
      <PageHeader eyebrow="Dugout" title="Coaches">
        {coaches.length} head coaches since {minYear}. Hover a red bar to see the dates of each spell, and the games and win rate wherever they’re on record.
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatTile value={mostSpells.parsed.length} label="Most spells in charge" detail={mostSpells.name} accent />
          {best && <StatTile value={pct(best.rate)} label="Best win rate (20+ games)" detail={`${best.coach.name}, ${best.played} games`} />}
          <StatTile value={withRecords} label="Coaches with full match records" detail="Dates, games and results from their Wikipedia pages" />
        </div>

        <div className="space-y-10">
          {decades.map((d) => (
            <section key={d}>
              <h2 className="mb-3 font-display text-2xl font-semibold text-muted">{d}s</h2>
              <ul className="card divide-y divide-line">
                {rows
                  .filter((c) => Math.floor(c.firstYear / 10) * 10 === d)
                  .map((c) => (
                    <li key={c.slug} id={c.slug} className="grid scroll-mt-24 gap-2 p-4 sm:grid-cols-[14rem_1fr] sm:items-center">
                      <div>
                        <div className="font-medium text-white">{c.name}</div>
                        <div className="text-xs tabular-nums text-muted">{c.spells}</div>
                      </div>
                      <div className="relative h-6">
                        <div className="absolute inset-x-0 top-2 h-2 rounded-full bg-white/[0.04]" aria-hidden="true" />
                        {c.bars.map((b) => {
                          const rate = b.record ? winRate(b.record) : null;
                          const x = left(b.from);
                          return (
                            <div
                              key={`${b.from}-${b.to}`}
                              tabIndex={0}
                              aria-label={`${c.name}, ${b.label}${b.record?.played ? `, ${b.record.played} games` : ""}`}
                              className="group/bar absolute top-0 h-6 outline-none hover:z-20 focus:z-20"
                              style={{ left: `${x}%`, width: `max(8px, ${((b.to - b.from) / span) * 100}%)` }}
                            >
                              <span className="absolute inset-x-0 top-2 h-2 rounded-full bg-red-wac transition-colors group-hover/bar:bg-red-glow group-focus/bar:bg-red-glow" />
                              <div
                                role="tooltip"
                                className={`pointer-events-none invisible absolute bottom-[calc(100%+6px)] z-30 w-60 translate-y-1 rounded-xl border border-line bg-[#121216]/95 p-3 text-left opacity-0 shadow-2xl shadow-black/60 backdrop-blur transition-all duration-150 group-hover/bar:visible group-hover/bar:translate-y-0 group-hover/bar:opacity-100 group-focus/bar:visible group-focus/bar:translate-y-0 group-focus/bar:opacity-100 ${x > 60 ? "right-0" : "left-0"}`}
                              >
                                <div className="text-sm font-semibold text-white">{c.name}</div>
                                <div className="text-xs tabular-nums text-soft">{b.label}</div>
                                {b.record?.played ? (
                                  <>
                                    <div className="mt-2 grid grid-cols-4 gap-1 text-center">
                                      {[
                                        ["P", b.record.played],
                                        ["W", b.record.won],
                                        ["D", b.record.drawn],
                                        ["L", b.record.lost],
                                      ].map(([k, v]) => (
                                        <div key={k as string} className="rounded-md bg-white/[0.04] py-1">
                                          <div className="font-display text-base leading-none tabular-nums">{v}</div>
                                          <div className="mt-0.5 text-[10px] text-muted">{k}</div>
                                        </div>
                                      ))}
                                    </div>
                                    {rate != null && (
                                      <div className="mt-2">
                                        <div className="flex justify-between text-[11px]">
                                          <span className="text-muted">Win rate</span>
                                          <span className="font-semibold tabular-nums text-white">{pct(rate)}</span>
                                        </div>
                                        <div className="mt-1 h-1.5 rounded-full bg-white/[0.06]">
                                          <div className="h-1.5 rounded-full bg-red-wac" style={{ width: pct(rate) }} />
                                        </div>
                                      </div>
                                    )}
                                    {c.sourceTitle && <div className="mt-2 text-[10px] text-muted">Source: {c.sourceTitle}</div>}
                                  </>
                                ) : (
                                  <p className="mt-2 text-[11px] text-muted">Games and results for this spell aren’t on record yet.</p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
        <SourceNote>
          Bars sit on a shared {minYear}–{maxYear} timeline. Exact dates, games and results come from each coach’s managerial record on Wikipedia, where one
          exists; the other spells use the year ranges from the club article. Caretaker spells may be missing.
        </SourceNote>
      </div>
    </>
  );
}
