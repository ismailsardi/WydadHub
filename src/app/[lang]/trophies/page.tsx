import type { Metadata } from "next";
import Link from "next/link";
import { DecadeBars } from "@/components/decade-bars";
import { TrophyCase } from "@/components/trophy-case";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";
import { countTitles, shownCompetitions, titlesByDecade } from "@/lib/stats";
import type { CompetitionScope } from "@/lib/types";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/trophies", t.trophies.metaTitle, t.trophies.metaDescription);
}

const SCOPE_ORDER: CompetitionScope[] = ["DOMESTIC", "CONTINENTAL", "INTERCONTINENTAL", "REGIONAL"];

export default async function TrophiesPage({ params }: Props) {
  const { locale, t, href } = await getI18n(params);
  const repo = await getRepository(locale);
  const [competitions, titles, seasons] = await Promise.all([repo.competitions(), repo.titles(), repo.seasons()]);
  const shown = shownCompetitions(competitions);
  const counts = countTitles(shown, titles);
  const seasonLabels = new Set(seasons.map((s) => s.label));

  return (
    <>
      <PageHeader eyebrow={t.trophies.eyebrow} title={t.trophies.title}>
        {t.trophies.intro(titles.length, shown.length)}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        {SCOPE_ORDER.map((scope) => {
          const group = counts.filter((c) => c.competition.scope === scope && c.count > 0);
          if (group.length === 0) return null;
          return (
            <Section key={scope} title={t.trophies.scope[scope]}>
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
          {t.trophies.sourceBefore}
          <Link href={href("/about")} className="underline underline-offset-4">
            {t.trophies.sourceLink}
          </Link>
          {t.trophies.sourceAfter}
        </SourceNote>
      </div>
    </>
  );
}
