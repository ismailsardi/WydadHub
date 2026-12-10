"use client";

import { useMemo, useState } from "react";
import type { RivalryCompetition, RivalryMatch } from "@/lib/types";
import { useLocale } from "@/i18n/locale-context";
import { matchDate } from "@/i18n/sport";
import { chronological, headToHead, matchYear, outcome, type Outcome } from "@/lib/rivalries";

type Filter<T> = T | "all";

const DOT: Record<Outcome, string> = { W: "bg-red-wac", D: "bg-draw", L: "bg-rival" };

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`focus-ring rounded-lg border px-3 py-1.5 text-sm transition-colors ${active ? "border-white/30 bg-white/[0.08] text-white" : "border-line text-soft hover:text-white"}`}
    >
      {children}
    </button>
  );
}

/** Every meeting, newest first, filterable by competition, decade and result. */
export function MatchExplorer({ matches, opponentShort }: { matches: RivalryMatch[]; opponentShort: string }) {
  const { locale, t: all } = useLocale();
  const t = all.rivalry;
  const [comp, setComp] = useState<Filter<RivalryCompetition>>("all");
  const [decade, setDecade] = useState<Filter<number>>("all");
  const [result, setResult] = useState<Filter<Outcome>>("all");

  const ordered = useMemo(() => chronological(matches).reverse(), [matches]);
  const comps = useMemo(() => [...new Set(matches.map((m) => m.competition))], [matches]);
  const decades = useMemo(() => [...new Set(ordered.map((m) => Math.floor(matchYear(m) / 10) * 10))].sort((a, b) => a - b), [ordered]);
  const shown = ordered.filter(
    (m) =>
      (comp === "all" || m.competition === comp) &&
      (decade === "all" || Math.floor(matchYear(m) / 10) * 10 === decade) &&
      (result === "all" || outcome(m) === result),
  );
  const rec = headToHead(shown);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Chip active={comp === "all"} onClick={() => setComp("all")}>
          {t.allCompetitions}
        </Chip>
        {comps.map((c) => (
          <Chip key={c} active={comp === c} onClick={() => setComp(c)}>
            {t.competition[c]}
          </Chip>
        ))}
        <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
        <label className="flex items-center gap-2 text-sm text-soft">
          <span className="sr-only">{t.decade}</span>
          <select
            value={decade}
            onChange={(e) => setDecade(e.target.value === "all" ? "all" : Number(e.target.value))}
            className="focus-ring rounded-lg border border-line bg-panel px-3 py-1.5 text-sm text-white"
          >
            <option value="all">{t.allDecades}</option>
            {decades.map((d) => (
              <option key={d} value={d}>
                {all.common.decade(d)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-soft">
          <span className="sr-only">{t.result}</span>
          <select
            value={result}
            onChange={(e) => setResult(e.target.value as Filter<Outcome>)}
            className="focus-ring rounded-lg border border-line bg-panel px-3 py-1.5 text-sm text-white"
          >
            <option value="all">{t.allResults}</option>
            <option value="W">{t.wydadWins}</option>
            <option value="D">{t.draws}</option>
            <option value="L">{t.opponentWins(opponentShort)}</option>
          </select>
        </label>
      </div>
      <p className="mb-3 text-sm text-muted" aria-live="polite">
        {t.filteredSummary(rec.played, rec.wins, rec.draws, rec.losses, opponentShort, rec.goalsFor, rec.goalsAgainst)}
      </p>
      <ul className="card max-h-[34rem] divide-y divide-line overflow-y-auto">
        {shown.map((m, i) => {
          const o = outcome(m);
          const home = m.wydadHome ? t.wydad : opponentShort;
          const away = m.wydadHome ? opponentShort : t.wydad;
          const hs = m.wydadHome ? m.wydad : m.opponent;
          const as = m.wydadHome ? m.opponent : m.wydad;
          return (
            <li key={`${m.season}-${m.competition}-${i}`} className="grid grid-cols-[auto_1fr] gap-x-3 px-4 py-3 sm:grid-cols-[7.5rem_1fr_auto] sm:items-center">
              <span className={`mt-1.5 h-2.5 w-2.5 rounded-full sm:hidden ${DOT[o]}`} aria-hidden="true" />
              <div className="text-xs text-muted sm:order-none">
                <div className="text-soft">{matchDate(locale, m)}</div>
                <div>
                  {t.competition[m.competition]}
                  {m.round && m.competition !== "league" ? ` · ${t.round[m.round] ?? m.round}` : ""}
                </div>
              </div>
              <div className="col-start-2 mt-1 flex items-center gap-3 sm:col-start-auto sm:mt-0">
                <span className={`hidden h-2.5 w-2.5 shrink-0 rounded-full sm:block ${DOT[o]}`} aria-hidden="true" />
                <span className={`min-w-0 flex-1 text-end ${m.wydadHome ? "font-semibold text-white" : "text-soft"}`}>{home}</span>
                <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-display text-lg font-semibold tabular-nums">
                  {hs}–{as}
                </span>
                <span className={`min-w-0 flex-1 ${!m.wydadHome ? "font-semibold text-white" : "text-soft"}`}>{away}</span>
              </div>
              <div className="col-start-2 text-xs text-muted sm:col-start-auto sm:max-w-56 sm:text-end">
                {m.advanced && <span className="block text-soft">{t.wentThrough(m.advanced === "wydad" ? t.wydad : opponentShort)}</span>}
                {m.note}
              </div>
            </li>
          );
        })}
        {shown.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted">{t.noMatches}</li>}
      </ul>
    </div>
  );
}
