import type { Metadata } from "next";
import Link from "next/link";
import { ShareIcon } from "@/components/share-buttons";
import { PageHeader, Section } from "@/components/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/facts", t.facts.metaTitle, t.facts.metaDescription);
}

const CATEGORIES = ["club", "titles", "league", "results", "people"];

export default async function FactsPage({ params }: Props) {
  const { locale, t, href } = await getI18n(params);
  const repo = await getRepository(locale);
  const [facts, sources] = await Promise.all([repo.facts(), repo.sources()]);
  const source = new Map(sources.map((s) => [s.key, s]));
  const known = new Set(CATEGORIES);
  const categories = [...CATEGORIES, ...new Set(facts.map((f) => f.category).filter((c) => !known.has(c)))].filter((c) =>
    facts.some((f) => f.category === c),
  );

  return (
    <>
      <PageHeader eyebrow={t.facts.eyebrow} title={t.facts.title}>
        {t.facts.intro(facts.length)}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        {categories.map((cat) => (
          <Section key={cat} title={t.facts.category[cat] ?? cat}>
            <ul className="grid gap-3 md:grid-cols-2">
              {facts
                .filter((f) => f.category === cat)
                .map((f) => {
                  const src = source.get(f.source);
                  return (
                    <li key={f.slug} id={f.slug} className="card group flex scroll-mt-24 flex-col justify-between gap-3 p-5">
                      <p className="text-base leading-relaxed text-white">{f.text}</p>
                      <div className="flex items-center justify-between gap-3">
                        {src ? (
                          <a href={src.url} className="text-xs text-muted underline decoration-line underline-offset-4 hover:text-soft">
                            {src.title}
                          </a>
                        ) : (
                          <span />
                        )}
                        <Link
                          href={href(`/facts/${f.slug}`)}
                          className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-muted transition-colors hover:bg-white/[0.05] hover:text-white"
                        >
                          <ShareIcon className="h-3.5 w-3.5" /> {t.share.share}
                        </Link>
                      </div>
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
