import honours from "../../../data/honours.json";
import seasonsFile from "../../../data/seasons.json";
import playersFile from "../../../data/players.json";
import coachesFile from "../../../data/coaches.json";
import recordsFile from "../../../data/records.json";
import sourcesFile from "../../../data/sources.json";
import factsFile from "../../../data/facts.json";
import lineupsFile from "../../../data/lineups.json";
import rivalriesFile from "../../../data/rivalries.json";
import type { ClubRecord, Coach, Fact, Lineup, Competition, Player, Repository, Rivalry, Season, Source, Title } from "../types";

/** Reads the ETL output in /data directly. Used when no DATABASE_URL is configured. */
export const jsonRepository: Repository = {
  competitions: async () => honours.competitions as Competition[],
  titles: async () => honours.titles as Title[],
  seasons: async () => seasonsFile.seasons as Season[],
  players: async () => playersFile.players as Player[],
  coaches: async () => coachesFile.coaches as Coach[],
  records: async () => recordsFile.records as ClubRecord[],
  sources: async () => sourcesFile as Source[],
  facts: async () => factsFile.facts as Fact[],
  lineups: async () => lineupsFile.lineups as Lineup[],
  rivalries: async () => rivalriesFile.rivalries as Rivalry[],
};
