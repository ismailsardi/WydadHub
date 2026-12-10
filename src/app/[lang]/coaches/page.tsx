import type { Metadata } from "next";
import { PageHeader, SourceNote, StatTile } from "@/components/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";
import { parseSpells } from "@/lib/stats";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/coaches", t.coaches.metaTitle, t.coaches.metaDescription);
}

export default async function CoachesPage({ params }: Props) {
  const { locale, t } = await getI18n(params);
  const repo = await getRepository(locale);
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
      <PageHeader eyebrow={t.coaches.eyebrow} title={t.coaches.title}>
        {t.coaches.intro(coaches.length, minYear)}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatTile value={mostSpells.parsed.length} label={t.coaches.mostSpells} detail={mostSpells.name} accent />
          <StatTile value={t.coaches.years(longest.years)} label={t.coaches.longestSpell} detail={`${longest.c.name}, \u2066${longest.c.spells.split(";")[0]}\u2069`} />
          <StatTile value={since2010} label={t.coaches.since2010} />
        </div>

        <div className="space-y-10">
          {decades.map((d) => (
            <section key={d}>
              <h2 className="mb-3 font-display text-2xl font-semibold text-muted">{t.common.decade(d)}</h2>
              <ul className="card divide-y divide-line">
                {withSpells
                  .filter((c) => Math.floor(c.firstYear / 10) * 10 === d)
                  .map((c) => (
                    <li key={c.slug} id={c.slug} className="grid scroll-mt-24 gap-2 p-4 sm:grid-cols-[14rem_1fr] sm:items-center">
                      <div>
                        <div className="font-medium text-white">{c.name}</div>
                        <div className="text-xs tabular-nums text-muted">
                          <bdi dir="ltr">{c.spells}</bdi>
                        </div>
                      </div>
                      <div className="relative h-2 rounded-full bg-white/[0.04]" aria-hidden="true" dir="ltr">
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
        <SourceNote>{t.coaches.source(minYear, maxYear)}</SourceNote>
      </div>
    </>
  );
}
