import honours from "../../../data/honours.json";
import seasonsFile from "../../../data/seasons.json";
import playersFile from "../../../data/players.json";
import coachesFile from "../../../data/coaches.json";
import recordsFile from "../../../data/records.json";
import sourcesFile from "../../../data/sources.json";
import type { ClubRecord, Coach, Competition, Player, Repository, Season, Source, Title } from "../types";

/** Reads the ETL output in /data directly. Used when no DATABASE_URL is configured. */
export const jsonRepository: Repository = {
  competitions: async () => honours.competitions as Competition[],
  titles: async () => honours.titles as Title[],
  seasons: async () => seasonsFile.seasons as Season[],
  players: async () => playersFile.players as Player[],
  coaches: async () => coachesFile.coaches as Coach[],
  records: async () => recordsFile.records as ClubRecord[],
  sources: async () => sourcesFile as Source[],
};
