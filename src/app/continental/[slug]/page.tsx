import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AwayMap } from "@/components/away-map";
import { Badge, PageHeader, Section, SourceNote, StatTile } from "@/components/ui";
import { awayMapGeometry } from "@/lib/away-map";
import {
  COMPETITION_LABEL,
  awayDestinations,
  campaignSlug,
  continental,
  matchesOf,
  outcomeOf,
  parseScore,
  recordOf,
  sortedCampaigns,
  stagesOf,
  type Campaign,
  type Tie,
} from "@/lib/continental";
import { countryName } from "@/lib/countries";

type Props = { params: Promise<{ slug: string }> };

const bySlug = (slug: string) => sortedCampaigns().find((c) => campaignSlug(c) === slug);

export function generateStaticParams() {
  return continental.campaigns.map((c) => ({ slug: campaignSlug(c) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = bySlug((await params).slug);
  if (!c) return {};
  return { title: `${c.season} ${c.name}`, description: `Wydad AC in the ${c.season} ${c.name}: every round, result and away trip.` };
}

export default async function CampaignPage({ params }: Props) {
  const { slug } = await params;
  const all = sortedCampaigns();
  const idx = all.findIndex((c) => campaignSlug(c) === slug);
  if (idx === -1) notFound();
  const c = all[idx];
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const outcome = outcomeOf(c);
  const record = recordOf([c]);
  const geo = awayMapGeometry(awayDestinations([c]));
  const sameComp = all.filter((x) => x.competition === c.competition);

  return (
    <>
      <PageHeader eyebrow={c.name} title={c.season}>
        <span className="flex flex-wrap items-center gap-2">
          <Badge tone={outcome.kind === "winner" ? "gold" : outcome.kind === "runner-up" ? "default" : "red"}>{outcome.label}</Badge>
          {c.note && <span className="text-sm text-muted">{c.note}</span>}
        </span>
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatTile value={record.played} label="Matches" accent={outcome.kind === "winner"} />
          <StatTile value={`${record.won}-${record.drawn}-${record.lost}`} label="Won · drawn · lost" />
          <StatTile value={`${record.goalsFor}:${record.goalsAgainst}`} label="Goals for and against" />
          <StatTile value={stagesOf(c).length} label={stagesOf(c).length === 1 ? "Round" : "Rounds"} detail={outcome.label} />
        </div>

        <Section title="Round by round">
          <ol className="relative space-y-4 border-l border-line pl-6 sm:pl-8">
            {stagesOf(c).map((s, i) => (
              <li key={i} className="relative">
                <StepDot through={s.kind === "group" ? !!c.groupThrough : !!s.tie.through} final={s.kind === "tie" && s.tie.round === "Final"} />
                {s.kind === "tie" ? <TieCard tie={s.tie} /> : <GroupCard rows={s.rows} campaign={c} />}
              </li>
            ))}
          </ol>
        </Section>

        {geo.pins.length > 0 && (
          <Section title="Away trips">
            <AwayMap
              geo={geo}
              title={`${c.season} ${c.name}`}
              caption="Pins mark each opponent's home city, which is not always where the away leg was played."
              showCampaign={false}
            />
          </Section>
        )}

        {sameComp.length > 1 && (
          <Section title={`Other ${COMPETITION_LABEL[c.competition]} campaigns`}>
            <ul className="flex flex-wrap gap-2">
              {sameComp.map((x) => {
                const s = campaignSlug(x);
                const o = outcomeOf(x);
                return (
                  <li key={s}>
                    <Link
                      href={`/continental/${s}`}
                      aria-current={s === slug ? "page" : undefined}
                      className={`focus-ring block rounded-lg border px-3 py-1.5 text-sm tabular-nums transition-colors ${
                        s === slug ? "border-red-wac bg-red-wac/15 text-white" : o.kind === "winner" ? "border-gold/40 text-gold hover:border-gold" : "border-line text-soft hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {x.season}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Section>
        )}

        <SourceNote>
          Source:{" "}
          <a href={c.source} className="underline underline-offset-4 hover:text-soft">
            {sourceLabel(c.source)}
          </a>
          , via{" "}
          <a href={continental.sources.main} className="underline underline-offset-4 hover:text-soft">
            Wydad AC in international football (Wikipedia)
          </a>
          . Scores list Wydad’s goals first.
        </SourceNote>

        <nav className="flex justify-between gap-4 border-t border-line pt-6 text-sm" aria-label="Campaign navigation">
          {prev ? (
            <Link href={`/continental/${campaignSlug(prev)}`} className="text-soft hover:text-white">
              ← {prev.season} {COMPETITION_LABEL[prev.competition]}
            </Link>
          ) : (
            <Link href="/continental" className="text-soft hover:text-white">← All campaigns</Link>
          )}
          {next && (
            <Link href={`/continental/${campaignSlug(next)}`} className="text-right text-soft hover:text-white">
              {next.season} {COMPETITION_LABEL[next.competition]} →
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}

function sourceLabel(url: string) {
  if (url.includes("rsssf.org")) return "RSSSF";
  if (url.includes("ahram.org.eg")) return "Ahram Online";
  if (url.includes("wikipedia.org/wiki/Wydad")) return "Wikipedia";
  if (url.includes("wikipedia.org")) return "Wikipedia tournament article";
  return new URL(url).hostname;
}

function StepDot({ through, final }: { through: boolean; final: boolean }) {
  const tone = through ? (final ? "bg-gold ring-gold/25" : "bg-red-wac ring-red-wac/25") : "bg-panel-2 ring-white/10 border border-white/30";
  return <span className={`absolute -left-[31px] top-6 h-3.5 w-3.5 rounded-full ring-4 sm:-left-[39px] ${tone}`} aria-hidden="true" />;
}

const RESULT_TONE = { W: "text-emerald-400", D: "text-white", L: "text-red-glow" } as const;

function Score({ label, score }: { label: string; score?: string }) {
  if (!score) return null;
  const r = parseScore(score)?.result;
  return (
    <div className="min-w-[72px]">
      <div className="text-[11px] uppercase tracking-wider text-muted">{label}</div>
      <div className={`font-display text-2xl tabular-nums ${r ? RESULT_TONE[r] : "text-sm text-muted"}`}>{score}</div>
    </div>
  );
}

function Opponent({ name }: { name: string }) {
  const club = continental.clubs[name];
  return (
    <div>
      <div className="font-display text-xl uppercase tracking-tight sm:text-2xl">{name}</div>
      <div className="text-xs text-muted">{[club?.city, countryName(club?.country)].filter(Boolean).join(", ")}</div>
    </div>
  );
}

function TieCard({ tie }: { tie: Tie }) {
  const isFinal = tie.round === "Final";
  const pill = tie.through === undefined ? null : isFinal ? (tie.through ? "Won the final" : "Lost the final") : tie.through ? "Through" : "Knocked out";
  return (
    <article className={`card p-5 ${isFinal && tie.through ? "border-gold/50" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-red-glow">{tie.round}</h3>
        {pill && <Badge tone={tie.through ? (isFinal ? "gold" : "default") : "red"}>{pill}</Badge>}
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <Opponent name={tie.opponent} />
        <div className="flex gap-5">
          <Score label="Home" score={tie.home} />
          <Score label="Away" score={tie.away} />
          <Score label={tie.neutral ? "Neutral" : "Match"} score={tie.single} />
          {tie.agg && tie.home && tie.away && (
            <div className="min-w-[72px] border-l border-line pl-5">
              <div className="text-[11px] uppercase tracking-wider text-muted">Aggregate</div>
              <div className="font-display text-2xl tabular-nums text-white">{tie.agg}</div>
            </div>
          )}
        </div>
      </div>
      {tie.note && <p className="mt-4 text-sm text-soft">{tie.note}</p>}
    </article>
  );
}

function GroupCard({ rows, campaign }: { rows: Tie[]; campaign: Campaign }) {
  const r = recordOf([{ ...campaign, ties: rows }]);
  const points = r.won * 3 + r.drawn;
  const twoLegs = rows.some((t) => t.home || t.away);
  return (
    <article className={`card p-5 ${campaign.groupThrough ? "" : "border-red-wac/30"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-red-glow">Group stage</h3>
        <Badge tone={campaign.groupThrough ? "default" : "red"}>
          Finished {campaign.groupFinish}
          {campaign.groupThrough ? ", through" : ", out"}
        </Badge>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="py-2 pr-3 font-medium">Opponent</th>
              {twoLegs ? (
                <>
                  <th className="px-2 py-2 text-center font-medium sm:px-3">Home</th>
                  <th className="px-2 py-2 text-center font-medium sm:px-3">Away</th>
                </>
              ) : (
                <th className="px-2 py-2 text-center font-medium sm:px-3">Result</th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.opponent} className="border-t border-line">
                <td className="py-2.5 pr-3">
                  <div className="font-medium text-white">{t.opponent}</div>
                  <div className="text-xs text-muted">{countryName(continental.clubs[t.opponent]?.country)}</div>
                </td>
                {(twoLegs ? [t.home, t.away] : [t.single]).map((s, i) => {
                  const res = s ? parseScore(s)?.result : undefined;
                  return (
                    <td key={i} className={`px-2 py-2.5 text-center font-display sm:px-3 text-lg tabular-nums ${res ? RESULT_TONE[res] : "text-muted"}`}>
                      {s ?? "–"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">
        Wydad’s group games: {r.won} won, {r.drawn} drawn, {r.lost} lost, goals {r.goalsFor}:{r.goalsAgainst}
        {matchesOf(rows[0]).length > 0 ? `, ${points} points` : ""}.
      </p>
    </article>
  );
}
