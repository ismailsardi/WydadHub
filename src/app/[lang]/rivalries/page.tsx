import type { Metadata } from "next";
import Link from "next/link";
import { RecordBar } from "@/components/rivalry-record";
import { PageHeader, SourceNote } from "@/components/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { matchDate, scoreline } from "@/i18n/sport";
import { getRepository } from "@/lib/data";
import { chronological, headToHead } from "@/lib/rivalries";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/rivalries", t.rivalry.metaTitle, t.rivalry.metaDescription);
}

export default async function RivalriesPage({ params }: Props) {
  const { locale, t: all, href } = await getI18n(params);
  const t = all.rivalry;
  const repo = await getRepository(locale);
  const [rivalries, sources] = await Promise.all([repo.rivalries(), repo.sources()]);
  const src = new Map(sources.map((s) => [s.key, s]));

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title}>
        {t.intro}
      </PageHeader>
      <div className="mx-auto grid max-w-6xl gap-5 px-4 pt-10 sm:px-6 lg:grid-cols-2">
        {rivalries.map((r) => {
          const rec = headToHead(r.matches);
          const last = chronological(r.matches).at(-1);
          return (
            <Link key={r.slug} href={href(`/rivalries/${r.slug}`)} className="card focus-ring group relative overflow-hidden p-6 transition-colors hover:border-white/20 sm:p-8">
              <div className="stripes absolute inset-y-0 start-0 w-1.5 opacity-80" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-glow">{t.vs(r.opponent)}</p>
              <h2 className="mt-2 font-display text-3xl font-semibold uppercase tracking-tight sm:text-4xl">{r.name}</h2>
              <p className="mt-2 text-sm text-soft">{r.tagline}</p>
              <div className="mt-8">
                <RecordBar record={rec} opponent={r.opponentShort} />
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
                <span>{t.meetingsGoals(rec.played, rec.goalsFor, rec.goalsAgainst)}</span>
                {last && <span>{t.last(scoreline(locale, last, r.opponentShort), matchDate(locale, last))}</span>}
              </div>
              <span className="mt-6 inline-block text-sm font-medium text-white">
                {t.openHub(r.slug)} <span className="flip-rtl inline-block transition-transform group-hover:translate-x-0.5">→</span>
              </span>
            </Link>
          );
        })}
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SourceNote>
          {t.sourceBefore}
          {rivalries.map((r, i) => (
            <span key={r.slug}>
              {i > 0 && t.and}
              <a className="underline decoration-line underline-offset-4 hover:text-soft" href={src.get(r.source)?.url}>
                {src.get(r.source)?.title ?? r.source}
              </a>
            </span>
          ))}
          {t.sourceAfter}
        </SourceNote>
      </div>
    </>
  );
}
