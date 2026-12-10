import type { Metadata } from "next";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/records", t.records.metaTitle, t.records.metaDescription);
}

export default async function RecordsPage({ params }: Props) {
  const { locale, t } = await getI18n(params);
  const records = await (await getRepository(locale)).records();
  const categories = [...new Set(records.map((r) => r.category))];

  return (
    <>
      <PageHeader eyebrow={t.records.eyebrow} title={t.records.title}>
        {t.records.intro}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        {categories.map((cat) => (
          <Section key={cat} title={t.records.category[cat] ?? cat}>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {records
                .filter((r) => r.category === cat)
                .map((r) => (
                  <article key={r.slug} className="card group relative overflow-hidden p-5">
                    <div className="absolute inset-y-0 start-0 w-1 bg-red-wac opacity-60 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                    <div className="font-display text-5xl font-bold leading-none tabular-nums">
                      <bdi dir="ltr">{r.value}</bdi>
                    </div>
                    <h3 className="mt-3 font-medium text-white">{r.label}</h3>
                    {r.detail && <p className="mt-1 text-sm text-muted">{r.detail}</p>}
                  </article>
                ))}
            </div>
          </Section>
        ))}
        <SourceNote>{t.records.source}</SourceNote>
      </div>
    </>
  );
}
