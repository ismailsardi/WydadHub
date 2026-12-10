import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LineupList } from "@/components/lineup-list";
import { Badge, PageHeader, Section } from "@/components/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";
import { coachesForSeason, labelFromSlug, seasonSlug, shownTitles, titlesInSeason } from "@/lib/stats";

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams() {
  const repo = await getRepository();
  return (await repo.seasons()).map((s) => ({ slug: seasonSlug(s.label) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  const { slug } = await params;
  return pageMetadata(locale, `/seasons/${slug}`, t.season.metaTitle(labelFromSlug(slug)));
}

export default async function SeasonPage({ params }: Props) {
  const { locale, t, href } = await getI18n(params);
  const { slug } = await params;
  const label = labelFromSlug(slug);
  const repo = await getRepository(locale);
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
      <PageHeader eyebrow={t.season.eyebrow} title={<bdi dir="ltr">{season.label}</bdi>}>
        {pos === 1 ? t.season.champions : pos ? t.season.finished(pos) : t.season.notRecorded}
        {won.length > 0 && t.season.trophiesWon(won.length)}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className={`card p-5 ${pos === 1 ? "border-gold/50" : ""}`}>
            <div className="text-xs uppercase tracking-wider text-muted">{t.season.leagueFinish}</div>
            <div className={`mt-2 font-display text-5xl font-bold ${pos === 1 ? "text-gold" : ""}`}>{pos ? t.common.ordinal(pos) : "–"}</div>
            {season.note && <p className="mt-2 text-xs text-muted">{season.note}</p>}
          </div>
          <div className="card p-5 sm:col-span-2">
            <div className="text-xs uppercase tracking-wider text-muted">{t.season.trophies}</div>
            {won.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {won.map((t) => (
                  <li key={t.competition}>
                    <Link href={href(`/trophies/${t.competition}`)}>
                      <Badge tone="gold">{compName.get(t.competition)}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-soft">{t.season.noTrophy}</p>
            )}
          </div>
        </div>

        {lineups
          .filter((l) => l.season === label)
          .map((l) => (
            <Section key={l.date} title={t.season.startingXi}>
              <div className="card max-w-xl p-5">
                <LineupList lineup={l} />
              </div>
            </Section>
          ))}

        <Section title={t.season.headCoach}>
          {inCharge.length ? (
            <ul className="flex flex-wrap gap-2">
              {inCharge.map((c) => (
                <li key={c.slug}>
                  <Link href={href(`/coaches#${c.slug}`)} className="card block px-4 py-3 text-sm hover:border-white/20">
                    <span className="font-medium text-white">{c.name}</span>
                    <span className="ms-2 text-muted" dir="ltr">
                      {c.spells}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-soft">{t.season.noCoach}</p>
          )}
          <p className="mt-3 text-xs text-muted">{t.season.coachNote}</p>
        </Section>

        <nav className="flex justify-between gap-4 border-t border-line pt-6 text-sm" aria-label={t.season.navAria}>
          {prev ? (
            <Link href={href(`/seasons/${seasonSlug(prev.label)}`)} className="text-soft hover:text-white">
              <span className="flip-rtl">←</span> <bdi dir="ltr">{prev.label}</bdi>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={href(`/seasons/${seasonSlug(next.label)}`)} className="text-soft hover:text-white">
              <bdi dir="ltr">{next.label}</bdi> <span className="flip-rtl">→</span>
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}
