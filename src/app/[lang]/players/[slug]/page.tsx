import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlayerCard } from "@/components/player-card";
import { Badge, Section } from "@/components/ui";
import { countryName } from "@/i18n";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams() {
  const repo = await getRepository();
  return (await repo.players()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await getI18n(params);
  const { slug } = await params;
  const p = (await (await getRepository(locale)).players()).find((x) => x.slug === slug);
  return pageMetadata(locale, `/players/${slug}`, p?.name ?? "Player", p?.why ?? p?.note ?? undefined);
}

export default async function PlayerPage({ params }: Props) {
  const { locale, t, href } = await getI18n(params);
  const { slug } = await params;
  const players = await (await getRepository(locale)).players();
  const player = players.find((p) => p.slug === slug);
  if (!player) notFound();
  const legend = player.status === "LEGEND";
  const related = players
    .filter((p) => p.slug !== player.slug && p.status === player.status && (legend || p.position === player.position))
    .slice(0, 4);
  // Wikipedia in the reader's language; its search finds the right article from the Latin name.
  const hint = { en: " footballer", fr: " footballeur", ar: "" }[locale];
  const wiki = `https://${locale}.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(player.name + hint)}`;

  return (
    <>
      <div className="relative overflow-hidden border-b border-line">
        <div className="grain absolute inset-0" aria-hidden="true" />
        <div className={`absolute -end-20 -top-20 h-80 w-80 rounded-full blur-3xl ${legend ? "bg-gold/15" : "bg-red-wac/25"}`} aria-hidden="true" />
        <span
          className={`pointer-events-none absolute -bottom-10 end-4 font-display text-[14rem] font-bold leading-none sm:end-10 sm:text-[20rem] ${legend ? "text-gold/10" : "text-white/[0.05]"}`}
          aria-hidden="true"
        >
          {legend ? "★" : player.shirtNumber}
        </span>
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Link href={href("/players")} className="text-sm text-muted hover:text-white">
            <span className="flip-rtl">←</span> {t.player.back}
          </Link>
          <div className="mt-6 flex flex-wrap gap-2">
            {legend ? <Badge tone="gold">{t.common.clubLegend}</Badge> : <Badge tone="red">{t.common.firstTeam}</Badge>}
            {player.position && <Badge>{t.players.position[player.position]}</Badge>}
            {player.nationality && <Badge>{countryName(locale, player.nationality)}</Badge>}
          </div>
          <h1 className="mt-4 font-display text-5xl font-bold uppercase leading-none tracking-tight sm:text-7xl">{player.name}</h1>
          {!legend && player.shirtNumber != null && <p className="mt-3 font-display text-2xl text-red-glow">#{player.shirtNumber}</p>}
        </div>
      </div>
      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6">
        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <div className="card p-6">
            <h2 className="text-xs uppercase tracking-wider text-muted">{t.player.atWydad}</h2>
            {player.wydadYears && <p className="mt-2 font-display text-xl text-gold">{player.wydadYears}</p>}
            <p className="mt-3 text-lg text-soft">{player.why ?? player.note ?? (legend ? t.player.fallbackLegend : t.player.fallbackCurrent)}</p>
            {player.highlights && player.highlights.length > 0 && (
              <ul className="mt-4 space-y-2 text-sm text-soft">
                {player.highlights.map((h) => (
                  <li key={h} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            )}
            {player.sourceUrl && (
              <p className="mt-6 text-xs text-muted">
                {t.common.source}:{" "}
                <a href={player.sourceUrl} className="underline decoration-line underline-offset-4 hover:text-soft">
                  {player.sourceTitle}
                </a>
              </p>
            )}
          </div>
          <div className="card flex flex-col justify-between gap-4 p-6">
            <div>
              <h2 className="text-xs uppercase tracking-wider text-muted">{t.player.readMore}</h2>
              <p className="mt-3 text-sm text-soft">{t.player.lookUp(player.name)}</p>
            </div>
            <a href={wiki} className="focus-ring inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-line text-sm font-medium hover:border-white/25">
              {t.player.searchWikipedia} <span className="flip-rtl">↗</span>
            </a>
          </div>
        </div>
        {related.length > 0 && (
          <Section title={legend ? t.player.moreLegends : t.player.morePosition[player.position ?? "FW"]}>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
              {related.map((p) => (
                <PlayerCard key={p.slug} player={p} />
              ))}
            </div>
          </Section>
        )}
      </div>
    </>
  );
}
