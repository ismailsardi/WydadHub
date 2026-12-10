import type { Metadata } from "next";
import { DecadeBars } from "@/components/decade-bars";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import { getRepository } from "@/lib/data";
import { countTitles, seasonSlug, titlesByDecade } from "@/lib/stats";
import type { CompetitionScope } from "@/lib/types";
import Link from "next/link";

export const metadata: Metadata = { title: "Trophy cabinet", description: "Every title Wydad AC has won, by competition and season." };

const SCOPE_LABEL: Record<CompetitionScope, string> = {
  DOMESTIC: "Domestic",
  CONTINENTAL: "African",
  INTERCONTINENTAL: "Intercontinental",
  REGIONAL: "Arab & North African",
};
const SCOPE_ORDER: CompetitionScope[] = ["DOMESTIC", "CONTINENTAL", "INTERCONTINENTAL", "REGIONAL"];

export default async function TrophiesPage() {
  const repo = await getRepository();
  const [competitions, titles, seasons] = await Promise.all([repo.competitions(), repo.titles(), repo.seasons()]);
  const counts = countTitles(competitions, titles);
  const seasonLabels = new Set(seasons.map((s) => s.label));

  return (
    <>
      <PageHeader eyebrow="Honours" title="Trophy cabinet">
        {titles.length} major honours across {competitions.length} competitions, from the North African titles of the late 1940s to the
        third African crown in 2022.
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        <DecadeBars data={titlesByDecade(titles)} />

        {SCOPE_ORDER.map((scope) => {
          const group = counts.filter((c) => c.competition.scope === scope && c.count > 0);
          if (group.length === 0) return null;
          return (
            <Section key={scope} title={SCOPE_LABEL[scope]}>
              <div className="grid gap-4 md:grid-cols-2">
                {group.map(({ competition, count }) => {
                  const won = titles.filter((t) => t.competition === competition.slug).sort((a, b) => a.year - b.year);
                  return (
                    <article key={competition.slug} id={competition.slug} className="card scroll-mt-24 p-5">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="font-display text-xl font-semibold uppercase tracking-tight">{competition.name}</h3>
                        <div className="flex items-baseline gap-1">
                          <span className="font-display text-4xl font-bold leading-none text-gold tabular-nums">{count}</span>
                          <span className="text-xs text-muted">{count === 1 ? "title" : "titles"}</span>
                        </div>
                      </div>
                      <div className="mt-2 flex gap-0.5" aria-hidden="true">
                        {won.map((t) => (
                          <span key={t.season} className="h-1.5 w-full max-w-6 rounded-full bg-gold/80" />
                        ))}
                      </div>
                      <ul className="mt-4 flex flex-wrap gap-1.5">
                        {won.map((t) => {
                          const chip = (
                            <span title={t.note ?? undefined} className="inline-block rounded-md border border-line bg-white/[0.03] px-2 py-1 text-xs tabular-nums text-soft">
                              {t.season}
                              {t.note && <span className="text-gold">*</span>}
                            </span>
                          );
                          return (
                            <li key={t.season}>
                              {seasonLabels.has(t.season) ? (
                                <Link href={`/seasons/${seasonSlug(t.season)}`} className="focus-ring block rounded-md hover:[&>span]:border-white/25 hover:[&>span]:text-white">
                                  {chip}
                                </Link>
                              ) : (
                                chip
                              )}
                            </li>
                          );
                        })}
                      </ul>
                      {won.some((t) => t.note) && (
                        <p className="mt-3 text-xs text-muted">
                          <span className="text-gold">*</span> {won.find((t) => t.note)?.note}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </Section>
          );
        })}
        <SourceNote>
          League titles before 1956 were won in the Moroccan championship under the protectorate; the club counts them in its 22. Sources are
          listed on the <Link href="/about" className="underline underline-offset-4">about page</Link>.
        </SourceNote>
      </div>
    </>
  );
}
