import type { Metadata } from "next";
import Link from "next/link";
import { PositionChart } from "@/components/position-chart";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import { getRepository } from "@/lib/data";
import { longestTitleStreak, ordinal, podiumRate, seasonSlug } from "@/lib/stats";

export const metadata: Metadata = { title: "Seasons", description: "Wydad AC's league finish in every season since 1956–57." };

function cellStyle(pos: number | null) {
  if (pos === 1) return "bg-gold text-ink font-bold";
  if (pos === 2) return "bg-red-wac text-white";
  if (pos === 3) return "bg-red-wac/70 text-white";
  if (pos != null && pos <= 5) return "bg-red-wac/35 text-white";
  return "bg-white/[0.05] text-soft";
}

export default async function SeasonsPage() {
  const repo = await getRepository();
  const seasons = (await repo.seasons()).sort((a, b) => a.startYear - b.startYear);
  const streak = longestTitleStreak(seasons);
  const titlesWon = seasons.filter((s) => s.leaguePosition === 1).length;
  const decades = [...new Set(seasons.map((s) => Math.floor(s.startYear / 10) * 10))];

  return (
    <>
      <PageHeader eyebrow="League history" title="Seasons">
        {seasons.length} league seasons on record, from 1956–57 to today. {titlesWon} titles, {Math.round(podiumRate(seasons) * 100)}% top-three finishes, and a best
        run of {streak.length} titles in a row ({streak.from} to {streak.to}).
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        <PositionChart seasons={seasons} />

        <Section title="Decade by decade">
          <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-soft">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-gold" /> Champions</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-wac" /> 2nd</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-wac/70" /> 3rd</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-wac/35" /> 4th–5th</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-white/[0.05] ring-1 ring-line" /> 6th or lower</span>
          </div>
          <div className="card divide-y divide-line">
            {decades.map((d) => (
              <div key={d} className="grid grid-cols-[3.5rem_1fr] items-center gap-3 p-3 sm:grid-cols-[5rem_1fr] sm:p-4">
                <div className="font-display text-lg font-semibold text-muted sm:text-xl">{d}s</div>
                <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                  {Array.from({ length: 10 }, (_, i) => d + i).map((year) => {
                    const s = seasons.find((x) => x.startYear === year);
                    if (!s) return <div key={year} className="hidden sm:block" />;
                    return (
                      <Link
                        key={s.label}
                        href={`/seasons/${seasonSlug(s.label)}`}
                        title={`${s.label}: ${s.leaguePosition === 1 ? "Champions" : s.leaguePosition ? ordinal(s.leaguePosition) : "n/a"}`}
                        className={`focus-ring flex h-14 flex-col items-center justify-center rounded-lg text-center transition-transform hover:scale-105 ${cellStyle(s.leaguePosition)}`}
                      >
                        <span className="text-[10px] opacity-80">{s.label.slice(2)}</span>
                        <span className="font-display text-lg leading-none">{s.leaguePosition ?? "–"}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <SourceNote>Final league positions from Wikipedia’s list of Wydad AC seasons. 1986–87 shows the championship play-off position.</SourceNote>
        </Section>
      </div>
    </>
  );
}
