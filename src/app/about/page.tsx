import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui";
import { getRepository } from "@/lib/data";

export const metadata: Metadata = { title: "About the data" };

export default async function AboutPage() {
  const repo = await getRepository();
  const sources = await repo.sources();
  return (
    <>
      <PageHeader eyebrow="Methodology" title="About the data">
        WydadHub only publishes facts it can trace to a public source. If a number isn’t sourced, it isn’t on the site.
      </PageHeader>
      <div className="mx-auto max-w-3xl space-y-12 px-4 pt-10 sm:px-6">
        <Section title="Sources">
          <ul className="card divide-y divide-line">
            {sources.map((s) => (
              <li key={s.key} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
                <a href={s.url} className="font-medium text-white underline decoration-line underline-offset-4 hover:decoration-red-wac">
                  {s.title}
                </a>
                <span className="text-xs text-muted">Retrieved {s.retrievedAt}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="How it works">
          <ol className="space-y-4 text-soft">
            <li><span className="font-semibold text-white">1. Extract.</span> A Python ETL pulls pages from the Wikipedia API on a weekly GitHub Actions schedule.</li>
            <li><span className="font-semibold text-white">2. Transform.</span> It parses squad and season tables, normalises names and seasons, and validates every row against a schema.</li>
            <li><span className="font-semibold text-white">3. Load.</span> Clean JSON is committed to the repo through a pull request, then seeded into Postgres with Prisma.</li>
            <li><span className="font-semibold text-white">4. Serve.</span> Next.js renders every page statically, so the site is fast and costs nothing to host.</li>
          </ol>
        </Section>
        <Section title="Disclaimer">
          <p className="text-soft">
            WydadHub is an independent fan project and isn’t affiliated with or endorsed by Wydad Athletic Club. It deliberately doesn’t use the club’s
            crest or any copyrighted photography. Spotted a mistake? Open an issue on GitHub.
          </p>
        </Section>
      </div>
    </>
  );
}
