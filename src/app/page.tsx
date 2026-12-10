import Link from "next/link";
import { DidYouKnow } from "@/components/did-you-know";
import { PlayerCard } from "@/components/player-card";
import { TrophyCase } from "@/components/trophy-case";
import { PositionChart } from "@/components/position-chart";
import { MoreLink, Section, StatTile } from "@/components/ui";
import { getRepository } from "@/lib/data";
import { countTitles, longestTitleStreak, podiumRate, shownCompetitions, shownTitles } from "@/lib/stats";

export default async function HomePage() {
  const repo = await getRepository();
  const [competitions, titles, seasons, players, facts, sources] = await Promise.all([
    repo.competitions(),
    repo.titles(),
    repo.seasons(),
    repo.players(),
    repo.facts(),
    repo.sources(),
  ]);

  const counts = countTitles(shownCompetitions(competitions), titles);
  const count = (slug: string) => counts.find((c) => c.competition.slug === slug)?.count ?? 0;
  const streak = longestTitleStreak(seasons);
  const recent = shownTitles(titles, competitions).sort((a, b) => b.year - a.year || a.competition.localeCompare(b.competition)).slice(0, 6);
  const compName = new Map(competitions.map((c) => [c.slug, c.name]));
  const legends = players.filter((p) => p.status === "LEGEND" && p.note).slice(0, 4);
  const showcase = ["botola", "caf-champions-league", "throne-cup", "moroccan-super-cup"]
    .map((slug) => competitions.find((c) => c.slug === slug))
    .filter((c): c is NonNullable<typeof c> => !!c);
  const continental = titles.filter((t) => competitions.find((c) => c.slug === t.competition)?.scope === "CONTINENTAL").length;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="grain absolute inset-0" aria-hidden="true" />
        <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-red-wac/25 blur-[120px]" aria-hidden="true" />
        <div className="stripes absolute -right-24 top-0 hidden h-full w-72 skew-x-[-12deg] opacity-20 lg:block" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/80 px-3 py-1 text-xs text-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-red-wac" aria-hidden="true" /> Casablanca · founded 8 May 1937
          </p>
          <h1 className="mt-6 max-w-4xl font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
            Everything about <span className="text-red-wac">Wydad</span>, in one place.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-soft">
            Trophies, every league season since 1956, the current squad, club legends, coaches and records. Sourced, searchable and
            fast.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              data-open-search
              className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl bg-red-wac px-5 font-semibold text-white shadow-lg shadow-red-wac/25 transition-colors hover:bg-red-glow"
            >
              Search the archive
            </button>
            <Link href="/trophies" className="focus-ring inline-flex h-12 items-center rounded-xl border border-line bg-panel px-5 font-semibold text-white transition-colors hover:border-white/25">
              Enter the trophy room
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 pt-12 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatTile value={count("botola")} label="League titles" detail={`Most recent: ${counts.find((c) => c.competition.slug === "botola")?.lastSeason ?? "n/a"}`} accent />
          <StatTile value={count("caf-champions-league")} label="CAF Champions League" detail="1992 · 2017 · 2022" />
          <StatTile value={count("throne-cup")} label="Throne Cups" />
          <StatTile value={titles.length} label="Titles since 1937" detail={`${continental} continental`} />
        </div>

        <DidYouKnow facts={facts} sources={sources} />

        <Section title="Trophy room" action={<MoreLink href="/trophies">All {counts.filter((c) => c.count > 0).length} trophies</MoreLink>}>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {showcase.map((c) => (
              <TrophyCase key={c.slug} competition={c} titles={titles.filter((t) => t.competition === c.slug)} compact />
            ))}
          </div>
        </Section>

        <Section title="Seven decades of league football" action={<MoreLink href="/seasons">All seasons</MoreLink>}>
          <PositionChart seasons={seasons} />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="card p-4 text-sm text-soft">
              <span className="font-semibold text-white">Longest title run:</span> {streak.length} in a row, {streak.from} to {streak.to}.
            </div>
            <div className="card p-4 text-sm text-soft">
              <span className="font-semibold text-white">Top three finishes:</span> {Math.round(podiumRate(seasons) * 100)}% of all league seasons on record.
            </div>
          </div>
        </Section>

        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <Section title="Latest honours" action={<MoreLink href="/trophies">Trophy room</MoreLink>}>
            <ol className="relative space-y-3 border-l border-line pl-6">
              {recent.map((t) => (
                <li key={`${t.competition}-${t.season}`} className="relative">
                  <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold ring-4 ring-ink" aria-hidden="true" />
                  <div className="text-xs font-semibold tabular-nums text-muted">{t.season}</div>
                  <div className="font-medium text-white">{compName.get(t.competition)}</div>
                </li>
              ))}
            </ol>
          </Section>
          <Section title="Club legends" action={<MoreLink href="/players#legends">All legends</MoreLink>}>
            <div className="grid gap-3 sm:grid-cols-2">
              {legends.map((p) => (
                <PlayerCard key={p.slug} player={p} />
              ))}
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
