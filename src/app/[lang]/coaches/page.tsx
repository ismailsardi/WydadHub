import type { Metadata } from "next";
import { PageHeader, SourceNote, StatTile } from "@/components/ui";
import { formatDate, INTL_LOCALE, type Locale } from "@/i18n";
import { getI18n, pageMetadata } from "@/i18n/server";
import type { Messages } from "@/i18n/messages/en";
import { getRepository } from "@/lib/data";
import { bestWinRate, parseSpells, toYearFraction, winRate } from "@/lib/stats";
import type { Coach, CoachRecord } from "@/lib/types";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/coaches", t.coaches.metaTitle, t.coaches.metaDescription);
}

/** Formats a date only as precisely as the source gives it ("1998", "Mar 1998" or "4 Mar 1998"). */
function partialDate(locale: Locale, value: string): string {
  const [y, m, d] = value.split("-").map(Number);
  if (!m) return String(y);
  if (!d) return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(INTL_LOCALE[locale], { month: "short", year: "numeric", timeZone: "UTC" });
  return formatDate(locale, value, "short");
}

interface Bar {
  from: number; // fractional year
  to: number;
  label: string; // dates as precise as the source allows
  record?: CoachRecord;
}

/** Bars come from the detailed records when we have them (exact dates and results), otherwise from the year ranges. */
function barsFor(c: Coach, locale: Locale): Bar[] {
  if (c.records && c.records.length > 0) {
    return c.records.map((r) => ({
      from: toYearFraction(r.from),
      to: toYearFraction(r.to, true),
      label: `${partialDate(locale, r.from)} – ${partialDate(locale, r.to)}`,
      record: r,
    }));
  }
  // "1972–74" covers the seasons 1972–73 and 1973–74, so it ends in 1974; a single year fills that year.
  return parseSpells(c.spells).map(([f, t]) => ({ from: f, to: f === t ? t + 1 : t, label: f === t ? String(f) : `${f} – ${t}` }));
}

const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;

type CoachText = Messages["coaches"];

export default async function CoachesPage({ params }: Props) {
  const { locale, t } = await getI18n(params);
  const c$: CoachText = t.coaches;
  const repo = await getRepository(locale);
  const coaches = (await repo.coaches()).sort((a, b) => a.firstYear - b.firstYear);
  const rows = coaches.map((c) => ({ ...c, bars: barsFor(c, locale), parsed: parseSpells(c.spells) }));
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
      <PageHeader eyebrow={c$.eyebrow} title={c$.title}>
        {c$.intro(coaches.length, minYear)}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatTile value={mostSpells.parsed.length} label={c$.mostSpells} detail={mostSpells.name} accent />
          {best && <StatTile value={<bdi dir="ltr">{pct(best.rate)}</bdi>} label={c$.bestWinRate} detail={`${best.coach.name}, ${c$.games(best.played)}`} />}
          <StatTile value={withRecords} label={c$.withRecords} detail={c$.withRecordsDetail} />
        </div>

        <div className="space-y-10">
          {decades.map((d) => (
            <section key={d}>
              <h2 className="mb-3 font-display text-2xl font-semibold text-muted">{t.common.decade(d)}</h2>
              <ul className="card divide-y divide-line">
                {rows
                  .filter((c) => Math.floor(c.firstYear / 10) * 10 === d)
                  .map((c) => (
                    <li key={c.slug} id={c.slug} className="grid scroll-mt-24 gap-2 p-4 sm:grid-cols-[14rem_1fr] sm:items-center">
                      <div>
                        <div className="font-medium text-white">{c.name}</div>
                        <div className="text-xs tabular-nums text-muted">
                          <bdi dir="ltr">{c.spells}</bdi>
                        </div>
                      </div>
                      <div className="relative h-6" dir="ltr">
                        <div className="absolute inset-x-0 top-2 h-2 rounded-full bg-white/[0.04]" aria-hidden="true" />
                        {c.bars.map((b) => {
                          const rate = b.record ? winRate(b.record) : null;
                          const x = left(b.from);
                          return (
                            <div
                              key={`${b.from}-${b.to}`}
                              tabIndex={0}
                              aria-label={`${c.name}, ${b.label}${b.record?.played ? `, ${c$.games(b.record.played)}` : ""}`}
                              className="group/bar absolute top-0 h-6 outline-none hover:z-20 focus:z-20"
                              style={{ left: `${x}%`, width: `max(8px, ${((b.to - b.from) / span) * 100}%)` }}
                            >
                              <span className="absolute inset-x-0 top-2 h-2 rounded-full bg-red-wac transition-colors group-hover/bar:bg-red-glow group-focus/bar:bg-red-glow" />
                              <div
                                role="tooltip"
                                className={`pointer-events-none invisible absolute bottom-[calc(100%+6px)] z-30 w-60 translate-y-1 rounded-xl border border-line bg-[#121216]/95 p-3 text-start opacity-0 shadow-2xl shadow-black/60 backdrop-blur transition-all duration-150 group-hover/bar:visible group-hover/bar:translate-y-0 group-hover/bar:opacity-100 group-focus/bar:visible group-focus/bar:translate-y-0 group-focus/bar:opacity-100 ${x > 60 ? "right-0" : "left-0"}`}
                                dir={locale === "ar" ? "rtl" : "ltr"}
                              >
                                <div className="text-sm font-semibold text-white">{c.name}</div>
                                <div className="text-xs tabular-nums text-soft">{b.label}</div>
                                {b.record?.played ? (
                                  <>
                                    <div className="mt-2 grid grid-cols-4 gap-1 text-center">
                                      {[
                                        [c$.played, b.record.played],
                                        [c$.won, b.record.won],
                                        [c$.drawn, b.record.drawn],
                                        [c$.lost, b.record.lost],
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
                                          <span className="text-muted">{c$.winRate}</span>
                                          <span className="font-semibold tabular-nums text-white" dir="ltr">
                                            {pct(rate)}
                                          </span>
                                        </div>
                                        <div className="mt-1 h-1.5 rounded-full bg-white/[0.06]">
                                          <div className="h-1.5 rounded-full bg-red-wac" style={{ width: pct(rate) }} />
                                        </div>
                                      </div>
                                    )}
                                    {c.sourceTitle && (
                                      <div className="mt-2 text-[10px] text-muted">
                                        {t.common.source}: {c.sourceTitle}
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <p className="mt-2 text-[11px] text-muted">{c$.noRecord}</p>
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
        <SourceNote>{c$.source(minYear, maxYear)}</SourceNote>
      </div>
    </>
  );
}
