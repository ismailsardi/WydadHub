import file from "../../data/continental.json";

export type ContinentalCompetition =
  | "champions-league"
  | "cup-winners-cup"
  | "caf-cup"
  | "confederation-cup"
  | "super-cup"
  | "african-football-league"
  | "afro-asian"
  | "club-world-cup";

/** One row of a campaign: a two-legged tie, a one-off match, or one opponent in a group. */
export interface Tie {
  round: string;
  opponent: string;
  home?: string;
  away?: string;
  single?: string;
  agg?: string;
  through?: boolean;
  neutral?: boolean;
  note?: string;
}

export interface Campaign {
  season: string;
  competition: ContinentalCompetition;
  name: string;
  source: string;
  ties: Tie[];
  groupFinish?: string;
  groupThrough?: boolean;
  outcome?: string;
  note?: string;
}

export interface Club {
  city: string | null;
  country: string;
  lat?: number;
  lng?: number;
}

export interface ContinentalData {
  sources: Record<string, string>;
  clubs: Record<string, Club>;
  campaigns: Campaign[];
}

export const continental = file as unknown as ContinentalData;

export const COMPETITION_LABEL: Record<ContinentalCompetition, string> = {
  "champions-league": "Champions League",
  "cup-winners-cup": "Cup Winners' Cup",
  "caf-cup": "CAF Cup",
  "confederation-cup": "Confederation Cup",
  "super-cup": "Super Cup",
  "african-football-league": "African Football League",
  "afro-asian": "Afro-Asian Championship",
  "club-world-cup": "Club World Cup",
};

/** Display order for the competition filter, roughly by prestige. */
export const COMPETITION_ORDER: ContinentalCompetition[] = [
  "champions-league",
  "club-world-cup",
  "super-cup",
  "cup-winners-cup",
  "confederation-cup",
  "caf-cup",
  "african-football-league",
  "afro-asian",
];

/** Where Wydad's away pins start from. */
export const CASABLANCA = { city: "Casablanca", lat: 33.57, lng: -7.59 };

export const campaignSlug = (c: Pick<Campaign, "season" | "competition">) => `${c.season.replace(/–/g, "-")}-${c.competition}`;

export const startYear = (season: string) => Number(season.slice(0, 4));

/** Chronological order, with same-year campaigns kept in source order. */
export function sortedCampaigns(campaigns: Campaign[] = continental.campaigns): Campaign[] {
  return campaigns.map((c, i) => ({ c, i })).sort((a, b) => startYear(a.c.season) - startYear(b.c.season) || a.i - b.i).map((x) => x.c);
}

export type Outcome = "winner" | "runner-up" | "out";

export function outcomeOf(c: Campaign): { kind: Outcome; label: string } {
  const last = c.ties.at(-1)!;
  if (last.round === "Final") return last.through ? { kind: "winner", label: "Winners" } : { kind: "runner-up", label: "Runners-up" };
  if (c.outcome) return { kind: "out", label: c.outcome };
  if (last.round === "Group stage") return { kind: "out", label: `Group stage (${c.groupFinish})` };
  return { kind: "out", label: `Out in the ${lowerRound(last.round)}` };
}

const lowerRound = (r: string) => r.charAt(0).toLowerCase() + r.slice(1).replace(/-F/, "-f");

export type MatchResult = "W" | "D" | "L";

export interface Match {
  venue: "home" | "away" | "single";
  score: string;
  result: MatchResult;
  goalsFor: number;
  goalsAgainst: number;
}

/** Reads "3–1", "1–1 a.e.t. (3–5 p)" etc. Wydad's goals come first. Walkovers and abandoned games return null. */
export function parseScore(score: string): Omit<Match, "venue" | "score"> | null {
  const m = score.match(/^(\d+)–(\d+)/);
  if (!m) return null;
  const goalsFor = Number(m[1]);
  const goalsAgainst = Number(m[2]);
  const result: MatchResult = goalsFor > goalsAgainst ? "W" : goalsFor < goalsAgainst ? "L" : "D";
  return { goalsFor, goalsAgainst, result };
}

export function matchesOf(t: Tie): Match[] {
  const out: Match[] = [];
  for (const venue of ["home", "away", "single"] as const) {
    const score = t[venue];
    if (!score) continue;
    const parsed = parseScore(score);
    if (parsed) out.push({ venue, score, ...parsed });
  }
  return out;
}

export interface MatchRecord {
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
}

/** Results over 90/120 minutes; shoot-outs count as draws. */
export function recordOf(campaigns: Campaign[]): MatchRecord {
  const r: MatchRecord = { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0 };
  for (const c of campaigns) {
    for (const t of c.ties) {
      for (const m of matchesOf(t)) {
        r.played++;
        r.goalsFor += m.goalsFor;
        r.goalsAgainst += m.goalsAgainst;
        if (m.result === "W") r.won++;
        else if (m.result === "D") r.drawn++;
        else r.lost++;
      }
    }
  }
  return r;
}

export interface AwayTrip {
  campaign: string; // slug
  season: string;
  competition: ContinentalCompetition;
  competitionLabel: string;
  round: string;
  opponent: string;
  score: string;
  result: MatchResult | null;
}

export interface Destination {
  city: string;
  country: string;
  lat: number;
  lng: number;
  trips: AwayTrip[];
}

/** Every away leg, grouped by the opponent's home city. Neutral and one-off games are left out. */
export function awayDestinations(campaigns: Campaign[], clubs: Record<string, Club> = continental.clubs): Destination[] {
  const byCity = new Map<string, Destination>();
  for (const c of campaigns) {
    for (const t of c.ties) {
      if (!t.away || t.away === "Walkover") continue;
      const club = clubs[t.opponent];
      if (!club || club.lat === undefined || club.lng === undefined || !club.city) continue;
      const key = `${club.city}|${club.country}`;
      let d = byCity.get(key);
      if (!d) {
        d = { city: club.city, country: club.country, lat: club.lat, lng: club.lng, trips: [] };
        byCity.set(key, d);
      }
      d.trips.push({
        campaign: campaignSlug(c),
        season: c.season,
        competition: c.competition,
        competitionLabel: COMPETITION_LABEL[c.competition],
        round: t.round,
        opponent: t.opponent,
        score: t.away,
        result: parseScore(t.away)?.result ?? null,
      });
    }
  }
  return [...byCity.values()].sort((a, b) => b.trips.length - a.trips.length || a.city.localeCompare(b.city));
}

/** Rows of a campaign split into the knockout path and the group, keeping the order rounds were played. */
export function stagesOf(c: Campaign): ({ kind: "tie"; tie: Tie } | { kind: "group"; rows: Tie[] })[] {
  const out: ({ kind: "tie"; tie: Tie } | { kind: "group"; rows: Tie[] })[] = [];
  for (const t of c.ties) {
    if (t.round === "Group stage") {
      const prev = out.at(-1);
      if (prev?.kind === "group") prev.rows.push(t);
      else out.push({ kind: "group", rows: [t] });
    } else out.push({ kind: "tie", tie: t });
  }
  return out;
}

/** One step per knockout round or group stage, used for the progress strip on campaign cards. */
export function stepsOf(c: Campaign): { label: string; through: boolean; group: boolean }[] {
  return stagesOf(c).map((s) =>
    s.kind === "group" ? { label: `Group stage (${c.groupFinish})`, through: !!c.groupThrough, group: true } : { label: s.tie.round, through: !!s.tie.through, group: false },
  );
}
