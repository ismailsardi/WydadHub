import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/about", t.about.metaTitle, t.about.intro);
}

export default async function AboutPage({ params }: Props) {
  const { locale, t } = await getI18n(params);
  const sources = await (await getRepository(locale)).sources();
  const a = t.about;
  return (
    <>
      <PageHeader eyebrow={a.eyebrow} title={a.title}>
        {a.intro}
      </PageHeader>
      <div className="mx-auto max-w-3xl space-y-12 px-4 pt-10 sm:px-6">
        <Section title={a.sources}>
          <ul className="card divide-y divide-line">
            {sources.map((s) => (
              <li key={s.key} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                <a href={s.url} className="font-medium text-white underline decoration-line underline-offset-4 hover:decoration-red-wac">
                  {s.title}
                </a>
                <span className="text-xs text-muted">{a.retrieved(s.retrievedAt)}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title={a.how}>
          <ol className="space-y-4 text-soft">
            {a.steps.map((step) => (
              <li key={step.title}>
                <span className="font-semibold text-white">{step.title}</span> {step.text}
              </li>
            ))}
          </ol>
        </Section>
        <Section title={a.languagesTitle}>
          <p className="text-soft">{a.languages}</p>
        </Section>
        <Section title={a.disclaimerTitle}>
          <p className="text-soft">{a.disclaimer}</p>
        </Section>
      </div>
    </>
  );
}
