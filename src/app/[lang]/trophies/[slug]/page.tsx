import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButtons } from "@/components/share-buttons";
import { TrophyCase } from "@/components/trophy-case";
import { TrophyIcon } from "@/components/trophy-icons";
import { Section } from "@/components/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";
import { countTitles, seasonSlug, shownCompetitions } from "@/lib/stats";

type Props = { params: Promise<{ lang: string; slug: string }> };

/** Only competitions the club has actually won get a page. */
export async function generateStaticParams() {
  const repo = await getRepository();
  const [competitions, titles] = await Promise.all([repo.competitions(), repo.titles()]);
  return shownCompetitions(competitions)
    .filter((c) => titles.some((t) => t.competition === c.slug))
    .map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  const { slug } = await params;
  const repo = await getRepository(locale);
  const [competitions, titles] = await Promise.all([repo.competitions(), repo.titles()]);
  const c = shownCompetitions(competitions).find((x) => x.slug === slug);
  if (!c) return {};
  const won = titles.filter((x) => x.competition === slug).sort((a, b) => a.year - b.year);
  return pageMetadata(
    locale,
    `/trophies/${slug}`,
    c.name,
    t.trophy.summary(won.length, won[0]?.season ?? "", won.at(-1)?.season ?? ""),
    `/${locale}/trophies/${slug}/opengraph-image`,
  );
}

export default async function TrophyPage({ params }: Props) {
  const { locale, t, href } = await getI18n(params);
  const { slug } = await params;
  const repo = await getRepository(locale);
  const [competitions, titles, seasons] = await Promise.all([repo.competitions(), repo.titles(), repo.seasons()]);
  const competition = shownCompetitions(competitions).find((c) => c.slug === slug);
  const won = titles.filter((x) => x.competition === slug).sort((a, b) => a.year - b.year);
  if (!competition || won.length === 0) notFound();
  const seasonLabels = new Set(seasons.map((s) => s.label));
  const others = countTitles(shownCompetitions(competitions), titles)
    .filter((c) => c.count > 0 && c.competition.slug !== slug)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  const summary = t.trophy.summary(won.length, won[0].season, won.at(-1)!.season);

  return (
    <>
      <div className="relative overflow-hidden border-b border-line">
        <div className="grain absolute inset-0 opacity-60" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-full"
          style={{ background: "radial-gradient(45% 80% at 75% 0%, rgba(255,236,190,0.13), transparent 70%)" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-[1fr_auto]">
          <div>
            <Link href={href("/trophies")} className="text-sm text-muted hover:text-white">
              <span className="flip-rtl">←</span> {t.trophy.back}
            </Link>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t.trophy.eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold uppercase tracking-tight sm:text-6xl">{competition.name}</h1>
            <p className="mt-4 max-w-xl text-base text-soft sm:text-lg">{summary}</p>
            {competition.note && <p className="mt-2 max-w-xl text-sm text-muted">{competition.note}</p>}
            <div className="mt-8">
              <ShareButtons path={href(`/trophies/${slug}`)} text={`${competition.name}: ${summary}`} />
            </div>
          </div>
          <div className="relative mx-auto flex flex-col items-center">
            <TrophyIcon competition={slug} label={competition.name} className="h-56 w-auto drop-shadow-[0_18px_36px_rgba(232,182,76,0.22)] sm:h-72" />
            <div className="mt-1 h-2 w-56 rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent" aria-hidden="true" />
            <span className="mt-4 font-display text-5xl font-bold text-gold" dir="ltr">
              ×{won.length}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="card p-5">
            <div className="text-xs uppercase tracking-wider text-muted">{t.trophy.first}</div>
            <div className="mt-2 font-display text-3xl font-semibold tabular-nums">
              <bdi dir="ltr">{won[0].season}</bdi>
            </div>
          </div>
          <div className="card p-5">
            <div className="text-xs uppercase tracking-wider text-muted">{t.trophy.last}</div>
            <div className="mt-2 font-display text-3xl font-semibold tabular-nums">
              <bdi dir="ltr">{won.at(-1)!.season}</bdi>
            </div>
          </div>
          <div className="card border-gold/40 p-5">
            <div className="text-xs uppercase tracking-wider text-muted">{t.trophy.wonTimes(won.length)}</div>
            <div className="mt-2 font-display text-3xl font-semibold text-gold tabular-nums">{won.length}</div>
          </div>
        </div>

        <Section title={t.trophy.seasonsWon}>
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {won.map((w) => {
              const inner = (
                <>
                  <bdi className="font-display text-xl font-semibold tabular-nums" dir="ltr">
                    {w.season}
                  </bdi>
                  {w.note && <span className="mt-1 block text-[11px] leading-snug text-muted">{w.note}</span>}
                </>
              );
              return (
                <li key={w.season}>
                  {seasonLabels.has(w.season) ? (
                    <Link href={href(`/seasons/${seasonSlug(w.season)}`)} className="focus-ring card block h-full p-3 transition-colors hover:border-gold/40">
                      {inner}
                    </Link>
                  ) : (
                    <div className="card h-full p-3">{inner}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </Section>

        <Section title={t.trophy.others}>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {others.map(({ competition: c }) => (
              <TrophyCase key={c.slug} competition={c} titles={titles.filter((x) => x.competition === c.slug)} compact />
            ))}
          </div>
        </Section>
      </div>
    </>
  );
}
