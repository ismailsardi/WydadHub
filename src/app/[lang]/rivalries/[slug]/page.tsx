import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MatchExplorer } from "@/components/match-explorer";
import { DecadeResults, FormStrip, Legend, MomentumChart } from "@/components/rivalry-charts";
import { RecordBar } from "@/components/rivalry-record";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import type { Locale, Messages } from "@/i18n";
import { getI18n, pageMetadata } from "@/i18n/server";
import { clubText, matchDate, partialDate, scoreline } from "@/i18n/sport";
import { getRepository } from "@/lib/data";
import { type HeadToHead, rivalryStats, type Streak } from "@/lib/rivalries";
import type { RivalryMatch } from "@/lib/types";

type Props = { params: Promise<{ lang: string; slug: string }> };
type Text = Messages["rivalry"];

export async function generateStaticParams() {
  const repo = await getRepository();
  return (await repo.rivalries()).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { locale, t } = await getI18n(params);
  const r = (await (await getRepository(locale)).rivalries()).find((x) => x.slug === slug);
  if (!r) return {};
  return pageMetadata(locale, `/rivalries/${r.slug}`, t.rivalry.detailTitle(r.name, r.opponent), t.rivalry.detailDescription(r.opponent));
}

function recordLine(r: HeadToHead, t: Text) {
  return (
    <>
      <span className="block">{t.recordWdl(r.wins, r.draws, r.losses)}</span>
      <span className="block text-xs text-muted">{t.goals(r.goalsFor, r.goalsAgainst)}</span>
    </>
  );
}

type Ctx = { locale: Locale; t: Text };

function WinList({ title, matches, opponentShort, tone, ctx }: { title: string; matches: RivalryMatch[]; opponentShort: string; tone: "red" | "rival"; ctx: Ctx }) {
  const { locale, t } = ctx;
  return (
    <div className="card overflow-hidden">
      <div className={`h-1 ${tone === "red" ? "bg-red-wac" : "bg-rival"}`} aria-hidden="true" />
      <div className="p-5">
        <h3 className="font-display text-xl font-semibold uppercase tracking-tight">{title}</h3>
        <ol className="mt-4 space-y-3">
          {matches.map((m, i) => (
            <li key={i} className="flex items-baseline justify-between gap-3">
              <div>
                <div className="font-medium text-white">{scoreline(locale, m, opponentShort)}</div>
                <div className="text-xs text-muted">
                  {matchDate(locale, m)} · {t.competition[m.competition]}
                </div>
              </div>
              <span className="shrink-0 rounded-md bg-white/[0.06] px-2 py-0.5 text-xs tabular-nums text-soft">
                {t.by(Math.abs(m.wydad - m.opponent))}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function StreakTile({ label, streak, tone, ctx }: { label: string; streak: Streak | null; tone: "red" | "rival"; ctx: Ctx }) {
  if (!streak) return null;
  const { locale, t } = ctx;
  return (
    <div className="card relative overflow-hidden p-5">
      <div className={`absolute inset-y-0 start-0 w-1 ${tone === "red" ? "bg-red-wac" : "bg-rival"}`} aria-hidden="true" />
      <div className="font-display text-5xl font-semibold leading-none tabular-nums">{streak.length}</div>
      <div className="mt-3 text-sm font-medium text-white">{label}</div>
      <div className="mt-1 text-xs text-muted">
        {t.fromTo(matchDate(locale, streak.from), matchDate(locale, streak.to))}
      </div>
    </div>
  );
}

export default async function RivalryPage({ params }: Props) {
  const { slug } = await params;
  const { locale, t: all, href } = await getI18n(params);
  const t = all.rivalry;
  const ctx: Ctx = { locale, t };
  const repo = await getRepository(locale);
  const [rivalries, sources] = await Promise.all([repo.rivalries(), repo.sources()]);
  const r = rivalries.find((x) => x.slug === slug);
  if (!r) notFound();
  const s = rivalryStats(r);
  const src = sources.find((x) => x.key === r.source);
  const opp = r.opponentShort;
  const undated = r.matches.filter((m) => !m.date).length;

  return (
    <>
      <PageHeader eyebrow={t.vs(r.opponent)} title={r.name}>
        {r.tagline}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="card p-6 sm:p-8 lg:col-span-2">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold uppercase tracking-tight">{t.allTime}</h2>
              <span className="text-sm text-muted">{t.meetingsGoals(s.total.played, s.total.goalsFor, s.total.goalsAgainst)}</span>
            </div>
            <RecordBar record={s.total} opponent={opp} />
          </div>
          <div className="card flex flex-col justify-between gap-6 p-6">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">{t.last10}</h2>
              <div className="mt-3">
                <FormStrip matches={s.recent} opponentShort={opp} />
              </div>
              <p className="mt-2 text-xs text-muted">{t.last10Hint}</p>
            </div>
            <dl className="grid grid-cols-2 gap-4 text-sm lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">{t.atHome}</dt>
                <dd className="mt-1 tabular-nums text-white">{recordLine(s.homeAway.home, t)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t.awayFrom}</dt>
                <dd className="mt-1 tabular-nums text-white">{recordLine(s.homeAway.away, t)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <Section title={t.byCompetition}>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[34rem] text-start text-sm">
              <thead className="text-xs uppercase tracking-wider text-muted">
                <tr className="border-b border-line">
                  <th className="px-5 py-3 text-start font-medium">{t.competitionCol}</th>
                  <th className="px-3 py-3 text-end font-medium">{t.played}</th>
                  <th className="px-3 py-3 text-end font-medium">{t.wydad}</th>
                  <th className="px-3 py-3 text-end font-medium">{t.draws}</th>
                  <th className="px-3 py-3 text-end font-medium">{opp}</th>
                  <th className="px-5 py-3 text-end font-medium">{t.goalsCol}</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {s.competitions.map(({ competition, record }) => (
                  <tr key={competition} className="border-b border-line/60 last:border-0">
                    <td className="px-5 py-3 font-medium text-white">{t.competition[competition]}</td>
                    <td className="px-3 py-3 text-end text-soft">{record.played}</td>
                    <td className="px-3 py-3 text-end text-soft">{record.wins}</td>
                    <td className="px-3 py-3 text-end text-soft">{record.draws}</td>
                    <td className="px-3 py-3 text-end text-soft">{record.losses}</td>
                    <td className="px-5 py-3 text-end text-soft" dir="ltr">
                      {record.goalsFor}–{record.goalsAgainst}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title={t.balance}>
          <div className="space-y-4">
            <MomentumChart points={s.momentum} opponent={r.opponent} opponentShort={opp} />
            <DecadeResults data={s.decades} opponent={opp} />
          </div>
        </Section>

        <Section title={t.biggestWins}>
          <div className="grid gap-4 md:grid-cols-2">
            <WinList title={t.wydad} matches={s.biggestWydad} opponentShort={opp} tone="red" ctx={ctx} />
            <WinList title={r.opponent} matches={s.biggestOpponent} opponentShort={opp} tone="rival" ctx={ctx} />
          </div>
        </Section>

        <Section title={t.streaks}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StreakTile label={t.wydadWinRun} streak={s.wydadWinRun} tone="red" ctx={ctx} />
            <StreakTile label={t.wydadUnbeaten} streak={s.wydadUnbeaten} tone="red" ctx={ctx} />
            <StreakTile label={t.opponentWinRun(opp)} streak={s.opponentWinRun} tone="rival" ctx={ctx} />
            <StreakTile label={t.opponentUnbeaten(opp)} streak={s.opponentUnbeaten} tone="rival" ctx={ctx} />
          </div>
          {undated > 0 && (
            <SourceNote>{t.undated(undated)}</SourceNote>
          )}
        </Section>

        {(r.topScorers.length > 0 || r.appearances.length > 0) && (
          <Section title={t.players}>
            <div className="grid gap-4 lg:grid-cols-5">
              {r.topScorers.length > 0 && (
                <div className="card overflow-x-auto lg:col-span-3">
                  <table className="w-full min-w-[30rem] text-start text-sm">
                    <caption className="px-5 pt-5 text-start font-display text-xl font-semibold uppercase tracking-tight">{t.topScorers}</caption>
                    <thead className="text-xs uppercase tracking-wider text-muted">
                      <tr className="border-b border-line">
                        <th className="px-5 py-3 text-start font-medium">{t.player}</th>
                        <th className="px-3 py-3 text-start font-medium">{t.scoredFor}</th>
                        <th className="px-3 py-3 text-end font-medium">{t.league}</th>
                        <th className="px-3 py-3 text-end font-medium">{t.cup}</th>
                        <th className="px-5 py-3 text-end font-medium">{t.total}</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {r.topScorers.map((p) => (
                        <tr key={p.name} className="border-b border-line/60 last:border-0">
                          <td className="px-5 py-2.5 font-medium text-white">{p.name}</td>
                          <td className="px-3 py-2.5 text-soft">{clubText(locale, p.club)}</td>
                          <td className="px-3 py-2.5 text-end text-soft">{p.league}</td>
                          <td className="px-3 py-2.5 text-end text-soft">{p.cup + p.arab}</td>
                          <td className="px-5 py-2.5 text-end font-semibold text-white">{p.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="px-5 pb-4 text-xs text-muted">{t.cupNote}</p>
                </div>
              )}
              {r.appearances.length > 0 && (
                <div className="card p-5 lg:col-span-2">
                  <h3 className="font-display text-xl font-semibold uppercase tracking-tight">{t.mostApps}</h3>
                  <ol className="mt-4 space-y-2.5">
                    {r.appearances.map((p) => {
                      const max = r.appearances[0].apps;
                      return (
                        <li key={p.name}>
                          <div className="flex justify-between text-sm">
                            <span className="text-white">
                              {p.name} <span className="text-xs text-muted">{clubText(locale, p.club)}</span>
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
          <Section title={t.hatTricks}>
            <div className="grid gap-3 sm:grid-cols-3">
              {r.hatTricks.map((h) => (
                <article key={h.name} className="card relative overflow-hidden p-5">
                  <div className={`absolute inset-y-0 start-0 w-1 ${h.club === "Wydad" ? "bg-red-wac" : "bg-rival"}`} aria-hidden="true" />
                  <h3 className="font-medium text-white">{h.name}</h3>
                  <p className="text-xs text-muted">{t.forClub(clubText(locale, h.club))}</p>
                  <p className="mt-3 font-display text-2xl font-semibold">{clubText(locale, h.score)}</p>
                  <p className="text-xs text-muted">
                    {partialDate(locale, h.date)} · <bdi dir="ltr">{h.competition.split(" ")[0]}</bdi> {t.competition.league}
                  </p>
                </article>
              ))}
            </div>
          </Section>
        )}

        <Section title={t.moments}>
          <ol className="relative space-y-6 border-s border-line ps-6">
            {[...r.moments]
              .sort((a, b) => (a.date < b.date ? -1 : 1))
              .map((m) => (
                <li key={m.date} className="relative">
                  <span className="absolute -start-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-red-wac ring-4 ring-ink" aria-hidden="true" />
                  <div className="text-xs uppercase tracking-wider text-muted">{partialDate(locale, m.date)}</div>
                  <h3 className="mt-1 font-medium text-white">{m.title}</h3>
                  <p className="mt-1 max-w-2xl text-sm text-soft">{m.text}</p>
                </li>
              ))}
          </ol>
        </Section>

        <Section title={t.everyMeeting} action={<Legend opponent={opp} />}>
          <MatchExplorer matches={r.matches} opponentShort={opp} />
        </Section>

        <div className="space-y-1">
          <SourceNote>
            {t.detailSourceBefore}
            <a className="underline decoration-line underline-offset-4 hover:text-soft" href={src?.url}>
              {src?.title ?? r.source}
            </a>{" "}
            (
            <a className="underline decoration-line underline-offset-4 hover:text-soft" href={`https://en.wikipedia.org/w/index.php?oldid=${r.sourceRevision}`}>
              {t.revisionUsed}
            </a>
            {src ? t.retrieved(partialDate(locale, src.retrievedAt)) : ""}
            {t.detailSourceAfter} {r.sourceSummary.note}
          </SourceNote>
          <p className="text-xs text-muted">
            <Link href={href("/rivalries")} className="underline decoration-line underline-offset-4 hover:text-soft">
              <span className="flip-rtl inline-block">←</span> {t.allRivalries}
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
