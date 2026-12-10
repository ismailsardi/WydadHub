import { describe, expect, it } from "vitest";
import file from "../../data/rivalries.json";
import sourcesFile from "../../data/sources.json";
import type { Rivalry, RivalryMatch } from "./types";
import { biggestWins, byCompetition, chronological, formatDate, headToHead, longestRun, momentum, outcome, scoreline } from "./rivalries";

const rivalries = file.rivalries as Rivalry[];
const derby = rivalries.find((r) => r.slug === "raja")!;
const classico = rivalries.find((r) => r.slug === "far")!;

const m = (wydad: number, opponent: number, extra: Partial<RivalryMatch> = {}): RivalryMatch => ({
  competition: "league",
  season: "2000–2001",
  wydadHome: true,
  wydad,
  opponent,
  ...extra,
});

describe("rivalry helpers", () => {
  it("scores outcomes from Wydad's side", () => {
    expect(outcome(m(2, 1))).toBe("W");
    expect(outcome(m(1, 1, { advanced: "wydad" }))).toBe("D");
    expect(outcome(m(0, 3))).toBe("L");
  });

  it("writes the home side first", () => {
    expect(scoreline(m(2, 1), "Raja")).toBe("Wydad 2–1 Raja");
    expect(scoreline(m(5, 0, { wydadHome: false }), "FAR")).toBe("FAR 0–5 Wydad");
  });

  it("formats full and partial dates", () => {
    expect(formatDate("2006-05-24")).toBe("24 May 2006");
    expect(formatDate("1990-10")).toBe("Oct 1990");
    expect(formatDate(undefined)).toBeNull();
  });

  it("finds the longest run", () => {
    const list = [m(1, 0, { date: "2000-01-01" }), m(1, 0, { date: "2000-02-01" }), m(0, 0, { date: "2000-03-01" }), m(2, 0, { date: "2000-04-01" })];
    expect(longestRun(list, (o) => o === "W")?.length).toBe(2);
    expect(longestRun(list, (o) => o !== "L")?.length).toBe(4);
  });

  it("tracks the running balance", () => {
    const list = [m(1, 0, { date: "2000-01-01" }), m(0, 2, { date: "2000-02-01" }), m(0, 1, { date: "2000-03-01" })];
    expect(momentum(list).map((p) => p.balance)).toEqual([1, 0, -1]);
  });
});

describe("Casablanca derby data", () => {
  it("matches the source's league table exactly", () => {
    const league = byCompetition(derby.matches).find((c) => c.competition === "league")!.record;
    expect(league).toEqual({ played: 140, wins: 34, draws: 67, losses: 39, goalsFor: 108, goalsAgainst: 121 });
  });

  it("matches the source's overall counts once ties settled after a draw are credited", () => {
    const t = headToHead(derby.matches);
    const settled = derby.matches.filter((x) => x.advanced && outcome(x) === "D");
    const wydad = t.wins + settled.filter((x) => x.advanced === "wydad").length;
    const raja = t.losses + settled.filter((x) => x.advanced === "opponent").length;
    // The Arab Cup 4–4 is listed as a draw in the source's summary even though Raja went through.
    const arab = settled.filter((x) => x.competition === "arab").length;
    expect(t.played).toBe(derby.sourceSummary.played);
    expect([wydad, raja - arab, t.draws - settled.length + arab]).toEqual([derby.sourceSummary.wydad, derby.sourceSummary.opponent, derby.sourceSummary.draws]);
    expect([t.goalsFor, t.goalsAgainst]).toEqual([derby.sourceSummary.wydadGoals, derby.sourceSummary.opponentGoals]);
  });

  it("agrees with the source's records", () => {
    expect(longestRun(derby.matches, (o) => o === "W")?.length).toBe(4);
    expect(longestRun(derby.matches, (o) => o === "L")?.length).toBe(3);
    expect(longestRun(derby.matches, (o) => o !== "W")?.length).toBe(12);
    const [top] = biggestWins(derby.matches, "opponent", 1);
    expect([top.date, top.opponent, top.wydad]).toEqual(["1996-02-18", 5, 1]);
    expect(biggestWins(derby.matches, "wydad", 1)[0].date).toBe("1957-06-02");
  });
});

describe("Moroccan Classico data", () => {
  it("matches the source infobox", () => {
    const t = headToHead(classico.matches);
    expect(t.played).toBe(147);
    expect(t.wins).toBe(47);
  });

  it("has FAR 0–5 Wydad as the biggest win", () => {
    const [top] = biggestWins(classico.matches, "wydad", 1);
    expect(scoreline(top, "FAR")).toBe("FAR 0–5 Wydad");
  });
});

describe("rivalry data integrity", () => {
  it("cites a known source for each rivalry", () => {
    const keys = new Set(sourcesFile.map((s) => s.key));
    for (const r of rivalries) expect(keys.has(r.source)).toBe(true);
  });

  it("keeps matches in a sensible order with valid scores", () => {
    for (const r of rivalries) {
      const ordered = chronological(r.matches);
      expect(ordered.length).toBe(r.matches.length);
      for (const x of r.matches) {
        expect(Number.isInteger(x.wydad) && x.wydad >= 0).toBe(true);
        expect(Number.isInteger(x.opponent) && x.opponent >= 0).toBe(true);
        if (x.date) expect(x.date).toMatch(/^\d{4}-\d{2}(-\d{2})?$/);
      }
    }
  });

  it("never frames history around independence", () => {
    expect(JSON.stringify(file).toLowerCase()).not.toMatch(/independen|colonial|protectorate/);
  });
});
