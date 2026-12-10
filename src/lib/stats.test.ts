import { describe, expect, it } from "vitest";
import honours from "../../data/honours.json";
import seasonsFile from "../../data/seasons.json";
import coachesFile from "../../data/coaches.json";
import playersFile from "../../data/players.json";
import factsFile from "../../data/facts.json";
import lineupsFile from "../../data/lineups.json";
import sourcesFile from "../../data/sources.json";
import { TROPHY_SHAPE } from "../components/trophy-icons";
import type { Coach, Competition, Player, Season, Title } from "./types";
import {
  coachesForSeason,
  countTitles,
  shownCompetitions,
  shownTitles,
  groupByPosition,
  labelFromSlug,
  longestTitleStreak,
  ordinal,
  parseSpells,
  podiumRate,
  seasonSlug,
  titlesByDecade,
  formatPartialDate,
  toYearFraction,
  bestWinRate,
} from "./stats";
import { buildSearchIndex } from "./search";

const competitions = honours.competitions as Competition[];
const titles = honours.titles as Title[];
const seasons = seasonsFile.seasons as Season[];
const coaches = coachesFile.coaches as Coach[];
const players = playersFile.players as Player[];

describe("parseSpells", () => {
  it("handles short and long year ranges", () => {
    expect(parseSpells("1989–94; 1997; 2000–01")).toEqual([
      [1989, 1994],
      [1997, 1997],
      [2000, 2001],
    ]);
    expect(parseSpells("1998–2000")).toEqual([[1998, 2000]]);
    expect(parseSpells("1999–00")).toEqual([[1999, 2000]]);
  });
});

describe("longestTitleStreak", () => {
  it("finds the run in the real data", () => {
    expect(longestTitleStreak(seasons)).toEqual({ length: 3, from: "1975–76", to: "1977–78" });
  });
  it("does not join titles across a gap in the data", () => {
    const s: Season[] = [
      { label: "2000–01", startYear: 2000, leaguePosition: 1 },
      { label: "2002–03", startYear: 2002, leaguePosition: 1 },
    ];
    expect(longestTitleStreak(s).length).toBe(1);
  });
});

describe("countTitles", () => {
  it("matches the club's official totals", () => {
    const c = countTitles(competitions, titles);
    const by = (slug: string) => c.find((x) => x.competition.slug === slug)?.count;
    expect(by("botola")).toBe(22);
    expect(by("throne-cup")).toBe(9);
    expect(by("caf-champions-league")).toBe(3);
    expect(by("moroccan-super-cup")).toBe(7);
    expect(by("moroccan-elite-cup")).toBe(4);
  });
  it("covers every title since 1937, from the 1940s onward", () => {
    expect(titles.length).toBe(59);
    expect(Math.min(...titles.map((t) => t.year))).toBe(1940);
  });
});

describe("data consistency", () => {
  it("every post-1956 league title lines up with a 1st-place season", () => {
    const leagueTitles = titles.filter((t) => t.competition === "botola" && t.year >= 1957).map((t) => t.season);
    const champions = seasons.filter((s) => s.leaguePosition === 1).map((s) => s.label);
    expect(new Set(leagueTitles)).toEqual(new Set(champions));
  });
  it("every title points to a known competition", () => {
    const slugs = new Set(competitions.map((c) => c.slug));
    expect(titles.every((t) => slugs.has(t.competition))).toBe(true);
  });
  it("every fact cites a known source", () => {
    const keys = new Set(sourcesFile.map((s) => s.key));
    expect(factsFile.facts.every((f) => keys.has(f.source))).toBe(true);
    expect(new Set(factsFile.facts.map((f) => f.slug)).size).toBe(factsFile.facts.length);
  });
  it("every line-up has 11 players, a known season and a source", () => {
    const labels = new Set(seasons.map((s) => s.label));
    for (const l of lineupsFile.lineups) {
      expect(l.players).toHaveLength(11);
      expect(labels.has(l.season)).toBe(true);
      expect(l.sourceUrl).toMatch(/^https:\/\//);
    }
  });
  it("every legend explains why, with a source", () => {
    for (const p of players.filter((x) => x.status === "LEGEND")) {
      expect(p.why, p.name).toBeTruthy();
      expect(p.sourceUrl, p.name).toMatch(/^https:\/\//);
    }
  });
  it("every shown competition has a trophy icon", () => {
    expect(shownCompetitions(competitions).every((c) => c.slug in TROPHY_SHAPE)).toBe(true);
  });
  it("hidden competitions still count in the total but are never shown", () => {
    const hidden = competitions.filter((c) => c.hidden).map((c) => c.slug);
    expect(hidden).toEqual(["independence-cup"]);
    expect(titles.length).toBe(59);
    expect(shownTitles(titles, competitions).length).toBe(58);
    expect(shownCompetitions(competitions).some((c) => c.hidden)).toBe(false);
  });
  it("player slugs are unique", () => {
    expect(new Set(players.map((p) => p.slug)).size).toBe(players.length);
  });
});

describe("helpers", () => {
  it("titlesByDecade keeps empty decades", () => {
    const out = titlesByDecade([
      { competition: "x", season: "1950–51", year: 1951 },
      { competition: "x", season: "1979–80", year: 1980 },
    ]);
    expect(out.map((d) => d.decade)).toEqual([1950, 1960, 1970, 1980]);
    expect(out[1].count).toBe(0);
  });
  it("coachesForSeason reads range spells as seasons", () => {
    const names = coachesForSeason(coaches, 2016).map((c) => c.name);
    expect(names).toContain("Sébastien Desabre");
    expect(names).not.toContain("John Toshack"); // 2014–16 ends with the 2015–16 season
  });
  it("coach records: partial dates and win rate", () => {
    expect(formatPartialDate("2021-08-10")).toBe("10 Aug 2021");
    expect(formatPartialDate("2019-07")).toBe("Jul 2019");
    expect(toYearFraction("2017")).toBe(2017);
    expect(toYearFraction("2018", true)).toBe(2019);
    const best = bestWinRate(coaches);
    expect(best?.coach.name).toBe("Walid Regragui");
    for (const c of coaches) for (const r of c.records ?? []) if (r.played) expect(r.won! + r.drawn! + r.lost!).toBe(r.played);
  });
  it("season slugs round-trip", () => {
    expect(labelFromSlug(seasonSlug("1999–2000"))).toBe("1999–2000");
  });
  it("ordinal", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22].map(ordinal)).toEqual(["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd"]);
  });
  it("podiumRate and groupByPosition", () => {
    expect(podiumRate(seasons)).toBeGreaterThan(0.5);
    expect(groupByPosition(players.filter((p) => p.status === "CURRENT")).map((g) => g.position)).toEqual(["GK", "DF", "MF", "FW"]);
  });
  it("search index covers every entity", () => {
    const idx = buildSearchIndex({ players, seasons, titles, competitions, coaches });
    expect(idx.length).toBeGreaterThan(players.length + seasons.length + titles.length + coaches.length);
  });
});
