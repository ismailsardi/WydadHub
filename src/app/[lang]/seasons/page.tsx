import type { Metadata } from "next";
import Link from "next/link";
import { LineupList } from "@/components/lineup-list";
import { PositionChart } from "@/components/position-chart";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";
import { longestTitleStreak, podiumRate, seasonSlug, shownTitles } from "@/lib/stats";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/seasons", t.seasons.metaTitle, t.seasons.metaDescription);
}

function cellStyle(pos: number | null) {
  if (pos === 1) return "bg-gold text-ink font-bold";
  if (pos === 2) return "bg-red-wac text-white";
  if (pos === 3) return "bg-red-wac/70 text-white";
  if (pos != null && pos <= 5) return "bg-red-wac/35 text-white";
  return "bg-white/[0.05] text-soft";
}

export default async function SeasonsPage({ params }: Props) {
  const { locale, t, href } = await getI18n(params);
  const ordinal = t.common.ordinal;
  const repo = await getRepository(locale);
  const [allSeasons, titles, competitions, lineups] = await Promise.all([repo.seasons(), repo.titles(), repo.competitions(), repo.lineups()]);
  const seasons = allSeasons.sort((a, b) => a.startYear - b.startYear);
  const compName = new Map(competitions.map((c) => [c.slug, c.name]));
  const streak = longestTitleStreak(seasons);
  const titlesWon = seasons.filter((s) => s.leaguePosition === 1).length;
  const decades = [...new Set(seasons.map((s) => Math.floor(s.startYear / 10) * 10))];

  return (
    <>
      <PageHeader eyebrow={t.seasons.eyebrow} title={t.seasons.title}>
        {t.seasons.intro(seasons.length, titlesWon, Math.round(podiumRate(seasons) * 100), streak.length, streak.from ?? "", streak.to ?? "")}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        <PositionChart seasons={seasons} />

        <Section title={t.seasons.byDecade}>
          <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-soft">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-gold" /> {t.seasons.key.champions}</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-wac" /> {t.seasons.key.second}</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-wac/70" /> {t.seasons.key.third}</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-wac/35" /> {t.seasons.key.fourthFifth}</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-white/[0.05] ring-1 ring-line" /> {t.seasons.key.lower}</span>
            <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-white/90" /> {t.seasons.key.xi}</span>
          </div>
          <div className="card divide-y divide-line">
            {decades.map((d) => (
              <div key={d} className="grid grid-cols-[3.5rem_1fr] items-center gap-3 p-3 sm:grid-cols-[5rem_1fr] sm:p-4">
                <div className="font-display text-lg font-semibold text-muted sm:text-xl">{t.common.decade(d)}</div>
                <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                  {Array.from({ length: 10 }, (_, i) => d + i).map((year, i) => {
                    const s = seasons.find((x) => x.startYear === year);
                    if (!s) return <div key={year} className="hidden sm:block" />;
                    const won = shownTitles(titles, competitions).filter((t) => t.season === s.label);
                    const lineup = lineups.find((l) => l.season === s.label);
                    return (
                      <div key={s.label} className="group/cell relative hover:z-20 focus-within:z-20">
                        <Link
                          href={href(`/seasons/${seasonSlug(s.label)}`)}
                          aria-label={`${s.label}: ${s.leaguePosition === 1 ? t.common.champions : s.leaguePosition ? ordinal(s.leaguePosition) : t.common.notAvailable}`}
                          className={`focus-ring relative flex h-14 flex-col items-center justify-center rounded-lg text-center transition-transform hover:scale-105 ${cellStyle(s.leaguePosition)}`}
                        >
                          <span className="text-[10px] opacity-80" dir="ltr">
                            {s.label.slice(2)}
                          </span>
                          <span className="font-display text-lg leading-none">{s.leaguePosition ?? "–"}</span>
                          {lineup && <span className="absolute end-1 top-1 h-1.5 w-1.5 rounded-full bg-white/90 ring-1 ring-black/30" aria-hidden="true" />}
                        </Link>
                        <div
                          role="tooltip"
                          className={`pointer-events-none invisible absolute bottom-[calc(100%+8px)] z-30 hidden w-64 translate-y-1 rounded-xl border border-line bg-[#121216]/95 p-3 text-start opacity-0 shadow-2xl shadow-black/60 backdrop-blur transition-all duration-150 group-hover/cell:visible group-hover/cell:translate-y-0 group-hover/cell:opacity-100 group-focus-within/cell:visible group-focus-within/cell:translate-y-0 group-focus-within/cell:opacity-100 sm:block ${i < 5 ? "start-0" : "end-0"}`}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <bdi className="font-display text-lg font-semibold" dir="ltr">
                              {s.label}
                            </bdi>
                            <span className={`text-xs ${s.leaguePosition === 1 ? "text-gold" : "text-soft"}`}>
                              {s.leaguePosition === 1 ? t.common.champions : s.leaguePosition ? t.common.inLeague(s.leaguePosition) : ""}
                            </span>
                          </div>
                          {won.length > 0 && (
                            <div className="mt-1 text-[11px] text-gold">{won.map((t) => compName.get(t.competition)).join(" · ")}</div>
                          )}
                          <div className="mt-2 border-t border-line pt-2">
                            {lineup ? (
                              <LineupList lineup={lineup} compact />
                            ) : (
                              <p className="text-[11px] text-muted">{t.seasons.noXi}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <SourceNote>{t.seasons.source}</SourceNote>
        </Section>
      </div>
    </>
  );
}
