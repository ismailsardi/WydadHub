import type { Metadata } from "next";
import Link from "next/link";
import { PlayerCard } from "@/components/player-card";
import { SquadBrowser } from "@/components/squad-browser";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import { getRepository } from "@/lib/data";
import playersFile from "../../../data/players.json";

export const metadata: Metadata = { title: "Squad & legends", description: "Wydad AC's current first-team squad and club legends." };

export default async function PlayersPage() {
  const repo = await getRepository();
  const players = await repo.players();
  const current = players.filter((p) => p.status === "CURRENT");
  const legends = players.filter((p) => p.status === "LEGEND").sort((a, b) => Number(!!b.note) - Number(!!a.note));
  const nations = new Set(current.map((p) => p.nationality).filter(Boolean)).size;
  const asOf = new Date(playersFile.squadAsOf).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <PageHeader eyebrow="People" title="Squad & legends">
        {current.length} numbered first-team players from {nations} countries, plus the names that built the club.
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-16 px-4 pt-10 sm:px-6">
        <Section title="Current squad">
          <SquadBrowser players={current} />
          <SourceNote>Squad as listed on Wikipedia, as of {asOf}. Squads change often; the weekly data refresh keeps this up to date.</SourceNote>
        </Section>
        <Section title="Club legends" id="legends">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            {legends.map((p) => (
              <PlayerCard key={p.slug} player={p} />
            ))}
          </div>
          <SourceNote>
            Notable former players named on the club’s Wikipedia article. Career stats aren’t included yet, because we only publish numbers
            we can source. See <Link href="/about" className="underline underline-offset-4">about the data</Link>.
          </SourceNote>
        </Section>
      </div>
    </>
  );
}
