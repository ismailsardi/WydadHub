import { getMessages, type Locale } from "@/i18n";
import { isolateRanges } from "@/i18n/bidi";
import ar from "../../data/i18n/ar.json";
import fr from "../../data/i18n/fr.json";
import type { AwayMapGeometry } from "./away-map";
import { stagesOf, type Campaign, type ContinentalCompetition, type Outcome } from "./continental";

const NOTES: Partial<Record<Locale, Record<string, string>>> = { fr: fr.continentalNotes, ar: ar.continentalNotes };

/**
 * Continental labels in the reader's language. The data and src/lib/continental.ts stay in English;
 * pages call these helpers to show rounds, outcomes, competitions and notes.
 */
export function continentalText(locale: Locale) {
  const t = getMessages(locale).continental;
  const round = (r: string) => t.round[r] ?? r;
  const groupFinish = (finish?: string) => {
    const m = finish?.match(/^(\d+)\D* of (\d+)$/);
    return m ? t.groupFinish(Number(m[1]), Number(m[2])) : (finish ?? "");
  };
  const score = (value: string) =>
    value === "Walkover"
      ? t.walkover
      : value === "Abandoned"
        ? t.abandoned
        : value.replace(" a.e.t.", ` ${t.aet}`).replace(/ p\)$/, ` ${t.pens})`).replace("(a)", t.awayGoals);
  return {
    t,
    score,
    /** Map pins with their trip labels translated, ready to hand to the client map. */
    geo: (geo: AwayMapGeometry): AwayMapGeometry => ({
      ...geo,
      pins: geo.pins.map((p) => ({
        ...p,
        trips: p.trips.map((trip) => ({ ...trip, competitionLabel: t.competition[trip.competition], round: round(trip.round), score: score(trip.score) })),
      })),
    }),
    round,
    groupFinish,
    competition: (key: ContinentalCompetition) => t.competition[key],
    name: (c: Pick<Campaign, "name">) => t.name[c.name] ?? c.name,
    note: (text: string) => {
      const out = NOTES[locale]?.[text] ?? text;
      return locale === "ar" ? isolateRanges(out) : out;
    },
    outcome(c: Campaign): { kind: Outcome; label: string } {
      const last = c.ties.at(-1)!;
      if (last.round === "Final") return last.through ? { kind: "winner", label: t.winners } : { kind: "runner-up", label: t.runnersUp };
      if (c.outcome) return { kind: "out", label: t.outcomeNotes[c.outcome] ?? c.outcome };
      if (last.round === "Group stage") return { kind: "out", label: t.groupStageOut(groupFinish(c.groupFinish)) };
      return { kind: "out", label: t.outIn(round(last.round)) };
    },
    steps: (c: Campaign) =>
      stagesOf(c).map((s) =>
        s.kind === "group"
          ? { label: t.groupStageOut(groupFinish(c.groupFinish)), through: !!c.groupThrough, group: true }
          : { label: round(s.tie.round), through: !!s.tie.through, group: false },
      ),
  };
}
