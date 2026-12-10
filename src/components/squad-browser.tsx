"use client";

import { useMemo, useState } from "react";
import { useLocale } from "@/i18n/locale-context";
import type { Player, Position } from "@/lib/types";
import { POSITION_ORDER, groupByPosition } from "@/lib/stats";
import { PlayerCard } from "./player-card";

type Filter = "ALL" | Position;

export function SquadBrowser({ players }: { players: Player[] }) {
  const { t: m } = useLocale();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [q, setQ] = useState("");

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return players.filter(
      (p) => (filter === "ALL" || p.position === filter) && (!needle || p.name.toLowerCase().includes(needle) || String(p.shirtNumber ?? "") === needle),
    );
  }, [players, filter, q]);

  const groups = groupByPosition(visible);
  const tabs: { key: Filter; label: string; count: number }[] = [
    { key: "ALL", label: m.players.all, count: players.length },
    ...POSITION_ORDER.map((p) => ({ key: p, label: m.players.positionGroup[p], count: players.filter((x) => x.position === p).length })),
  ];

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="tablist" aria-label={m.players.tabsAria}>
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={filter === t.key}
              onClick={() => setFilter(t.key)}
              className={`focus-ring shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                filter === t.key ? "border-red-wac bg-red-wac text-white" : "border-line text-soft hover:border-white/25 hover:text-white"
              }`}
            >
              {t.label} <span className="ms-0.5 text-xs opacity-70">{t.count}</span>
            </button>
          ))}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={m.players.filterPlaceholder}
          aria-label={m.players.filterAria}
          className="focus-ring h-10 w-full rounded-xl border border-line bg-panel px-3 text-sm placeholder:text-muted sm:w-64"
        />
      </div>
      {groups.length === 0 && <p className="card p-8 text-center text-sm text-muted">{m.players.noMatch}</p>}
      <div className="space-y-10">
        {groups.map((g) => (
          <div key={g.position}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              {m.players.positionGroup[g.position]} <span className="text-white/30">· {g.players.length}</span>
            </h3>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
              {g.players.map((p) => (
                <PlayerCard key={p.slug} player={p} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
