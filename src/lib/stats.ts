import type { Coach, CoachRecord, Competition, Player, Position, Season, Title } from "./types";

/** Competitions that can be shown by name. Hidden ones still count in the overall totals. */
export function shownCompetitions(competitions: Competition[]): Competition[] {
  return competitions.filter((c) => !c.hidden);
}

/** Titles whose competition can be shown by name. */
export function shownTitles(titles: Title[], competitions: Competition[]): Title[] {
  const hidden = new Set(competitions.filter((c) => c.hidden).map((c) => c.slug));
  return titles.filter((t) => !hidden.has(t.competition));
}

export interface TitleCount {
  competition: Competition;
  count: number;
  lastSeason: string | null;
}

export function countTitles(competitions: Competition[], titles: Title[]): TitleCount[] {
  return [...competitions]
    .sort((a, b) => a.order - b.order)
    .map((competition) => {
      const won = titles.filter((t) => t.competition === competition.slug).sort((a, b) => a.year - b.year);
      return { competition, count: won.length, lastSeason: won.at(-1)?.season ?? null };
    });
}

/** Titles grouped into decades, e.g. { decade: 1990, count: 6 }. Empty decades are kept so a chart has no gaps. */
export function titlesByDecade(titles: Title[]): { decade: number; count: number }[] {
  if (titles.length === 0) return [];
  const years = titles.map((t) => t.year);
  const first = Math.floor(Math.min(...years) / 10) * 10;
  const last = Math.floor(Math.max(...years) / 10) * 10;
  const out: { decade: number; count: number }[] = [];
  for (let d = first; d <= last; d += 10) {
    out.push({ decade: d, count: titles.filter((t) => t.year >= d && t.year < d + 10).length });
  }
  return out;
}

/** Longest run of consecutive league titles, read from final positions. */
export function longestTitleStreak(seasons: Season[]): { length: number; from: string | null; to: string | null } {
  const sorted = [...seasons].sort((a, b) => a.startYear - b.startYear);
  let best = { length: 0, from: null as string | null, to: null as string | null };
  let run = 0;
  let start: string | null = null;
  let prevYear: number | null = null;
  for (const s of sorted) {
    const contiguous = prevYear !== null && s.startYear === prevYear + 1;
    if (s.leaguePosition === 1) {
      run = contiguous && run > 0 ? run + 1 : 1;
      if (run === 1) start = s.label;
      if (run > best.length) best = { length: run, from: start, to: s.label };
    } else {
      run = 0;
    }
    prevYear = s.startYear;
  }
  return best;
}

export function podiumRate(seasons: Season[]): number {
  const ranked = seasons.filter((s) => s.leaguePosition != null);
  if (ranked.length === 0) return 0;
  return ranked.filter((s) => (s.leaguePosition as number) <= 3).length / ranked.length;
}

/** "1989–94; 1997; 2000–01" -> [[1989, 1994], [1997, 1997], [2000, 2001]] */
export function parseSpells(spells: string): [number, number][] {
  return spells
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [startRaw, endRaw] = part.split(/[–-]/);
      const start = Number.parseInt(startRaw, 10);
      if (!endRaw) return [start, start] as [number, number];
      const endDigits = endRaw.trim();
      // Short form "94" means same century as the start, "2000" stays as-is.
      const end =
        endDigits.length >= 4
          ? Number.parseInt(endDigits, 10)
          : Math.floor(start / 100) * 100 + Number.parseInt(endDigits, 10) + (Number.parseInt(endDigits, 10) < start % 100 ? 100 : 0);
      return [start, end] as [number, number];
    });
}

/**
 * Coaches in charge during the season that starts in `startYear`.
 * A range like "1989–94" is read as the seasons 1989–90 through 1993–94.
 * A single year like "2010" can belong to either 2009–10 or 2010–11, so it matches both.
 */
export function coachesForSeason(coaches: Coach[], startYear: number): Coach[] {
  return coaches.filter((c) =>
    parseSpells(c.spells).some(([from, to]) =>
      from === to ? startYear === from || startYear === from - 1 : startYear >= from && startYear < to,
    ),
  );
}

export const POSITION_ORDER: Position[] = ["GK", "DF", "MF", "FW"];
export const POSITION_LABEL: Record<Position, string> = {
  GK: "Goalkeepers",
  DF: "Defenders",
  MF: "Midfielders",
  FW: "Forwards",
};

export function groupByPosition(players: Player[]): { position: Position; players: Player[] }[] {
  return POSITION_ORDER.map((position) => ({
    position,
    players: players
      .filter((p) => p.position === position)
      .sort((a, b) => (a.shirtNumber ?? 999) - (b.shirtNumber ?? 999)),
  })).filter((g) => g.players.length > 0);
}

export function seasonSlug(label: string): string {
  return label.replace("–", "-");
}

export function labelFromSlug(slug: string): string {
  return slug.replace("-", "–");
}

/** Season label for a title, normalised so single-year cups ("1956") still map to a season page. */
export function titlesInSeason(titles: Title[], label: string): Title[] {
  return titles.filter((t) => t.season === label);
}

export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** "2021-08-10" -> 2021.6, "2019-07" -> 2019.5, "2017" -> 2017. `end` pushes year-only and month-only values to the end of the period. */
export function toYearFraction(value: string, end = false): number {
  const [y, m, d] = value.split("-").map(Number);
  if (!m) return y + (end ? 1 : 0);
  if (!d) return y + (m - (end ? 0 : 1)) / 12;
  return y + (m - 1) / 12 + (d - 1) / 365;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats a date only as precisely as the source gives it. */
export function formatPartialDate(value: string): string {
  const [y, m, d] = value.split("-").map(Number);
  if (!m) return String(y);
  if (!d) return `${MONTHS[m - 1]} ${y}`;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function winRate(r: CoachRecord): number | null {
  return r.played && r.won != null ? r.won / r.played : null;
}

/** Best win rate across all recorded spells, ignoring short stints. */
export function bestWinRate(coaches: Coach[], minGames = 20): { coach: Coach; rate: number; played: number } | null {
  let best: { coach: Coach; rate: number; played: number } | null = null;
  for (const c of coaches) {
    const played = (c.records ?? []).reduce((n, r) => n + (r.played ?? 0), 0);
    const won = (c.records ?? []).reduce((n, r) => n + (r.won ?? 0), 0);
    if (played >= minGames && (!best || won / played > best.rate)) best = { coach: c, rate: won / played, played };
  }
  return best;
}
