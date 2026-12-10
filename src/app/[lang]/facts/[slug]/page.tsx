import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButtons } from "@/components/share-buttons";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams() {
  const repo = await getRepository();
  return (await repo.facts()).map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  const { slug } = await params;
  const facts = await (await getRepository(locale)).facts();
  const i = facts.findIndex((f) => f.slug === slug);
  if (i === -1) return {};
  return pageMetadata(locale, `/facts/${slug}`, t.fact.metaTitle(i + 1), facts[i].text, `/${locale}/facts/${slug}/opengraph-image`);
}

/** One fact on its own page, so it can be shared with its own image card. */
export default async function FactPage({ params }: Props) {
  const { locale, t, href } = await getI18n(params);
  const { slug } = await params;
  const repo = await getRepository(locale);
  const [facts, sources] = await Promise.all([repo.facts(), repo.sources()]);
  const i = facts.findIndex((f) => f.slug === slug);
  if (i === -1) notFound();
  const fact = facts[i];
  const prev = facts[(i - 1 + facts.length) % facts.length];
  const next = facts[(i + 1) % facts.length];
  const src = sources.find((s) => s.key === fact.source);

  return (
    <div className="relative overflow-hidden">
      <div className="grain absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="absolute -end-24 -top-24 h-96 w-96 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
      <div className="absolute -start-32 bottom-0 h-80 w-80 rounded-full bg-red-wac/20 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-20">
        <Link href={href("/facts")} className="text-sm text-muted hover:text-white">
          <span className="flip-rtl">←</span> {t.fact.back}
        </Link>
        <article className="card relative mt-6 overflow-hidden p-6 sm:p-12">
          <div className="stripes absolute inset-x-0 top-0 h-1.5 opacity-90" aria-hidden="true" />
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t.fact.eyebrow}</p>
            <span className="font-display text-sm text-muted tabular-nums">
              {i + 1} / {facts.length}
            </span>
          </div>
          <h1 className="mt-6 font-display text-3xl font-medium leading-snug sm:text-5xl sm:leading-tight">{fact.text}</h1>
          {src && (
            <p className="mt-6 text-sm text-muted">
              {t.common.source}:{" "}
              <a href={src.url} className="underline decoration-line underline-offset-4 hover:text-soft">
                {src.title}
              </a>
            </p>
          )}
          <div className="mt-8 border-t border-line pt-6">
            <ShareButtons path={href(`/facts/${slug}`)} text={fact.text} />
          </div>
        </article>
        <nav className="mt-6 flex justify-between gap-4 text-sm" aria-label={t.facts.title}>
          <Link href={href(`/facts/${prev.slug}`)} className="text-soft hover:text-white">
            <span className="flip-rtl">←</span> {t.fact.previous}
          </Link>
          <Link href={href(`/facts/${next.slug}`)} className="text-soft hover:text-white">
            {t.fact.next} <span className="flip-rtl">→</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
