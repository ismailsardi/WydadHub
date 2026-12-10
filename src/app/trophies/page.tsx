import type { Metadata } from "next";
import { DecadeBars } from "@/components/decade-bars";
import { TrophyCase } from "@/components/trophy-case";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import { getRepository } from "@/lib/data";
import { countTitles, shownCompetitions, titlesByDecade } from "@/lib/stats";
import type { CompetitionScope } from "@/lib/types";
import Link from "next/link";

export const metadata: Metadata = { title: "Trophy room", description: "Every title Wydad AC has won, by competition and season." };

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
  const shown = shownCompetitions(competitions);
  const counts = countTitles(shown, titles);
  const seasonLabels = new Set(seasons.map((s) => s.label));

  return (
    <>
      <PageHeader eyebrow="Honours" title="Trophy room">
        {titles.length} titles across {shown.length} competitions, from the first Super Cup in 1940 to the third African crown in 2022.
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        {SCOPE_ORDER.map((scope) => {
          const group = counts.filter((c) => c.competition.scope === scope && c.count > 0);
          if (group.length === 0) return null;
          return (
            <Section key={scope} title={SCOPE_LABEL[scope]}>
              <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
                {group.map(({ competition }) => (
                  <TrophyCase
                    key={competition.slug}
                    competition={competition}
                    titles={titles.filter((t) => t.competition === competition.slug)}
                    seasonLabels={seasonLabels}
                  />
                ))}
              </div>
            </Section>
          );
        })}
        <DecadeBars data={titlesByDecade(titles)} />
        <SourceNote>
          Every title since the club’s founding in 1937 is counted the same way. Sources are listed on the{" "}
          <Link href="/about" className="underline underline-offset-4">about page</Link>.
        </SourceNote>
      </div>
    </>
  );
}
