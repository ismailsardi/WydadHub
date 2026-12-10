"""Turns Wikipedia wikitext into typed rows.

The parsers work on structure (templates and table headers), not on line positions,
so small edits to the articles don't break them.
"""

from __future__ import annotations

import contextlib
import re
from collections.abc import Iterable

import mwparserfromhell
from mwparserfromhell.nodes import Template
from mwparserfromhell.wikicode import Wikicode

from .models import Player, Season
from .text import normalise_season, parse_position, slugify

SQUAD_TEMPLATES = {"fs player", "football squad player", "fs player2"}
POSITIONS = {"GK", "DF", "MF", "FW"}


def _plain(value: str | Wikicode) -> str:
    """Strips links, refs and formatting: '[[Ayoub El Kaabi|El Kaabi]]' -> 'El Kaabi'."""
    code = mwparserfromhell.parse(str(value))
    for ref in code.filter_tags(matches=lambda t: str(t.tag).lower() == "ref"):
        with contextlib.suppress(ValueError):
            code.remove(ref)
    text = code.strip_code(normalize=True, collapse=True)
    return re.sub(r"\s+", " ", text).strip()


def _link_target_name(value: str) -> str:
    """'[[Mohamed Rayhi (footballer)|Mohamed Rayhi]]' -> 'Mohamed Rayhi'. Drops trailing '(footballer)' disambiguators."""
    code = mwparserfromhell.parse(value)
    links = code.filter_wikilinks()
    name = (str(links[0].text) if links[0].text else str(links[0].title)) if links else value
    return re.sub(r"\s*\([^)]*\)\s*$", "", _plain(name)).strip()


def _param(t: Template, *names: str) -> str | None:
    for n in names:
        if t.has(n):
            v = str(t.get(n).value).strip()
            if v:
                return v
    return None


def section(wikitext: str, heading_pattern: str) -> str:
    """Returns the body of the first section whose heading matches, up to the next heading of the same or higher level."""
    code = mwparserfromhell.parse(wikitext)
    rx = re.compile(heading_pattern, re.I)
    for sec in code.get_sections(flat=False, include_lead=False):
        headings = sec.filter_headings(recursive=False)
        if headings and rx.search(_plain(headings[0].title)):
            return str(sec)
    return ""


def parse_squad(wikitext: str, *, source: str = "wiki-club") -> list[Player]:
    """Reads {{Fs player}} rows. Players with no shirt number are skipped: the site lists the numbered first team."""
    code = mwparserfromhell.parse(wikitext)
    players: list[Player] = []
    seen: set[str] = set()
    for t in code.filter_templates():
        if str(t.name).strip().lower() not in SQUAD_TEMPLATES:
            continue
        name_raw = _param(t, "name")
        no_raw = _param(t, "no", "number")
        if not name_raw or not no_raw or not no_raw.strip().isdigit():
            continue
        name = _link_target_name(name_raw)
        slug = slugify(name)
        if slug in seen:
            continue
        seen.add(slug)
        pos = (_param(t, "pos") or "").upper()
        nat = (_param(t, "nat") or "").upper()
        other = _param(t, "other")
        note = None
        if other:
            other_text = _plain(other)
            if other_text:
                note = other_text[0].upper() + other_text[1:]
                if not note.endswith("."):
                    note += "."
        players.append(
            Player(
                slug=slug,
                name=name,
                position=pos if pos in POSITIONS else None,
                nationality=nat if re.fullmatch(r"[A-Z]{3}", nat) else None,
                shirtNumber=int(no_raw),
                status="CURRENT",
                note=note,
                source=source,
            )
        )
    return players


def _table_rows(table_text: str) -> list[list[str]]:
    """Splits a wikitable into rows of raw cell strings. Header cells ('!') are included."""
    rows: list[list[str]] = []
    current: list[str] = []
    for line in table_text.splitlines():
        line = line.strip()
        if line.startswith("{|") or line.startswith("|+"):
            continue
        if line.startswith("|-") or line.startswith("|}"):
            if current:
                rows.append(current)
            current = []
            continue
        if line.startswith("!") or line.startswith("|"):
            sep = "!!" if line.startswith("!") else "||"
            body = line[1:]
            for cell in body.split(sep):
                # Drop cell attributes: 'style="..." | value' -> 'value' (but keep links like [[a|b]]).
                stripped = re.sub(r"\[\[.*?\]\]|\{\{.*?\}\}", lambda m: "\0" * len(m.group(0)), cell)
                if "|" in stripped:
                    cell = cell[stripped.index("|") + 1 :]
                current.append(cell.strip())
    if current:
        rows.append(current)
    return rows


def _tables(wikitext: str) -> Iterable[str]:
    depth = 0
    start = None
    for i, line in enumerate(wikitext.splitlines(keepends=True)):
        s = line.lstrip()
        if s.startswith("{|"):
            if depth == 0:
                start = i
            depth += 1
        elif s.startswith("|}") and depth:
            depth -= 1
            if depth == 0 and start is not None:
                yield "".join(wikitext.splitlines(keepends=True)[start : i + 1])


def parse_seasons(wikitext: str) -> list[Season]:
    """Finds the table with a 'Season' column and a position column ('Pos', 'Position') and reads one row per season."""
    out: dict[str, Season] = {}
    for table in _tables(wikitext):
        rows = _table_rows(table)
        header_idx = next(
            (i for i, r in enumerate(rows[:3]) if any(_plain(c).lower() == "season" for c in r)),
            None,
        )
        if header_idx is None:
            continue
        headers = [_plain(c).lower() for c in rows[header_idx]]
        season_col = headers.index("season")
        pos_col = next((i for i, h in enumerate(headers) if h in {"pos", "pos.", "position", "league pos"}), None)
        if pos_col is None:
            continue
        for row in rows[header_idx + 1 :]:
            if len(row) <= max(season_col, pos_col):
                continue
            label = normalise_season(_plain(row[season_col]))
            if not label:
                continue
            pos = parse_position(_plain(row[pos_col]))
            # Keep the last row for a season: Wikipedia lists play-off rounds after the group stage.
            out[label] = Season(label=label, startYear=int(label[:4]), leaguePosition=pos)
    return sorted(out.values(), key=lambda s: s.startYear)
