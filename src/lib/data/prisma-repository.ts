import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import type { CoachRecord, Repository } from "../types";
import { jsonRepository } from "./json-repository";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function client(): PrismaClient {
  if (!globalForPrisma.prisma) {
    const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
    globalForPrisma.prisma = new PrismaClient({ adapter });
  }
  return globalForPrisma.prisma;
}

/** Postgres-backed repository, used whenever DATABASE_URL is set. */
export const prismaRepository: Repository = {
  competitions: () => client().competition.findMany({ orderBy: { order: "asc" } }),
  titles: async () => {
    const rows = await client().title.findMany({
      include: { competition: { select: { slug: true } } },
      orderBy: { year: "asc" },
    });
    return rows.map((t) => ({ competition: t.competition.slug, season: t.season, year: t.year, note: t.note }));
  },
  seasons: () => client().season.findMany({ orderBy: { startYear: "asc" } }),
  players: async () =>
    (await client().player.findMany({ orderBy: [{ shirtNumber: "asc" }, { name: "asc" }] })).map((p) => ({
      ...p,
      position: p.position as "GK" | "DF" | "MF" | "FW" | null,
    })),
  coaches: async () =>
    (await client().coach.findMany({ orderBy: { firstYear: "asc" } })).map((c) => ({
      ...c,
      records: (c.records as CoachRecord[] | null) ?? null,
    })),
  records: () => client().clubRecord.findMany({ orderBy: { id: "asc" } }),
  lineups: async () =>
    (await client().lineup.findMany({ orderBy: { date: "asc" } })).map((l) => ({
      ...l,
      date: l.date.toISOString().slice(0, 10),
      players: l.players as { number: number; name: string }[],
    })),
  facts: () => client().fact.findMany({ orderBy: { id: "asc" } }),
  // Match-by-match rivalry data is static and versioned with the repo, so it is read from /data in both modes.
  rivalries: () => jsonRepository.rivalries(),
  sources: async () =>
    (await client().source.findMany()).map((s) => ({ ...s, retrievedAt: s.retrievedAt.toISOString().slice(0, 10) })),
};
