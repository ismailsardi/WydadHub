import type { Metadata } from "next";
import Link from "next/link";
import { DidYouKnow } from "@/components/did-you-know";
import { PlayerCard } from "@/components/player-card";
import { PositionChart } from "@/components/position-chart";
import { TrophyCase } from "@/components/trophy-case";
import { MoreLink, Section, StatTile } from "@/components/ui";
import { alternates, getI18n } from "@/i18n/server";
import { getRepository } from "@/lib/data";
import { countTitles, longestTitleStreak, podiumRate, shownCompetitions, shownTitles } from "@/lib/stats";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await getI18n(params);
  return { alternates: alternates(locale, "/") };
}

export default async function HomePage({ params }: Props) {
  const { locale, t, href } = await getI18n(params);
  const repo = await getRepository(locale);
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
  const h = t.home;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="grain absolute inset-0" aria-hidden="true" />
        <div className="absolute -start-40 top-10 h-96 w-96 rounded-full bg-red-wac/25 blur-[120px]" aria-hidden="true" />
        <div className="stripes absolute -end-24 top-0 hidden h-full w-72 skew-x-[-12deg] opacity-20 lg:block" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/80 px-3 py-1 text-xs text-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-red-wac" aria-hidden="true" /> {h.badge}
          </p>
          <h1 className="mt-6 max-w-4xl font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
            {h.heroBefore}
            <span className="text-red-wac">{h.heroAccent}</span>
            {h.heroAfter}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-soft">{h.heroText}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              data-open-search
              className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl bg-red-wac px-5 font-semibold text-white shadow-lg shadow-red-wac/25 transition-colors hover:bg-red-glow"
            >
              {h.ctaSearch}
            </button>
            <Link
              href={href("/trophies")}
              className="focus-ring inline-flex h-12 items-center rounded-xl border border-line bg-panel px-5 font-semibold text-white transition-colors hover:border-white/25"
            >
              {h.ctaTrophies}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 pt-12 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatTile
            value={count("botola")}
            label={h.statLeague}
            detail={h.statMostRecent(counts.find((c) => c.competition.slug === "botola")?.lastSeason ?? t.common.notAvailable)}
            accent
          />
          <StatTile value={count("caf-champions-league")} label={h.statCaf} detail="1992 · 2017 · 2022" />
          <StatTile value={count("throne-cup")} label={h.statThrone} />
          <StatTile value={titles.length} label={h.statTotal} detail={h.statContinental(continental)} />
        </div>

        <DidYouKnow facts={facts} sources={sources} />

        <Section title={h.trophyRoom} action={<MoreLink href={href("/trophies")}>{h.allTrophies(counts.filter((c) => c.count > 0).length)}</MoreLink>}>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {showcase.map((c) => (
              <TrophyCase key={c.slug} competition={c} titles={titles.filter((t) => t.competition === c.slug)} compact />
            ))}
          </div>
        </Section>

        <Section title={h.decades} action={<MoreLink href={href("/seasons")}>{h.allSeasons}</MoreLink>}>
          <PositionChart seasons={seasons} />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="card p-4 text-sm text-soft">
              <span className="font-semibold text-white">{h.longestRunLabel}</span> {h.longestRun(streak.length, streak.from ?? "", streak.to ?? "")}
            </div>
            <div className="card p-4 text-sm text-soft">
              <span className="font-semibold text-white">{h.podiumLabel}</span> {h.podium(Math.round(podiumRate(seasons) * 100))}
            </div>
          </div>
        </Section>

        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <Section title={h.latestHonours} action={<MoreLink href={href("/trophies")}>{h.trophyRoom}</MoreLink>}>
            <ol className="relative space-y-3 border-s border-line ps-6">
              {recent.map((t) => (
                <li key={`${t.competition}-${t.season}`} className="relative">
                  <span className="absolute -start-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold ring-4 ring-ink" aria-hidden="true" />
                  <div className="text-xs font-semibold tabular-nums text-muted">
                    <bdi dir="ltr">{t.season}</bdi>
                  </div>
                  <Link href={href(`/trophies/${t.competition}`)} className="font-medium text-white hover:text-gold">
                    {compName.get(t.competition)}
                  </Link>
                </li>
              ))}
            </ol>
          </Section>
          <Section title={h.legends} action={<MoreLink href={href("/players#legends")}>{h.allLegends}</MoreLink>}>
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
