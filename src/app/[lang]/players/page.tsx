import type { Metadata } from "next";
import Link from "next/link";
import { PlayerCard } from "@/components/player-card";
import { SquadBrowser } from "@/components/squad-browser";
import { PageHeader, Section, SourceNote } from "@/components/ui";
import { formatDate } from "@/i18n";
import { getI18n, pageMetadata } from "@/i18n/server";
import { getRepository } from "@/lib/data";
import playersFile from "../../../../data/players.json";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/players", t.players.metaTitle, t.players.metaDescription);
}

export default async function PlayersPage({ params }: Props) {
  const { locale, t, href } = await getI18n(params);
  const players = await (await getRepository(locale)).players();
  const current = players.filter((p) => p.status === "CURRENT");
  const legends = players.filter((p) => p.status === "LEGEND").sort((a, b) => Number(!!b.note) - Number(!!a.note));
  const nations = new Set(current.map((p) => p.nationality).filter(Boolean)).size;
  const asOf = formatDate(locale, playersFile.squadAsOf);

  return (
    <>
      <PageHeader eyebrow={t.players.eyebrow} title={t.players.title}>
        {t.players.intro(current.length, nations)}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-16 px-4 pt-10 sm:px-6">
        <Section title={t.players.current}>
          <SquadBrowser players={current} />
          <SourceNote>{t.players.squadSource(asOf)}</SourceNote>
        </Section>
        <Section title={t.players.legends} id="legends">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            {legends.map((p) => (
              <PlayerCard key={p.slug} player={p} />
            ))}
          </div>
          <SourceNote>
            {t.players.legendsSourceBefore}
            <Link href={href("/about")} className="underline underline-offset-4">
              {t.players.legendsSourceLink}
            </Link>
            {t.players.legendsSourceAfter}
          </SourceNote>
        </Section>
      </div>
    </>
  );
}
