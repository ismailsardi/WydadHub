import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AwayMap } from "@/components/away-map";
import { Badge, PageHeader, Section, SourceNote, StatTile } from "@/components/ui";
import { awayMapGeometry } from "@/lib/away-map";
import { countryName, type Locale } from "@/i18n";
import { isolateRanges } from "@/i18n/bidi";
import { getI18n, pageMetadata } from "@/i18n/server";
import {
  awayDestinations,
  campaignSlug,
  continental,
  matchesOf,
  parseScore,
  recordOf,
  sortedCampaigns,
  stagesOf,
  type Campaign,
  type Tie,
} from "@/lib/continental";
import { continentalText } from "@/lib/continental-text";

type Text = ReturnType<typeof continentalText>;

type Props = { params: Promise<{ lang: string; slug: string }> };

const bySlug = (slug: string) => sortedCampaigns().find((c) => campaignSlug(c) === slug);

export function generateStaticParams() {
  return continental.campaigns.map((c) => ({ slug: campaignSlug(c) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await getI18n(params);
  const c = bySlug((await params).slug);
  if (!c) return {};
  const ct = continentalText(locale);
  const name = ct.name(c);
  return pageMetadata(locale, `/continental/${campaignSlug(c)}`, `${c.season} ${name}`, ct.t.campaignMeta(c.season, name));
}

export default async function CampaignPage({ params }: Props) {
  const { slug } = await params;
  const { locale, t: messages, href } = await getI18n(params);
  const ct = continentalText(locale);
  const { t } = ct;
  const all = sortedCampaigns();
  const idx = all.findIndex((c) => campaignSlug(c) === slug);
  if (idx === -1) notFound();
  const c = all[idx];
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const outcome = ct.outcome(c);
  const record = recordOf([c]);
  const geo = ct.geo(awayMapGeometry(awayDestinations([c])));
  const name = ct.name(c);
  const stages = stagesOf(c);
  const sameComp = all.filter((x) => x.competition === c.competition);

  return (
    <>
      <PageHeader eyebrow={name} title={<bdi dir="ltr">{c.season}</bdi>}>
        <span className="flex flex-wrap items-center gap-2">
          <Badge tone={outcome.kind === "winner" ? "gold" : outcome.kind === "runner-up" ? "default" : "red"}>{outcome.label}</Badge>
          {c.note && <span className="text-sm text-muted">{ct.note(c.note)}</span>}
        </span>
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatTile value={record.played} label={t.matches} accent={outcome.kind === "winner"} />
          <StatTile value={<bdi dir="ltr">{`${record.won}-${record.drawn}-${record.lost}`}</bdi>} label={t.wdlLabel} />
          <StatTile value={<bdi dir="ltr">{`${record.goalsFor}:${record.goalsAgainst}`}</bdi>} label={t.goalsLabel} />
          <StatTile value={stages.length} label={t.roundsLabel(stages.length)} detail={outcome.label} />
        </div>

        <Section title={t.roundByRound}>
          <ol className="relative space-y-4 border-s border-line ps-6 sm:ps-8">
            {stages.map((s, i) => (
              <li key={i} className="relative">
                <StepDot through={s.kind === "group" ? !!c.groupThrough : !!s.tie.through} final={s.kind === "tie" && s.tie.round === "Final"} />
                {s.kind === "tie" ? <TieCard tie={s.tie} ct={ct} locale={locale} /> : <GroupCard rows={s.rows} campaign={c} ct={ct} locale={locale} />}
              </li>
            ))}
          </ol>
        </Section>

        {geo.pins.length > 0 && (
          <Section title={t.awayTrips}>
            <AwayMap
              geo={geo}
              title={`${locale === "ar" ? isolateRanges(c.season) : c.season} ${name}`}
              caption={t.campaignMapCaption}
              showCampaign={false}
            />
          </Section>
        )}

        {sameComp.length > 1 && (
          <Section title={t.otherCampaigns(ct.competition(c.competition))}>
            <ul className="flex flex-wrap gap-2">
              {sameComp.map((x) => {
                const s = campaignSlug(x);
                const o = ct.outcome(x);
                return (
                  <li key={s}>
                    <Link
                      href={href(`/continental/${s}`)}
                      aria-current={s === slug ? "page" : undefined}
                      className={`focus-ring block rounded-lg border px-3 py-1.5 text-sm tabular-nums transition-colors ${
                        s === slug ? "border-red-wac bg-red-wac/15 text-white" : o.kind === "winner" ? "border-gold/40 text-gold hover:border-gold" : "border-line text-soft hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <bdi dir="ltr">{x.season}</bdi>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Section>
        )}

        <SourceNote>
          {messages.common.source}:{" "}
          <a href={c.source} className="underline underline-offset-4 hover:text-soft">
            {sourceLabel(c.source, t.tournamentArticle)}
          </a>
          {t.via}
          <a href={continental.sources.main} className="underline underline-offset-4 hover:text-soft">
            {t.sourceLink}
          </a>
          {t.scoresNote}
        </SourceNote>

        <nav className="flex justify-between gap-4 border-t border-line pt-6 text-sm" aria-label={t.campaignNav}>
          {prev ? (
            <Link href={href(`/continental/${campaignSlug(prev)}`)} className="text-soft hover:text-white">
              <span className="flip-rtl inline-block">←</span> <bdi dir="ltr">{prev.season}</bdi> {ct.competition(prev.competition)}
            </Link>
          ) : (
            <Link href={href("/continental")} className="text-soft hover:text-white">
              <span className="flip-rtl inline-block">←</span> {t.allCampaigns}
            </Link>
          )}
          {next && (
            <Link href={href(`/continental/${campaignSlug(next)}`)} className="text-end text-soft hover:text-white">
              <bdi dir="ltr">{next.season}</bdi> {ct.competition(next.competition)} <span className="flip-rtl inline-block">→</span>
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}

function sourceLabel(url: string, tournamentArticle: string) {
  if (url.includes("rsssf.org")) return "RSSSF";
  if (url.includes("ahram.org.eg")) return "Ahram Online";
  if (url.includes("wikipedia.org/wiki/Wydad")) return "Wikipedia";
  if (url.includes("wikipedia.org")) return tournamentArticle;
  return new URL(url).hostname;
}

function StepDot({ through, final }: { through: boolean; final: boolean }) {
  const tone = through ? (final ? "bg-gold ring-gold/25" : "bg-red-wac ring-red-wac/25") : "bg-panel-2 ring-white/10 border border-white/30";
  return <span className={`absolute -start-[31px] top-6 h-3.5 w-3.5 rounded-full ring-4 sm:-start-[39px] ${tone}`} aria-hidden="true" />;
}

const RESULT_TONE = { W: "text-emerald-400", D: "text-white", L: "text-red-glow" } as const;

function Score({ label, score, ct }: { label: string; score?: string; ct: Text }) {
  if (!score) return null;
  const r = parseScore(score)?.result;
  return (
    <div className="min-w-[72px]">
      <div className="text-[11px] uppercase tracking-wider text-muted">{label}</div>
      <div dir="ltr" className={`text-start font-display text-2xl tabular-nums ${r ? RESULT_TONE[r] : "text-sm text-muted"}`}>
        {ct.score(score)}
      </div>
    </div>
  );
}

function Opponent({ name, locale }: { name: string; locale: Locale }) {
  const club = continental.clubs[name];
  return (
    <div>
      <div className="font-display text-xl uppercase tracking-tight sm:text-2xl">{name}</div>
      <div className="text-xs text-muted">{[club?.city, countryName(locale, club?.country)].filter(Boolean).join(locale === "ar" ? "، " : ", ")}</div>
    </div>
  );
}

function TieCard({ tie, ct, locale }: { tie: Tie; ct: Text; locale: Locale }) {
  const { t } = ct;
  const isFinal = tie.round === "Final";
  const pill = tie.through === undefined ? null : isFinal ? (tie.through ? t.wonFinal : t.lostFinal) : tie.through ? t.through : t.knockedOut;
  return (
    <article className={`card p-5 ${isFinal && tie.through ? "border-gold/50" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-red-glow">{ct.round(tie.round)}</h3>
        {pill && <Badge tone={tie.through ? (isFinal ? "gold" : "default") : "red"}>{pill}</Badge>}
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <Opponent name={tie.opponent} locale={locale} />
        <div className="flex gap-5">
          <Score label={t.home} score={tie.home} ct={ct} />
          <Score label={t.away} score={tie.away} ct={ct} />
          <Score label={tie.neutral ? t.neutral : t.match} score={tie.single} ct={ct} />
          {tie.agg && tie.home && tie.away && (
            <div className="min-w-[72px] border-s border-line ps-5">
              <div className="text-[11px] uppercase tracking-wider text-muted">{t.aggregate}</div>
              <div dir="ltr" className="text-start font-display text-2xl tabular-nums text-white">
                {ct.score(tie.agg)}
              </div>
            </div>
          )}
        </div>
      </div>
      {tie.note && <p className="mt-4 text-sm text-soft">{ct.note(tie.note)}</p>}
    </article>
  );
}

function GroupCard({ rows, campaign, ct, locale }: { rows: Tie[]; campaign: Campaign; ct: Text; locale: Locale }) {
  const { t } = ct;
  const r = recordOf([{ ...campaign, ties: rows }]);
  const points = r.won * 3 + r.drawn;
  const twoLegs = rows.some((t) => t.home || t.away);
  return (
    <article className={`card p-5 ${campaign.groupThrough ? "" : "border-red-wac/30"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-red-glow">{t.groupStage}</h3>
        <Badge tone={campaign.groupThrough ? "default" : "red"}>{t.groupBadge(ct.groupFinish(campaign.groupFinish), !!campaign.groupThrough)}</Badge>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-start text-[11px] uppercase tracking-wider text-muted">
              <th className="py-2 pe-3 text-start font-medium">{t.opponent}</th>
              {twoLegs ? (
                <>
                  <th className="px-2 py-2 text-center font-medium sm:px-3">{t.home}</th>
                  <th className="px-2 py-2 text-center font-medium sm:px-3">{t.away}</th>
                </>
              ) : (
                <th className="px-2 py-2 text-center font-medium sm:px-3">{t.result}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.opponent} className="border-t border-line">
                <td className="py-2.5 pe-3">
                  <div className="font-medium text-white">{row.opponent}</div>
                  <div className="text-xs text-muted">{countryName(locale, continental.clubs[row.opponent]?.country)}</div>
                </td>
                {(twoLegs ? [row.home, row.away] : [row.single]).map((s, i) => {
                  const res = s ? parseScore(s)?.result : undefined;
                  return (
                    <td key={i} dir="ltr" className={`px-2 py-2.5 text-center font-display text-lg tabular-nums sm:px-3 ${res ? RESULT_TONE[res] : "text-muted"}`}>
                      {s ? ct.score(s) : "–"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">
        {t.groupSummary(r.won, r.drawn, r.lost, r.goalsFor, r.goalsAgainst, matchesOf(rows[0]).length > 0 ? points : null)}
      </p>
    </article>
  );
}
