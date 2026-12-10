import type { Metadata } from "next";
import Link from "next/link";
import { RecordBar } from "@/components/rivalry-record";
import { PageHeader, SourceNote } from "@/components/ui";
import { getRepository } from "@/lib/data";
import { chronological, formatMatchDate, headToHead, scoreline } from "@/lib/rivalries";

export const metadata: Metadata = {
  title: "Rivalries",
  description: "Wydad’s head-to-head record in the Casablanca derby against Raja and the Moroccan Classico against AS FAR.",
};

export default async function RivalriesPage() {
  const repo = await getRepository();
  const [rivalries, sources] = await Promise.all([repo.rivalries(), repo.sources()]);
  const src = new Map(sources.map((s) => [s.key, s]));

  return (
    <>
      <PageHeader eyebrow="Head to head" title="Rivalries">
        Every recorded meeting with Raja and AS FAR: the full record, the biggest wins, the streaks and the players who decided them.
      </PageHeader>
      <div className="mx-auto grid max-w-6xl gap-5 px-4 pt-10 sm:px-6 lg:grid-cols-2">
        {rivalries.map((r) => {
          const rec = headToHead(r.matches);
          const last = chronological(r.matches).at(-1);
          return (
            <Link key={r.slug} href={`/rivalries/${r.slug}`} className="card focus-ring group relative overflow-hidden p-6 transition-colors hover:border-white/20 sm:p-8">
              <div className="stripes absolute inset-y-0 left-0 w-1.5 opacity-80" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-glow">Wydad vs {r.opponent}</p>
              <h2 className="mt-2 font-display text-3xl font-semibold uppercase tracking-tight sm:text-4xl">{r.name}</h2>
              <p className="mt-2 text-sm text-soft">{r.tagline}</p>
              <div className="mt-8">
                <RecordBar record={rec} opponent={r.opponentShort} />
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
                <span>
                  {rec.played} meetings · goals {rec.goalsFor}–{rec.goalsAgainst}
                </span>
                {last && (
                  <span>
                    Last: {scoreline(last, r.opponentShort)}, {formatMatchDate(last)}
                  </span>
                )}
              </div>
              <span className="mt-6 inline-block text-sm font-medium text-white">
                Open the {r.name.toLowerCase().includes("derby") ? "derby" : "classico"} hub <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
              </span>
            </Link>
          );
        })}
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SourceNote>
          Results from{" "}
          {rivalries.map((r, i) => (
            <span key={r.slug}>
              {i > 0 && " and "}
              <a className="underline decoration-line underline-offset-4 hover:text-soft" href={src.get(r.source)?.url}>
                {src.get(r.source)?.title ?? r.source}
              </a>
            </span>
          ))}
          . Records count the score on the day, so cup ties settled after a draw count as draws.
        </SourceNote>
      </div>
    </>
  );
}
