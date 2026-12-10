import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlayerCard } from "@/components/player-card";
import { Badge, Section } from "@/components/ui";
import { countryName } from "@/lib/countries";
import { getRepository } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
const POS_NAME = { GK: "Goalkeeper", DF: "Defender", MF: "Midfielder", FW: "Forward" } as const;

export async function generateStaticParams() {
  const repo = await getRepository();
  return (await repo.players()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const repo = await getRepository();
  const p = (await repo.players()).find((x) => x.slug === slug);
  return { title: p?.name ?? "Player" };
}

export default async function PlayerPage({ params }: Props) {
  const { slug } = await params;
  const repo = await getRepository();
  const players = await repo.players();
  const player = players.find((p) => p.slug === slug);
  if (!player) notFound();
  const legend = player.status === "LEGEND";
  const related = players
    .filter((p) => p.slug !== player.slug && p.status === player.status && (legend || p.position === player.position))
    .slice(0, 4);
  const wiki = `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(player.name + " footballer")}`;

  return (
    <>
      <div className="relative overflow-hidden border-b border-line">
        <div className="grain absolute inset-0" aria-hidden="true" />
        <div className={`absolute -right-20 -top-20 h-80 w-80 rounded-full blur-3xl ${legend ? "bg-gold/15" : "bg-red-wac/25"}`} aria-hidden="true" />
        <span
          className={`pointer-events-none absolute -bottom-10 right-4 font-display text-[14rem] font-bold leading-none sm:right-10 sm:text-[20rem] ${legend ? "text-gold/10" : "text-white/[0.05]"}`}
          aria-hidden="true"
        >
          {legend ? "★" : player.shirtNumber}
        </span>
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Link href="/players" className="text-sm text-muted hover:text-white">← Squad & legends</Link>
          <div className="mt-6 flex flex-wrap gap-2">
            {legend ? <Badge tone="gold">Club legend</Badge> : <Badge tone="red">First team</Badge>}
            {player.position && <Badge>{POS_NAME[player.position]}</Badge>}
            {player.nationality && <Badge>{countryName(player.nationality)}</Badge>}
          </div>
          <h1 className="mt-4 font-display text-5xl font-bold uppercase leading-none tracking-tight sm:text-7xl">{player.name}</h1>
          {!legend && player.shirtNumber != null && <p className="mt-3 font-display text-2xl text-red-glow">#{player.shirtNumber}</p>}
        </div>
      </div>
      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6">
        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <div className="card p-6">
            <h2 className="text-xs uppercase tracking-wider text-muted">At Wydad</h2>
            {player.wydadYears && <p className="mt-2 font-display text-xl text-gold">{player.wydadYears}</p>}
            <p className="mt-3 text-lg text-soft">
              {player.why ?? player.note ?? (legend ? "Named among the club’s notable former players." : "Part of the current first-team squad.")}
            </p>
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
                Source:{" "}
                <a href={player.sourceUrl} className="underline decoration-line underline-offset-4 hover:text-soft">
                  {player.sourceTitle}
                </a>
              </p>
            )}
          </div>
          <div className="card flex flex-col justify-between gap-4 p-6">
            <div>
              <h2 className="text-xs uppercase tracking-wider text-muted">Read more</h2>
              <p className="mt-3 text-sm text-soft">Look up {player.name}’s full career on Wikipedia.</p>
            </div>
            <a href={wiki} className="focus-ring inline-flex h-10 items-center justify-center rounded-xl border border-line text-sm font-medium hover:border-white/25">
              Search Wikipedia ↗
            </a>
          </div>
        </div>
        {related.length > 0 && (
          <Section title={legend ? "More legends" : `More ${POS_NAME[player.position ?? "FW"].toLowerCase()}s`}>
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
