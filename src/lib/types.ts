export type CompetitionScope = "DOMESTIC" | "CONTINENTAL" | "REGIONAL" | "INTERCONTINENTAL";
export type PlayerStatus = "CURRENT" | "LEGEND";
export type Position = "GK" | "DF" | "MF" | "FW";

export interface Competition {
  slug: string;
  name: string;
  scope: CompetitionScope;
  order: number;
  note?: string | null;
}

export interface Title {
  competition: string; // competition slug
  season: string;
  year: number;
  note?: string | null;
}

export interface Season {
  label: string;
  startYear: number;
  leaguePosition: number | null;
  note?: string | null;
}

export interface Player {
  slug: string;
  name: string;
  position?: Position | null;
  nationality?: string | null;
  shirtNumber?: number | null;
  status: PlayerStatus;
  note?: string | null;
}

export interface Coach {
  slug: string;
  name: string;
  spells: string;
  firstYear: number;
}

export interface ClubRecord {
  slug: string;
  category: string;
  label: string;
  value: string;
  detail?: string | null;
}

export interface Fact {
  slug: string;
  category: string;
  text: string;
  source: string; // Source.key
}

export interface Source {
  key: string;
  title: string;
  url: string;
  retrievedAt: string;
}

/** Everything the site reads goes through this interface, so the storage can change freely. */
export interface Repository {
  competitions(): Promise<Competition[]>;
  titles(): Promise<Title[]>;
  seasons(): Promise<Season[]>;
  players(): Promise<Player[]>;
  coaches(): Promise<Coach[]>;
  records(): Promise<ClubRecord[]>;
  facts(): Promise<Fact[]>;
  sources(): Promise<Source[]>;
}
