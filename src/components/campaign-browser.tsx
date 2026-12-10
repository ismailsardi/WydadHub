"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/i18n/locale-context";

export interface CampaignSummary {
  slug: string;
  season: string;
  competition: string;
  competitionLabel: string;
  name: string;
  outcome: { kind: "winner" | "runner-up" | "out"; label: string };
  record: { won: number; drawn: number; lost: number; goalsFor: number; goalsAgainst: number };
  /** One step per knockout round or group, in order: true = went through. */
  steps: { label: string; through: boolean; group: boolean }[];
}

const OUTCOME_STYLE = {
  winner: "border-gold/50 bg-gold/10 text-gold",
  "runner-up": "border-white/25 bg-white/[0.06] text-white",
  out: "border-line bg-transparent text-muted",
} as const;

export function CampaignBrowser({ campaigns, competitions }: { campaigns: CampaignSummary[]; competitions: { key: string; label: string; count: number }[] }) {
  const { t: all, href } = useLocale();
  const t = all.continental;
  const [filter, setFilter] = useState<string | null>(null);
  const shown = (filter ? campaigns.filter((c) => c.competition === filter) : campaigns).slice().reverse();

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={t.filterAria}>
        <Chip active={filter === null} onClick={() => setFilter(null)}>
          {t.all} <span className="text-muted">{campaigns.length}</span>
        </Chip>
        {competitions.map((c) => (
          <Chip key={c.key} active={filter === c.key} onClick={() => setFilter(c.key)}>
            {c.label} <span className="text-muted">{c.count}</span>
          </Chip>
        ))}
      </div>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <li key={c.slug}>
            <Link
              href={href(`/continental/${c.slug}`)}
              className={`focus-ring group card relative flex h-full flex-col overflow-hidden p-5 transition-colors hover:border-white/25 ${c.outcome.kind === "winner" ? "border-gold/40" : ""}`}
            >
              {c.outcome.kind === "winner" && <div className="absolute inset-x-0 top-0 h-1 bg-gold" aria-hidden="true" />}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-display text-3xl font-semibold leading-none tabular-nums" dir="ltr">
                    <bdi>{c.season}</bdi>
                  </div>
                  <div className="mt-1.5 text-sm text-soft">{c.name}</div>
                </div>
                <span className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${OUTCOME_STYLE[c.outcome.kind]}`}>
                  {c.outcome.kind === "out" ? t.eliminated : c.outcome.label}
                </span>
              </div>
              <div className="mt-5 flex items-center gap-1" aria-hidden="true">
                {c.steps.map((s, i) => (
                  <span
                    key={i}
                    title={s.label}
                    className={`h-1.5 flex-1 rounded-full ${s.through ? (i === c.steps.length - 1 && c.outcome.kind === "winner" ? "bg-gold" : "bg-red-wac") : "bg-white/15"}`}
                  />
                ))}
              </div>
              <div className="mt-3 flex items-end justify-between gap-3 text-xs text-muted">
                <span>{c.outcome.kind === "out" ? c.outcome.label : `${c.steps.length} ${t.rounds(c.steps.length)}`}</span>
                <span className="tabular-nums">
                  {t.wdl(c.record.won, c.record.drawn, c.record.lost)}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`focus-ring rounded-full border px-3.5 py-1.5 text-sm transition-colors ${active ? "border-red-wac bg-red-wac/15 text-white" : "border-line text-soft hover:border-white/25 hover:text-white"}`}
    >
      {children}
    </button>
  );
}
