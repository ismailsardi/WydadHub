import type { Metadata } from "next";
import { PageHeader, SourceNote, StatTile } from "@/components/ui";
import { getRepository } from "@/lib/data";
import { parseSpells } from "@/lib/stats";

export const metadata: Metadata = { title: "Coaches", description: "Every Wydad AC head coach since 1939." };

export default async function CoachesPage() {
  const repo = await getRepository();
  const coaches = (await repo.coaches()).sort((a, b) => a.firstYear - b.firstYear);
  const withSpells = coaches.map((c) => ({ ...c, parsed: parseSpells(c.spells) }));
  const mostSpells = [...withSpells].sort((a, b) => b.parsed.length - a.parsed.length)[0];
  const longest = [...withSpells]
    .map((c) => ({ c, years: Math.max(...c.parsed.map(([f, t]) => t - f)) }))
    .sort((a, b) => b.years - a.years)[0];
  const since2010 = withSpells.filter((c) => c.parsed.some(([, to]) => to >= 2010)).length;
  const minYear = withSpells[0]?.firstYear ?? 1939;
  const maxYear = Math.max(...withSpells.flatMap((c) => c.parsed.map(([, t]) => t)));
  const span = maxYear - minYear + 1;
  const decades = [...new Set(coaches.map((c) => Math.floor(c.firstYear / 10) * 10))];

  return (
    <>
      <PageHeader eyebrow="Dugout" title="Coaches">
        {coaches.length} head coaches since {minYear}. The bench has turned over much faster in the last fifteen years than in the club’s first
        decades.
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatTile value={mostSpells.parsed.length} label="Most spells in charge" detail={mostSpells.name} accent />
          <StatTile value={`${longest.years}y`} label="Longest single spell" detail={`${longest.c.name}, ${longest.c.spells.split(";")[0]}`} />
          <StatTile value={since2010} label="Coaches with a spell since 2010" />
        </div>

        <div className="space-y-10">
          {decades.map((d) => (
            <section key={d}>
              <h2 className="mb-3 font-display text-2xl font-semibold text-muted">{d}s</h2>
              <ul className="card divide-y divide-line">
                {withSpells
                  .filter((c) => Math.floor(c.firstYear / 10) * 10 === d)
                  .map((c) => (
                    <li key={c.slug} id={c.slug} className="grid scroll-mt-24 gap-2 p-4 sm:grid-cols-[14rem_1fr] sm:items-center">
                      <div>
                        <div className="font-medium text-white">{c.name}</div>
                        <div className="text-xs tabular-nums text-muted">{c.spells}</div>
                      </div>
                      <div className="relative h-2 rounded-full bg-white/[0.04]" aria-hidden="true">
                        {c.parsed.map(([f, t]) => (
                          <span
                            key={`${f}-${t}`}
                            className="absolute top-0 h-2 rounded-full bg-red-wac"
                            style={{ left: `${((f - minYear) / span) * 100}%`, width: `max(6px, ${((t - f + 1) / span) * 100}%)` }}
                          />
                        ))}
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
        <SourceNote>
          Bars show each spell on a shared {minYear}–{maxYear} timeline. Coach list from the club’s Wikipedia article. Caretaker spells may be missing.
        </SourceNote>
      </div>
    </>
  );
}
