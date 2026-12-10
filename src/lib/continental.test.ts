import { describe, expect, it } from "vitest";
import {
  awayDestinations,
  campaignSlug,
  continental,
  matchesOf,
  outcomeOf,
  parseScore,
  recordOf,
  sortedCampaigns,
  stagesOf,
  type Campaign,
} from "./continental";

const find = (season: string, competition: string) => continental.campaigns.find((c) => c.season === season && c.competition === competition)!;

describe("continental data", () => {
  it("has a club entry for every opponent", () => {
    for (const c of continental.campaigns) for (const t of c.ties) expect(continental.clubs[t.opponent], t.opponent).toBeDefined();
  });

  it("gives every campaign a unique slug and a source", () => {
    const slugs = continental.campaigns.map(campaignSlug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const c of continental.campaigns) expect(c.source).toMatch(/^https:\/\//);
  });

  it("matches the honours list: three Champions League titles, one each of the others", () => {
    const won = continental.campaigns.filter((c) => outcomeOf(c).kind === "winner").map(campaignSlug);
    expect(won).toEqual([
      "1992-champions-league",
      "1993-afro-asian",
      "2002-cup-winners-cup",
      "2017-champions-league",
      "2018-super-cup",
      "2021-22-champions-league",
    ]);
  });
});

describe("parseScore", () => {
  it("reads Wydad's goals first and treats shoot-outs as draws", () => {
    expect(parseScore("3–1")).toEqual({ goalsFor: 3, goalsAgainst: 1, result: "W" });
    expect(parseScore("1–1 a.e.t. (3–5 p)")?.result).toBe("D");
    expect(parseScore("0–1 a.e.t.")?.result).toBe("L");
  });
  it("skips walkovers and abandoned games", () => {
    expect(parseScore("Walkover")).toBeNull();
    expect(parseScore("Abandoned")).toBeNull();
  });
});

describe("campaign helpers", () => {
  it("labels outcomes", () => {
    expect(outcomeOf(find("2019–20", "champions-league")).label).toBe("Out in the semi-finals");
    expect(outcomeOf(find("2023–24", "champions-league")).label).toBe("Group stage (3rd of 4)");
    expect(outcomeOf(find("2011", "champions-league")).kind).toBe("runner-up");
  });

  it("counts both legs and one-off games", () => {
    const final2017 = find("2017", "champions-league").ties.at(-1)!;
    expect(matchesOf(final2017).map((m) => m.result)).toEqual(["W", "D"]);
    expect(recordOf([find("2017", "champions-league")])).toMatchObject({ played: 14, won: 8, drawn: 2, lost: 4 });
  });

  it("groups away legs by city and skips walkovers and neutral games", () => {
    const c: Campaign = {
      season: "2000",
      competition: "caf-cup",
      name: "CAF Cup",
      source: "https://example.org",
      ties: [
        { round: "First round", opponent: "Al Ahly", home: "1–0", away: "0–0", agg: "1–0", through: true },
        { round: "Second round", opponent: "Zamalek", home: "1–0", away: "Walkover", through: true },
        { round: "Final", opponent: "Zamalek", single: "1–0", neutral: true, through: true },
      ],
    };
    const d = awayDestinations([c]);
    expect(d).toHaveLength(1);
    expect(d[0]).toMatchObject({ city: "Cairo", trips: [{ opponent: "Al Ahly", result: "D" }] });
  });

  it("keeps the group as one block between knockout rounds", () => {
    const kinds = stagesOf(find("2017", "champions-league")).map((s) => s.kind);
    expect(kinds).toEqual(["tie", "group", "tie", "tie", "tie"]);
  });

  it("sorts campaigns by year", () => {
    const years = sortedCampaigns().map((c) => Number(c.season.slice(0, 4)));
    expect([...years].sort((a, b) => a - b)).toEqual(years);
  });
});
