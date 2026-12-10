/**
 * Loads the ETL output in /data into Postgres. Idempotent: every run replaces the tables' contents
 * inside one transaction, so the database always matches the committed JSON.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import honours from "../data/honours.json";
import seasonsFile from "../data/seasons.json";
import playersFile from "../data/players.json";
import coachesFile from "../data/coaches.json";
import recordsFile from "../data/records.json";
import sourcesFile from "../data/sources.json";
import factsFile from "../data/facts.json";
import lineupsFile from "../data/lineups.json";
import type { CompetitionScope, PlayerStatus } from "../src/generated/prisma/enums";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  await prisma.$transaction(async (tx) => {
    await tx.title.deleteMany();
    await tx.competition.deleteMany();
    await tx.season.deleteMany();
    await tx.player.deleteMany();
    await tx.coach.deleteMany();
    await tx.clubRecord.deleteMany();
    await tx.source.deleteMany();
    await tx.fact.deleteMany();
    await tx.lineup.deleteMany();

    const compIds = new Map<string, number>();
    for (const c of honours.competitions) {
      const row = await tx.competition.create({
        data: { ...c, scope: c.scope as CompetitionScope, note: "note" in c ? (c.note as string) : null, hidden: "hidden" in c ? Boolean(c.hidden) : false },
      });
      compIds.set(c.slug, row.id);
    }
    await tx.title.createMany({
      data: honours.titles.map((t) => ({
        competitionId: compIds.get(t.competition)!,
        season: t.season,
        year: t.year,
        note: "note" in t ? (t.note as string) : null,
      })),
    });
    await tx.season.createMany({
      data: seasonsFile.seasons.map((s) => ({
        label: s.label,
        startYear: s.startYear,
        leaguePosition: s.leaguePosition,
        note: "note" in s ? (s.note as string) : null,
      })),
    });
    await tx.player.createMany({
      data: playersFile.players.map((p) => ({
        slug: p.slug,
        name: p.name,
        position: "position" in p ? (p.position as string) : null,
        nationality: "nationality" in p ? (p.nationality as string) : null,
        shirtNumber: "shirtNumber" in p ? (p.shirtNumber as number) : null,
        status: p.status as PlayerStatus,
        note: "note" in p ? (p.note as string) : null,
        wydadYears: "wydadYears" in p ? (p.wydadYears as string) : null,
        highlights: "highlights" in p ? (p.highlights as string[]) : [],
        why: "why" in p ? (p.why as string) : null,
        sourceTitle: "sourceTitle" in p ? (p.sourceTitle as string) : null,
        sourceUrl: "sourceUrl" in p ? (p.sourceUrl as string) : null,
      })),
    });
    await tx.coach.createMany({
      data: coachesFile.coaches.map((c) => ({
        slug: c.slug,
        name: c.name,
        spells: c.spells,
        firstYear: c.firstYear,
        records: "records" in c ? c.records : undefined,
        sourceTitle: "sourceTitle" in c ? (c.sourceTitle as string) : null,
        sourceUrl: "sourceUrl" in c ? (c.sourceUrl as string) : null,
      })),
    });
    await tx.clubRecord.createMany({ data: recordsFile.records });
    await tx.fact.createMany({ data: factsFile.facts });
    await tx.lineup.createMany({ data: lineupsFile.lineups.map((l) => ({ ...l, date: new Date(l.date) })) });
    await tx.source.createMany({ data: sourcesFile.map((s) => ({ ...s, retrievedAt: new Date(s.retrievedAt) })) });
  });

  const [titles, players, seasons] = await Promise.all([prisma.title.count(), prisma.player.count(), prisma.season.count()]);
  console.log(`Seeded ${titles} titles, ${seasons} seasons, ${players} players.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
