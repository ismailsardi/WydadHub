import type { Rivalry, RivalryCompetition, RivalryMatch } from "./types";

export type Outcome = "W" | "D" | "L";

export const COMPETITION_LABEL: Record<RivalryCompetition, string> = {
  league: "Botola",
  cup: "Throne Cup",
  arab: "Arab Champions Cup",
};

/** Result on the day, from Wydad's side. Cup ties settled after a draw still count as draws here. */
export function outcome(m: RivalryMatch): Outcome {
  return m.wydad > m.opponent ? "W" : m.wydad < m.opponent ? "L" : "D";
}

export interface HeadToHead {
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
}

export function headToHead(matches: RivalryMatch[]): HeadToHead {
  const r: HeadToHead = { played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0 };
  for (const m of matches) {
    r.played++;
    const o = outcome(m);
    if (o === "W") r.wins++;
    else if (o === "D") r.draws++;
    else r.losses++;
    r.goalsFor += m.wydad;
    r.goalsAgainst += m.opponent;
  }
  return r;
}

export function byCompetition(matches: RivalryMatch[]): { competition: RivalryCompetition; record: HeadToHead }[] {
  const order: RivalryCompetition[] = ["league", "cup", "arab"];
  return order
    .map((competition) => ({ competition, record: headToHead(matches.filter((m) => m.competition === competition)) }))
    .filter((c) => c.record.played > 0);
}

/**
 * Sortable "YYYY-MM" for a match. Many early meetings have no recorded date, so those are placed
 * by season and league round (first half of the fixture list before the winter break, second half after).
 */
export function sortKey(m: RivalryMatch): string {
  if (m.date) return m.date;
  const start = Number(m.season.slice(0, 4));
  if (m.competition === "league") {
    const round = Number(m.round);
    return round > 15 ? `${start + 1}-04` : `${start}-12`;
  }
  return `${start + 1}-06`;
}

/** The year a match was played (estimated from the season when no date is recorded). */
export function matchYear(m: RivalryMatch): number {
  return Number(sortKey(m).slice(0, 4));
}

export function byDecade(matches: RivalryMatch[]): { decade: number; record: HeadToHead }[] {
  const groups = new Map<number, RivalryMatch[]>();
  for (const m of matches) {
    const d = Math.floor(matchYear(m) / 10) * 10;
    groups.set(d, [...(groups.get(d) ?? []), m]);
  }
  return [...groups.entries()].sort((a, b) => a[0] - b[0]).map(([decade, ms]) => ({ decade, record: headToHead(ms) }));
}

/** Matches in the order they were played. Source tables are already chronological within each competition. */
export function chronological(matches: RivalryMatch[]): RivalryMatch[] {
  return matches
    .map((m, i) => ({ m, i, key: sortKey(m) }))
    .sort((a, b) => (a.key === b.key ? a.i - b.i : a.key < b.key ? -1 : 1))
    .map((x) => x.m);
}

/** Running total of Wydad wins minus opponent wins, one point per meeting. */
export function momentum(matches: RivalryMatch[]): { index: number; balance: number; match: RivalryMatch }[] {
  let balance = 0;
  return chronological(matches).map((match, index) => {
    const o = outcome(match);
    balance += o === "W" ? 1 : o === "L" ? -1 : 0;
    return { index, balance, match };
  });
}

/** Biggest wins for one side, widest margin first, then most goals, then earliest. */
export function biggestWins(matches: RivalryMatch[], side: "wydad" | "opponent", limit = 5): RivalryMatch[] {
  const margin = (m: RivalryMatch) => (side === "wydad" ? m.wydad - m.opponent : m.opponent - m.wydad);
  return chronological(matches)
    .filter((m) => margin(m) > 0)
    .map((m, i) => ({ m, i }))
    .sort((a, b) => margin(b.m) - margin(a.m) || (side === "wydad" ? b.m.wydad - a.m.wydad : b.m.opponent - a.m.opponent) || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.m);
}

export interface Streak {
  length: number;
  from: RivalryMatch;
  to: RivalryMatch;
}

/** Longest run of consecutive meetings that satisfy `test`. */
export function longestRun(matches: RivalryMatch[], test: (o: Outcome) => boolean): Streak | null {
  const list = chronological(matches);
  let best: Streak | null = null;
  let start = -1;
  list.forEach((m, i) => {
    if (test(outcome(m))) {
      if (start < 0) start = i;
      const length = i - start + 1;
      if (!best || length > best.length) best = { length, from: list[start], to: m };
    } else start = -1;
  });
  return best;
}

export function homeAway(matches: RivalryMatch[]) {
  return { home: headToHead(matches.filter((m) => m.wydadHome)), away: headToHead(matches.filter((m) => !m.wydadHome)) };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "24 May 2006", "Oct 1990", or the season label when the date isn't recorded. */
export function formatMatchDate(m: Pick<RivalryMatch, "date" | "season">): string {
  return formatDate(m.date) ?? m.season;
}

export function formatDate(date?: string): string | null {
  if (!date) return null;
  const [y, mo, d] = date.split("-");
  if (!mo) return y;
  return d ? `${Number(d)} ${MONTHS[Number(mo) - 1]} ${y}` : `${MONTHS[Number(mo) - 1]} ${y}`;
}

/** "Wydad 2–1 Raja" with the home side first, as the source tables show it. */
export function scoreline(m: RivalryMatch, opponentShort: string): string {
  return m.wydadHome ? `Wydad ${m.wydad}–${m.opponent} ${opponentShort}` : `${opponentShort} ${m.opponent}–${m.wydad} Wydad`;
}

export function rivalryStats(r: Rivalry) {
  const all = r.matches;
  return {
    total: headToHead(all),
    competitions: byCompetition(all),
    decades: byDecade(all),
    homeAway: homeAway(all),
    recent: chronological(all).slice(-10),
    wydadWinRun: longestRun(all, (o) => o === "W"),
    opponentWinRun: longestRun(all, (o) => o === "L"),
    wydadUnbeaten: longestRun(all, (o) => o !== "L"),
    opponentUnbeaten: longestRun(all, (o) => o !== "W"),
    biggestWydad: biggestWins(all, "wydad"),
    biggestOpponent: biggestWins(all, "opponent"),
    momentum: momentum(all),
  };
}
