"""Merges freshly scraped rows into the committed JSON without losing hand-curated fields."""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path

from .models import Player, PlayersFile, Season, SeasonsFile


@dataclass
class Changes:
    added: list[str] = field(default_factory=list)
    removed: list[str] = field(default_factory=list)
    updated: list[str] = field(default_factory=list)

    def summary(self, what: str) -> str:
        if not (self.added or self.removed or self.updated):
            return f"{what}: no changes"
        parts = []
        if self.added:
            parts.append(f"+{len(self.added)} ({', '.join(self.added)})")
        if self.removed:
            parts.append(f"-{len(self.removed)} ({', '.join(self.removed)})")
        if self.updated:
            parts.append(f"~{len(self.updated)} ({', '.join(self.updated)})")
        return f"{what}: " + "; ".join(parts)


def merge_squad(existing: PlayersFile, scraped: list[Player], as_of: str) -> tuple[PlayersFile, Changes]:
    """Replaces the CURRENT players with the scraped squad. Legends are curated by hand and kept as-is."""
    changes = Changes()
    old = {p.slug: p for p in existing.players if p.status == "CURRENT"}
    new = {p.slug: p for p in scraped}
    changes.added = sorted(new.keys() - old.keys())
    changes.removed = sorted(old.keys() - new.keys())
    changes.updated = sorted(
        s for s in new.keys() & old.keys() if new[s].model_dump(exclude={"note"}) != old[s].model_dump(exclude={"note"})
    )
    legends = [p for p in existing.players if p.status == "LEGEND"]
    current = sorted(new.values(), key=lambda p: (p.shirtNumber or 999, p.name))
    squad_changed = bool(changes.added or changes.removed or changes.updated)
    return PlayersFile(squadAsOf=as_of if squad_changed else existing.squadAsOf, players=current + legends), changes


def merge_seasons(existing: SeasonsFile, scraped: list[Season]) -> tuple[SeasonsFile, Changes]:
    """Scraped positions win; notes written by hand are carried over."""
    changes = Changes()
    by_label = {s.label: s for s in existing.seasons}
    merged: dict[str, Season] = dict(by_label)
    for s in scraped:
        old = by_label.get(s.label)
        if old is None:
            changes.added.append(s.label)
            merged[s.label] = s
        elif old.leaguePosition != s.leaguePosition and s.leaguePosition is not None:
            changes.updated.append(s.label)
            merged[s.label] = s.model_copy(update={"note": old.note})
    seasons = sorted(merged.values(), key=lambda s: s.startYear)
    return SeasonsFile(source=existing.source, seasons=seasons), changes


def write_json(path: Path, model: PlayersFile | SeasonsFile) -> None:
    data = model.model_dump(exclude_none=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
