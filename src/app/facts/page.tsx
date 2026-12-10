import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui";
import { getRepository } from "@/lib/data";

export const metadata: Metadata = { title: "Did you know?", description: "Facts about Wydad AC, each one with its source." };

const CATEGORY: Record<string, string> = {
  club: "The club",
  titles: "Titles",
  league: "League",
  results: "Matches",
  people: "Players & coaches",
};

export default async function FactsPage() {
  const repo = await getRepository();
  const [facts, sources] = await Promise.all([repo.facts(), repo.sources()]);
  const source = new Map(sources.map((s) => [s.key, s]));
  const categories = Object.keys(CATEGORY).filter((c) => facts.some((f) => f.category === c));

  return (
    <>
      <PageHeader eyebrow="Trivia" title="Did you know?">
        {facts.length} facts about Wydad, from 1937 to today. Each one links to where it comes from.
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        {categories.map((cat) => (
          <Section key={cat} title={CATEGORY[cat]}>
            <ul className="grid gap-3 md:grid-cols-2">
              {facts
                .filter((f) => f.category === cat)
                .map((f) => {
                  const src = source.get(f.source);
                  return (
                    <li key={f.slug} id={f.slug} className="card flex scroll-mt-24 flex-col justify-between gap-3 p-5">
                      <p className="text-base leading-relaxed text-white">{f.text}</p>
                      {src && (
                        <a href={src.url} className="text-xs text-muted underline decoration-line underline-offset-4 hover:text-soft">
                          {src.title}
                        </a>
                      )}
                    </li>
                  );
                })}
            </ul>
          </Section>
        ))}
      </div>
    </>
  );
}
