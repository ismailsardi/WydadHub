import { describe, expect, it } from "vitest";
import { jsonRepository as repo } from "../data/json-repository";
import { ask, NOT_IN_DATA, parseAnswer } from "./answer";
import { buildCorpus, type AskDoc } from "./corpus";
import { rankDocs, selectContext } from "./retrieve";

async function corpus() {
  return buildCorpus({
    competitions: await repo.competitions(),
    titles: await repo.titles(),
    seasons: await repo.seasons(),
    players: await repo.players(),
    coaches: await repo.coaches(),
    records: await repo.records(),
    facts: await repo.facts(),
    lineups: await repo.lineups(),
  });
}

const doc = (id: string, text: string): AskDoc => ({ id, title: id, href: `/${id}`, text });

describe("corpus", () => {
  it("computes title totals from the data instead of leaving it to the model", async () => {
    const docs = await corpus();
    const titles = await repo.titles();
    const total = docs.find((d) => d.id === "trophies-total")!;
    expect(total.text).toContain(`${titles.length} titles in total`);
    const botola = titles.filter((t) => t.competition === "botola").length;
    expect(docs.find((d) => d.id === "trophy-botola")!.text).toContain(`${botola} time`);
  });

  it("never mentions independence, not even the hidden cup's name", async () => {
    const text = (await corpus()).map((d) => `${d.title} ${d.text}`).join(" ");
    expect(text.toLowerCase()).not.toContain("independence");
  });
});

describe("retrieval", () => {
  it("finds the coach for a year", async () => {
    const top = rankDocs(await corpus(), "Who was the coach in 2017?").slice(0, 4).map((r) => r.doc.id);
    expect(top.some((id) => id.startsWith("season-2016") || id.startsWith("season-2017"))).toBe(true);
  });

  it("maps French and Arabic words to the English data", async () => {
    const docs = await corpus();
    expect(rankDocs(docs, "Combien de coupes du trône ?").slice(0, 5).map((r) => r.doc.id)).toContain("trophy-throne-cup");
    expect(rankDocs(docs, "كم مرة فاز الوداد بكأس العرش").some((r) => r.doc.id === "trophy-throne-cup")).toBe(true);
  });

  it("always sends the summaries and stays within budget", async () => {
    const ctx = selectContext(await corpus(), "Ezzaki Badou", 9000);
    expect(ctx.slice(0, 2).map((d) => d.id)).toContain("player-ezzaki-badou");
    expect(ctx.some((d) => d.id === "trophies-total")).toBe(true);
    expect(ctx.reduce((s, d) => s + d.text.length, 0)).toBeLessThanOrEqual(9000);
  });
});

describe("parseAnswer", () => {
  const ctx = [doc("a", "Wydad won the league in 2016–17."), doc("b", "The stadium holds 45,891 people.")];

  it("renumbers citations in reading order", () => {
    const out = parseAnswer("The stadium holds 45,891 [2]. They won the league in 2017 [1].", "q", ctx)!;
    expect(out.answer).toBe("The stadium holds 45,891 [1]. They won the league in 2017 [2].");
    expect(out.citations.map((c) => c.href)).toEqual(["/b", "/a"]);
  });

  it("rejects answers without citations, refusals and invented numbers", () => {
    expect(parseAnswer("Wydad won the league in 2016–17.", "q", ctx)).toBeNull();
    expect(parseAnswer(NOT_IN_DATA, "q", ctx)).toBeNull();
    expect(parseAnswer("They won the league in 2016–17, after independence [1].", "q", ctx)).toBeNull();
    expect(parseAnswer("Wydad won the league 22 times [1].", "q", ctx)).toBeNull();
  });

  it("drops citations to passages that don't exist", () => {
    expect(parseAnswer("They won it [7].", "q", ctx)).toBeNull();
  });
});

describe("ask", () => {
  it("falls back to page suggestions with no key", async () => {
    const res = await ask("Throne Cup titles", await corpus(), null);
    expect(res.mode).toBe("search");
    expect(res.suggestions[0].href).toBe("/trophies#throne-cup");
  });

  it("says when the data doesn't have it", async () => {
    const res = await ask("Who scored the most goals ever?", await corpus(), async () => NOT_IN_DATA);
    expect(res.mode).toBe("not-found");
  });

  it("falls back to search when the model errors", async () => {
    const res = await ask("Throne Cup", await corpus(), async () => {
      throw new Error("quota");
    });
    expect(res).toMatchObject({ mode: "search", reason: "unavailable" });
  });
});
