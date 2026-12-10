import type { Metadata } from "next";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import { getRepository } from "@/lib/data";

export const metadata: Metadata = { title: "Records", description: "Wydad AC club records: seasons, results and players." };

const CATEGORY: Record<string, string> = { league: "League seasons", results: "Biggest wins", players: "Players" };

export default async function RecordsPage() {
  const repo = await getRepository();
  const records = await repo.records();
  const categories = [...new Set(records.map((r) => r.category))];

  return (
    <>
      <PageHeader eyebrow="Milestones" title="Club records">
        The standout numbers in Wydad’s history. The 1985–86 side still holds most of the league marks.
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        {categories.map((cat) => (
          <Section key={cat} title={CATEGORY[cat] ?? cat}>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {records
                .filter((r) => r.category === cat)
                .map((r) => (
                  <article key={r.slug} className="card group relative overflow-hidden p-5">
                    <div className="absolute inset-y-0 left-0 w-1 bg-red-wac opacity-60 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                    <div className="font-display text-5xl font-bold leading-none tabular-nums">{r.value}</div>
                    <h3 className="mt-3 font-medium text-white">{r.label}</h3>
                    {r.detail && <p className="mt-1 text-sm text-muted">{r.detail}</p>}
                  </article>
                ))}
            </div>
          </Section>
        ))}
        <SourceNote>Records as listed on the club’s Wikipedia article.</SourceNote>
      </div>
    </>
  );
}
