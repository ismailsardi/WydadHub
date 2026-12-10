import { isolateRanges } from "@/i18n/bidi";
import type { Locale } from "@/i18n/config";
import type { Repository, Rivalry } from "../types";

/**
 * Translations for data text live next to the data, in data/i18n/<locale>.json, keyed by slug.
 * Anything missing falls back to the English value, so a new player or fact from the weekly ETL
 * shows up straight away and can be translated later.
 */
export interface DataTranslations {
  competitions?: Record<string, { name?: string; note?: string }>;
  /** Keyed by the English note text, since title notes are shared between seasons. */
  titleNotes?: Record<string, string>;
  facts?: Record<string, { text?: string }>;
  records?: Record<string, { label?: string; value?: string; detail?: string }>;
  players?: Record<string, { note?: string; why?: string; wydadYears?: string; highlights?: string[] }>;
  seasons?: Record<string, { note?: string }>;
  /** Keyed by match date (YYYY-MM-DD). */
  lineups?: Record<string, { match?: string; result?: string; opponent?: string }>;
  sources?: Record<string, { title?: string }>;
  rivalries?: Record<
    string,
    {
      name?: string;
      opponent?: string;
      opponentShort?: string;
      tagline?: string;
      sourceNote?: string;
      /** Keyed by the moment's date. */
      moments?: Record<string, { title?: string; text?: string }>;
      /** Keyed by the English note text. */
      matchNotes?: Record<string, string>;
    }
  >;
  /** Continental campaign and tie notes, keyed by the English text. Read by src/lib/continental-text.ts. */
  continentalNotes?: Record<string, string>;
}

/** Copy translated fields over an English row, ignoring empty values. */
function overlay<T extends object>(row: T, patch: object | undefined): T {
  if (!patch) return row;
  const out = { ...row } as Record<string, unknown>;
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined && v !== null && v !== "" && k in out) out[k] = v;
  }
  return out as T;
}

/** Run a text fix over the prose fields of a row (never over slugs, labels or other keys). */
function prose<T extends object>(row: T, fields: string[], fix?: (s: string) => string): T {
  if (!fix) return row;
  const out = { ...row } as Record<string, unknown>;
  for (const f of fields) {
    const v = out[f];
    if (typeof v === "string") out[f] = fix(v);
    else if (Array.isArray(v)) out[f] = v.map((x) => (typeof x === "string" ? fix(x) : x));
  }
  return out as T;
}

/**
 * Overlay translations on the base repository. For right-to-left languages, number ranges in prose
 * ("1985–86", "10–0") are isolated so they keep their order.
 */
export function localizeRepository(repo: Repository, tr: DataTranslations, rtl = false): Repository {
  const fix = rtl ? isolateRanges : undefined;
  return {
    ...repo,
    competitions: async () => (await repo.competitions()).map((c) => prose(overlay(c, tr.competitions?.[c.slug]), ["note"], fix)),
    titles: async () =>
      (await repo.titles()).map((t) => prose(t.note && tr.titleNotes?.[t.note] ? { ...t, note: tr.titleNotes[t.note] } : t, ["note"], fix)),
    facts: async () => (await repo.facts()).map((f) => prose(overlay(f, tr.facts?.[f.slug]), ["text"], fix)),
    records: async () => (await repo.records()).map((r) => prose(overlay(r, tr.records?.[r.slug]), ["label", "detail"], fix)),
    players: async () =>
      (await repo.players()).map((p) => prose(overlay(p, tr.players?.[p.slug]), ["note", "why", "wydadYears", "highlights"], fix)),
    seasons: async () => (await repo.seasons()).map((s) => prose(overlay(s, tr.seasons?.[s.label]), ["note"], fix)),
    lineups: async () => (await repo.lineups()).map((l) => prose(overlay(l, tr.lineups?.[l.date]), ["match", "result"], fix)),
    sources: async () => (await repo.sources()).map((s) => overlay(s, tr.sources?.[s.key])),
    rivalries: async () => (await repo.rivalries()).map((r) => localizeRivalry(r, tr.rivalries?.[r.slug], fix)),
  };
}

function localizeRivalry(r: Rivalry, t: NonNullable<DataTranslations["rivalries"]>[string] | undefined, fix?: (s: string) => string): Rivalry {
  if (!t) return r;
  const text = (s: string) => (fix ? fix(s) : s);
  return {
    ...overlay(r, { name: t.name, opponent: t.opponent, opponentShort: t.opponentShort, tagline: t.tagline && text(t.tagline) }),
    sourceSummary: t.sourceNote ? { ...r.sourceSummary, note: text(t.sourceNote) } : r.sourceSummary,
    moments: r.moments.map((m) => {
      const mt = t.moments?.[m.date];
      return mt ? { ...m, title: text(mt.title ?? m.title), text: text(mt.text ?? m.text) } : m;
    }),
    matches: r.matches.map((m) => (m.note && t.matchNotes?.[m.note] ? { ...m, note: text(t.matchNotes[m.note]) } : m)),
  };
}

export async function loadTranslations(locale: Locale): Promise<DataTranslations> {
  switch (locale) {
    case "fr":
      return (await import("../../../data/i18n/fr.json")).default as DataTranslations;
    case "ar":
      return (await import("../../../data/i18n/ar.json")).default as DataTranslations;
    default:
      return {};
  }
}
