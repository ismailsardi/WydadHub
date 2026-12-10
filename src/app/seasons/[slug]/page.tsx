import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LineupList } from "@/components/lineup-list";
import { Badge, PageHeader, Section } from "@/components/ui";
import { getRepository } from "@/lib/data";
import { coachesForSeason, labelFromSlug, ordinal, seasonSlug, shownTitles, titlesInSeason } from "@/lib/stats";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const repo = await getRepository();
  return (await repo.seasons()).map((s) => ({ slug: seasonSlug(s.label) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${labelFromSlug(slug)} season` };
}

export default async function SeasonPage({ params }: Props) {
  const { slug } = await params;
  const label = labelFromSlug(slug);
  const repo = await getRepository();
  const [seasons, titles, competitions, coaches, lineups] = await Promise.all([
    repo.seasons(),
    repo.titles(),
    repo.competitions(),
    repo.coaches(),
    repo.lineups(),
  ]);
  const sorted = seasons.sort((a, b) => a.startYear - b.startYear);
  const idx = sorted.findIndex((s) => s.label === label);
  if (idx === -1) notFound();
  const season = sorted[idx];
  const prev = sorted[idx - 1];
  const next = sorted[idx + 1];
  const won = titlesInSeason(shownTitles(titles, competitions), label);
  const compName = new Map(competitions.map((c) => [c.slug, c.name]));
  const inCharge = coachesForSeason(coaches, season.startYear);
  const pos = season.leaguePosition;

  return (
    <>
      <PageHeader eyebrow="Season" title={season.label}>
        {pos === 1 ? "League champions." : pos ? `Finished ${ordinal(pos)} in the league.` : "League position not recorded."}
        {won.length > 0 && ` ${won.length} ${won.length === 1 ? "trophy" : "trophies"} won.`}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className={`card p-5 ${pos === 1 ? "border-gold/50" : ""}`}>
            <div className="text-xs uppercase tracking-wider text-muted">League finish</div>
            <div className={`mt-2 font-display text-5xl font-bold ${pos === 1 ? "text-gold" : ""}`}>{pos ? ordinal(pos) : "–"}</div>
            {season.note && <p className="mt-2 text-xs text-muted">{season.note}</p>}
          </div>
          <div className="card p-5 sm:col-span-2">
            <div className="text-xs uppercase tracking-wider text-muted">Trophies this season</div>
            {won.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {won.map((t) => (
                  <li key={t.competition}>
                    <Link href={`/trophies#${t.competition}`}>
                      <Badge tone="gold">{compName.get(t.competition)}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-soft">No major trophy recorded for this season.</p>
            )}
          </div>
        </div>

        {lineups
          .filter((l) => l.season === label)
          .map((l) => (
            <Section key={l.date} title="Starting XI">
              <div className="card max-w-xl p-5">
                <LineupList lineup={l} />
              </div>
            </Section>
          ))}

        <Section title="Head coach">
          {inCharge.length ? (
            <ul className="flex flex-wrap gap-2">
              {inCharge.map((c) => (
                <li key={c.slug}>
                  <Link href={`/coaches#${c.slug}`} className="card block px-4 py-3 text-sm hover:border-white/20">
                    <span className="font-medium text-white">{c.name}</span>
                    <span className="ml-2 text-muted">{c.spells}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-soft">No coach on record for this season yet.</p>
          )}
          <p className="mt-3 text-xs text-muted">Matched from each coach’s listed spells, so a mid-season change can show two names.</p>
        </Section>

        <nav className="flex justify-between gap-4 border-t border-line pt-6 text-sm" aria-label="Season navigation">
          {prev ? (
            <Link href={`/seasons/${seasonSlug(prev.label)}`} className="text-soft hover:text-white">← {prev.label}</Link>
          ) : (
            <span />
          )}
          {next && <Link href={`/seasons/${seasonSlug(next.label)}`} className="text-soft hover:text-white">{next.label} →</Link>}
        </nav>
      </div>
    </>
  );
}
