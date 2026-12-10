"""Small normalisation helpers shared by the parsers."""

from __future__ import annotations

import re
import unicodedata

EN_DASH = "–"


def slugify(name: str) -> str:
    ascii_name = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", ascii_name.lower()).strip("-")


def season_label(start_year: int) -> str:
    """1990 -> '1990–91', 1999 -> '1999–2000' (the form Wikipedia uses for the century turn)."""
    end = start_year + 1
    if end % 100 == 0:
        return f"{start_year}{EN_DASH}{end}"
    return f"{start_year}{EN_DASH}{end % 100:02d}"


def normalise_season(raw: str) -> str | None:
    """Accepts '1990-91', '1990–91', '1990/91', '1990–1991' and returns the canonical label."""
    m = re.search(r"(\d{4})\s*[-–/]\s*(\d{2,4})", raw)
    if not m:
        return None
    start = int(m.group(1))
    end_raw = m.group(2)
    end = int(end_raw) if len(end_raw) == 4 else (start // 100) * 100 + int(end_raw)
    if end < start:
        end += 100
    if end != start + 1:
        return None
    return season_label(start)


def parse_position(raw: str) -> int | None:
    """'1st', '2nd', '3', '1st (C)' -> int. Returns None for anything that isn't a placing."""
    m = re.match(r"\s*(\d{1,2})(st|nd|rd|th)?\b", raw)
    return int(m.group(1)) if m else None
