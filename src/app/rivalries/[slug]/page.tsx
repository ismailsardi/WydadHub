import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MatchExplorer } from "@/components/match-explorer";
import { DecadeResults, FormStrip, Legend, MomentumChart } from "@/components/rivalry-charts";
import { RecordBar } from "@/components/rivalry-record";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import { getRepository } from "@/lib/data";
import { COMPETITION_LABEL, formatDate, formatMatchDate, type HeadToHead, rivalryStats, scoreline, type Streak } from "@/lib/rivalries";
import type { RivalryMatch } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const repo = await getRepository();
  return (await repo.rivalries()).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = (await (await getRepository()).rivalries()).find((x) => x.slug === slug);
  if (!r) return {};
  return { title: `${r.name}: Wydad vs ${r.opponent}`, description: `Head-to-head record, biggest wins, streaks and every result between Wydad and ${r.opponent}.` };
}

function recordLine(r: HeadToHead) {
  return (
    <>
      <span className="block">
        W{r.wins} D{r.draws} L{r.losses}
      </span>
      <span className="block text-xs text-muted">
        Goals {r.goalsFor}–{r.goalsAgainst}
      </span>
    </>
  );
}

function WinList({ title, matches, opponentShort, tone }: { title: string; matches: RivalryMatch[]; opponentShort: string; tone: "red" | "rival" }) {
  return (
    <div className="card overflow-hidden">
      <div className={`h-1 ${tone === "red" ? "bg-red-wac" : "bg-rival"}`} aria-hidden="true" />
      <div className="p-5">
        <h3 className="font-display text-xl font-semibold uppercase tracking-tight">{title}</h3>
        <ol className="mt-4 space-y-3">
          {matches.map((m, i) => (
            <li key={i} className="flex items-baseline justify-between gap-3">
              <div>
                <div className="font-medium text-white">{scoreline(m, opponentShort)}</div>
                <div className="text-xs text-muted">
                  {formatMatchDate(m)} · {COMPETITION_LABEL[m.competition]}
                </div>
              </div>
              <span className="shrink-0 rounded-md bg-white/[0.06] px-2 py-0.5 text-xs tabular-nums text-soft">
                by {Math.abs(m.wydad - m.opponent)}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function StreakTile({ label, streak, tone }: { label: string; streak: Streak | null; tone: "red" | "rival" }) {
  if (!streak) return null;
  return (
    <div className="card relative overflow-hidden p-5">
      <div className={`absolute inset-y-0 left-0 w-1 ${tone === "red" ? "bg-red-wac" : "bg-rival"}`} aria-hidden="true" />
      <div className="font-display text-5xl font-semibold leading-none tabular-nums">{streak.length}</div>
      <div className="mt-3 text-sm font-medium text-white">{label}</div>
      <div className="mt-1 text-xs text-muted">
        {formatMatchDate(streak.from)} to {formatMatchDate(streak.to)}
      </div>
    </div>
  );
}

export default async function RivalryPage({ params }: Props) {
  const { slug } = await params;
  const repo = await getRepository();
  const [rivalries, sources] = await Promise.all([repo.rivalries(), repo.sources()]);
  const r = rivalries.find((x) => x.slug === slug);
  if (!r) notFound();
  const s = rivalryStats(r);
  const src = sources.find((x) => x.key === r.source);
  const opp = r.opponentShort;
  const undated = r.matches.filter((m) => !m.date).length;

  return (
    <>
      <PageHeader eyebrow={`Wydad vs ${r.opponent}`} title={r.name}>
        {r.tagline}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="card p-6 sm:p-8 lg:col-span-2">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold uppercase tracking-tight">All-time record</h2>
              <span className="text-sm text-muted">
                {s.total.played} meetings · goals {s.total.goalsFor}–{s.total.goalsAgainst}
              </span>
            </div>
            <RecordBar record={s.total} opponent={opp} />
          </div>
          <div className="card flex flex-col justify-between gap-6 p-6">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Last 10 meetings</h2>
              <div className="mt-3">
                <FormStrip matches={s.recent} opponentShort={opp} />
              </div>
              <p className="mt-2 text-xs text-muted">Oldest on the left. Hover or focus a result for the score.</p>
            </div>
            <dl className="grid grid-cols-2 gap-4 text-sm lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">Wydad at home</dt>
                <dd className="mt-1 tabular-nums text-white">{recordLine(s.homeAway.home)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Wydad away</dt>
                <dd className="mt-1 tabular-nums text-white">{recordLine(s.homeAway.away)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <Section title="By competition">
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-muted">
                <tr className="border-b border-line">
                  <th className="px-5 py-3 font-medium">Competition</th>
                  <th className="px-3 py-3 text-right font-medium">Played</th>
                  <th className="px-3 py-3 text-right font-medium">Wydad</th>
                  <th className="px-3 py-3 text-right font-medium">Draws</th>
                  <th className="px-3 py-3 text-right font-medium">{opp}</th>
                  <th className="px-5 py-3 text-right font-medium">Goals</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {s.competitions.map(({ competition, record }) => (
                  <tr key={competition} className="border-b border-line/60 last:border-0">
                    <td className="px-5 py-3 font-medium text-white">{COMPETITION_LABEL[competition]}</td>
                    <td className="px-3 py-3 text-right text-soft">{record.played}</td>
                    <td className="px-3 py-3 text-right text-soft">{record.wins}</td>
                    <td className="px-3 py-3 text-right text-soft">{record.draws}</td>
                    <td className="px-3 py-3 text-right text-soft">{record.losses}</td>
                    <td className="px-5 py-3 text-right text-soft">
                      {record.goalsFor}–{record.goalsAgainst}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="How the balance moved">
          <div className="space-y-4">
            <MomentumChart points={s.momentum} opponent={r.opponent} opponentShort={opp} />
            <DecadeResults data={s.decades} opponent={opp} />
          </div>
        </Section>

        <Section title="Biggest wins">
          <div className="grid gap-4 md:grid-cols-2">
            <WinList title="Wydad" matches={s.biggestWydad} opponentShort={opp} tone="red" />
            <WinList title={r.opponent} matches={s.biggestOpponent} opponentShort={opp} tone="rival" />
          </div>
        </Section>

        <Section title="Streaks">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StreakTile label="Wydad wins in a row" streak={s.wydadWinRun} tone="red" />
            <StreakTile label="Wydad unbeaten run" streak={s.wydadUnbeaten} tone="red" />
            <StreakTile label={`${opp} wins in a row`} streak={s.opponentWinRun} tone="rival" />
            <StreakTile label={`${opp} unbeaten run`} streak={s.opponentUnbeaten} tone="rival" />
          </div>
          {undated > 0 && (
            <SourceNote>
              {undated} early meetings have no recorded date, so streaks place them by season and league round.
            </SourceNote>
          )}
        </Section>

        {(r.topScorers.length > 0 || r.appearances.length > 0) && (
          <Section title="The players">
            <div className="grid gap-4 lg:grid-cols-5">
              {r.topScorers.length > 0 && (
                <div className="card overflow-x-auto lg:col-span-3">
                  <table className="w-full min-w-[30rem] text-left text-sm">
                    <caption className="px-5 pt-5 text-left font-display text-xl font-semibold uppercase tracking-tight">Top scorers in the derby</caption>
                    <thead className="text-xs uppercase tracking-wider text-muted">
                      <tr className="border-b border-line">
                        <th className="px-5 py-3 font-medium">Player</th>
                        <th className="px-3 py-3 font-medium">Scored for</th>
                        <th className="px-3 py-3 text-right font-medium">League</th>
                        <th className="px-3 py-3 text-right font-medium">Cup</th>
                        <th className="px-5 py-3 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {r.topScorers.map((p) => (
                        <tr key={p.name} className="border-b border-line/60 last:border-0">
                          <td className="px-5 py-2.5 font-medium text-white">{p.name}</td>
                          <td className="px-3 py-2.5 text-soft">{p.club}</td>
                          <td className="px-3 py-2.5 text-right text-soft">{p.league}</td>
                          <td className="px-3 py-2.5 text-right text-soft">{p.cup + p.arab}</td>
                          <td className="px-5 py-2.5 text-right font-semibold text-white">{p.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="px-5 pb-4 text-xs text-muted">Cup includes the Throne Cup and the Arab Champions Cup.</p>
                </div>
              )}
              {r.appearances.length > 0 && (
                <div className="card p-5 lg:col-span-2">
                  <h3 className="font-display text-xl font-semibold uppercase tracking-tight">Most derby appearances</h3>
                  <ol className="mt-4 space-y-2.5">
                    {r.appearances.map((p) => {
                      const max = r.appearances[0].apps;
                      return (
                        <li key={p.name}>
                          <div className="flex justify-between text-sm">
                            <span className="text-white">
                              {p.name} <span className="text-xs text-muted">{p.club}</span>
                            </span>
                            <span className="tabular-nums text-soft">{p.apps}</span>
                          </div>
                          <div className="mt-1 h-1.5 rounded-full bg-white/[0.05]">
                            <div className={`h-full rounded-full ${p.club === "Wydad" ? "bg-red-wac" : "bg-rival"}`} style={{ width: `${(p.apps / max) * 100}%` }} />
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </div>
          </Section>
        )}

        {r.hatTricks.length > 0 && (
          <Section title="Hat-tricks">
            <div className="grid gap-3 sm:grid-cols-3">
              {r.hatTricks.map((h) => (
                <article key={h.name} className="card relative overflow-hidden p-5">
                  <div className={`absolute inset-y-0 left-0 w-1 ${h.club === "Wydad" ? "bg-red-wac" : "bg-rival"}`} aria-hidden="true" />
                  <h3 className="font-medium text-white">{h.name}</h3>
                  <p className="text-xs text-muted">for {h.club}</p>
                  <p className="mt-3 font-display text-2xl font-semibold">{h.score}</p>
                  <p className="text-xs text-muted">
                    {formatDate(h.date)} · {h.competition}
                  </p>
                </article>
              ))}
            </div>
          </Section>
        )}

        <Section title="Moments">
          <ol className="relative space-y-6 border-l border-line pl-6">
            {[...r.moments]
              .sort((a, b) => (a.date < b.date ? -1 : 1))
              .map((m) => (
                <li key={m.date} className="relative">
                  <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-red-wac ring-4 ring-ink" aria-hidden="true" />
                  <div className="text-xs uppercase tracking-wider text-muted">{formatDate(m.date)}</div>
                  <h3 className="mt-1 font-medium text-white">{m.title}</h3>
                  <p className="mt-1 max-w-2xl text-sm text-soft">{m.text}</p>
                </li>
              ))}
          </ol>
        </Section>

        <Section title="Every meeting" action={<Legend opponent={opp} />}>
          <MatchExplorer matches={r.matches} opponentShort={opp} />
        </Section>

        <div className="space-y-1">
          <SourceNote>
            Results, scorers and appearances from{" "}
            <a className="underline decoration-line underline-offset-4 hover:text-soft" href={src?.url}>
              {src?.title ?? r.source}
            </a>{" "}
            (
            <a className="underline decoration-line underline-offset-4 hover:text-soft" href={`https://en.wikipedia.org/w/index.php?oldid=${r.sourceRevision}`}>
              revision used
            </a>
            {src ? `, retrieved ${src.retrievedAt}` : ""}). Totals, streaks and charts are worked out from the listed results, counting the score on the day. {r.sourceSummary.note}
          </SourceNote>
          <p className="text-xs text-muted">
            <Link href="/rivalries" className="underline decoration-line underline-offset-4 hover:text-soft">
              ← All rivalries
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
