import { describe, expect, it } from "vitest";
import honours from "../../data/honours.json";
import factsFile from "../../data/facts.json";
import recordsFile from "../../data/records.json";
import playersFile from "../../data/players.json";
import ar from "../../data/i18n/ar.json";
import fr from "../../data/i18n/fr.json";
import { localizeRepository, type DataTranslations } from "../lib/data/localize";
import { jsonRepository } from "../lib/data/json-repository";
import { rtlTokens, shapeArabic } from "../lib/og/arabic";
import { buildSearchIndex } from "../lib/search";
import { isolateRanges } from "./bidi";
import { getMessages, localePath, stripLocale, toLocale } from "./index";

const DATA: Record<string, DataTranslations> = { fr, ar };

describe("locale paths", () => {
  it("keeps English at the root and prefixes the others", () => {
    expect(localePath("en", "/trophies")).toBe("/trophies");
    expect(localePath("fr", "/trophies")).toBe("/fr/trophies");
    expect(localePath("ar", "/")).toBe("/ar");
    expect(localePath("fr", "https://example.com")).toBe("https://example.com");
  });
  it("strips a locale prefix", () => {
    expect(stripLocale("/fr/trophies/botola")).toBe("/trophies/botola");
    expect(stripLocale("/ar")).toBe("/");
    expect(stripLocale("/trophies")).toBe("/trophies");
  });
  it("falls back to English for unknown locales", () => {
    expect(toLocale("de")).toBe("en");
  });
});

describe("data translations", () => {
  const competitions = new Set(honours.competitions.map((c) => c.slug));
  // Hidden competitions are never shown by name, so they need no translation.
  const shown = honours.competitions.filter((c) => !("hidden" in c && c.hidden)).map((c) => c.slug);
  const facts = new Set(factsFile.facts.map((f) => f.slug));
  const records = new Set(recordsFile.records.map((r) => r.slug));
  const players = new Set(playersFile.players.map((p) => p.slug));
  const notes = new Set(honours.titles.map((t) => t.note).filter(Boolean));

  for (const [locale, tr] of Object.entries(DATA)) {
    it(`${locale}: every key points at real data`, () => {
      for (const k of Object.keys(tr.competitions ?? {})) expect(competitions, k).toContain(k);
      for (const k of Object.keys(tr.facts ?? {})) expect(facts, k).toContain(k);
      for (const k of Object.keys(tr.records ?? {})) expect(records, k).toContain(k);
      for (const k of Object.keys(tr.players ?? {})) expect(players, k).toContain(k);
      for (const k of Object.keys(tr.titleNotes ?? {})) expect(notes, k).toContain(k);
    });
    it(`${locale}: every trophy name and fact is translated`, () => {
      for (const c of shown) expect(tr.competitions?.[c]?.name, c).toBeTruthy();
      for (const f of facts) expect(tr.facts?.[f]?.text, f).toBeTruthy();
    });
  }

  it("falls back to English for anything missing", async () => {
    const repo = localizeRepository(jsonRepository, { facts: { founded: { text: "Fondé en 1937." } } });
    const out = await repo.facts();
    expect(out.find((f) => f.slug === "founded")?.text).toBe("Fondé en 1937.");
    expect(out.find((f) => f.slug === "stadium")?.text).toBe(factsFile.facts.find((f) => f.slug === "stadium")?.text);
  });

  it("keeps keys untouched for right-to-left text", async () => {
    const repo = localizeRepository(jsonRepository, ar as DataTranslations, true);
    const seasons = await repo.seasons();
    expect(seasons.some((s) => s.label === "1985–86")).toBe(true);
    const fact = (await repo.facts()).find((f) => f.slug === "super-cup-run");
    expect(fact?.text).toContain("⁦1947–48⁩");
  });
});

describe("messages", () => {
  it("Arabic plurals use the right form", () => {
    const t = getMessages("ar");
    expect(t.trophies.titleCount(1)).toBe("لقب واحد");
    expect(t.trophies.titleCount(2)).toBe("لقبان");
    expect(t.trophies.titleCount(5)).toBe("5 ألقاب");
    expect(t.trophies.titleCount(22)).toBe("22 لقبا");
  });
  it("French ordinals", () => {
    expect(getMessages("fr").common.ordinal(1)).toBe("1er");
    expect(getMessages("fr").common.ordinal(3)).toBe("3e");
  });
  it("search links stay in the current language", () => {
    const idx = buildSearchIndex({ players: [], seasons: [], titles: [], competitions: [], coaches: [] }, "fr");
    expect(idx.every((i) => i.href.startsWith("/fr/"))).toBe(true);
  });
});

describe("right-to-left helpers", () => {
  it("isolates number ranges", () => {
    expect(isolateRanges("من 1947–48 إلى 1951–52")).toBe("من ⁦1947–48⁩ إلى ⁦1951–52⁩");
  });
  it("shapes Arabic into presentation forms", () => {
    // beh joins the alef after it: initial beh, final alef
    expect(shapeArabic("با")).toBe("ﺑﺎ");
    // lam + alef becomes one ligature
    expect(shapeArabic("لا")).toBe("ﻻ");
    // no code point is left in the Arabic block
    expect(/[؀-ۿ]/.test(shapeArabic("تأسس الوداد في الدار البيضاء"))).toBe(false);
  });
  it("lays words out right to left, punctuation on the left", () => {
    const tokens = rtlTokens("هل تعلم؟");
    expect(tokens).toHaveLength(2);
    expect(tokens[1].punct?.[0]).toEqual({ text: "?", flip: "mirror" });
  });
});
