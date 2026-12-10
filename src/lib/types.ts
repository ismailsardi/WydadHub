export type CompetitionScope = "DOMESTIC" | "CONTINENTAL" | "REGIONAL" | "INTERCONTINENTAL";
export type PlayerStatus = "CURRENT" | "LEGEND";
export type Position = "GK" | "DF" | "MF" | "FW";

export interface Competition {
  slug: string;
  name: string;
  scope: CompetitionScope;
  order: number;
  note?: string | null;
  /** Counted in the totals but not shown by name anywhere on the site. */
  hidden?: boolean;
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
  wydadYears?: string | null;
  highlights?: string[];
  why?: string | null;
  sourceTitle?: string | null;
  sourceUrl?: string | null;
}

export interface CoachRecord {
  from: string; // "2021-08-10", "2019-07" or "2017": as precise as the source
  to: string;
  played?: number;
  won?: number;
  drawn?: number;
  lost?: number;
}

export interface Coach {
  slug: string;
  name: string;
  spells: string;
  firstYear: number;
  records?: CoachRecord[] | null;
  sourceTitle?: string | null;
  sourceUrl?: string | null;
}

export interface ClubRecord {
  slug: string;
  category: string;
  label: string;
  value: string;
  detail?: string | null;
}

export interface Lineup {
  season: string;
  match: string;
  date: string;
  opponent: string;
  result: string;
  players: { number: number; name: string }[];
  sourceTitle: string;
  sourceUrl: string;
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
  lineups(): Promise<Lineup[]>;
  sources(): Promise<Source[]>;
}
