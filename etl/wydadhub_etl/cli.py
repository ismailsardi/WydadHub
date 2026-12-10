"""Command line entry point.

python -m wydadhub_etl refresh            # fetch, validate, merge, write /data
python -m wydadhub_etl refresh --dry-run  # print what would change
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

from .merge import merge_seasons, merge_squad, write_json
from .models import PlayersFile, SeasonsFile
from .parsers import parse_seasons, parse_squad, section
from .wikipedia import fetch_wikitext

DATA_DIR = Path(__file__).resolve().parents[2] / "data"
CLUB_PAGE = "Wydad AC"
SEASONS_PAGE = "List of Wydad AC seasons"
MIN_SQUAD = 15  # fewer rows than this means the page layout changed; refuse to overwrite good data


def refresh(data_dir: Path, *, dry_run: bool, only: set[str]) -> int:
    today = dt.date.today().isoformat()
    report: list[str] = []

    if "squad" in only:
        wikitext = fetch_wikitext(CLUB_PAGE)
        squad_text = section(wikitext, r"^(current |first[- ]team )?squad") or wikitext
        scraped = parse_squad(squad_text)
        if len(scraped) < MIN_SQUAD:
            print(f"squad: only {len(scraped)} players parsed, keeping existing data", file=sys.stderr)
            return 1
        path = data_dir / "players.json"
        existing = PlayersFile.model_validate(json.loads(path.read_text(encoding="utf-8")))
        merged, changes = merge_squad(existing, scraped, today)
        report.append(changes.summary("squad"))
        if not dry_run:
            write_json(path, merged)

    if "seasons" in only:
        scraped_seasons = parse_seasons(fetch_wikitext(SEASONS_PAGE))
        if len(scraped_seasons) < 30:
            print(f"seasons: only {len(scraped_seasons)} rows parsed, keeping existing data", file=sys.stderr)
            return 1
        path = data_dir / "seasons.json"
        existing_s = SeasonsFile.model_validate(json.loads(path.read_text(encoding="utf-8")))
        merged_s, changes = merge_seasons(existing_s, scraped_seasons)
        report.append(changes.summary("seasons"))
        if not dry_run:
            write_json(path, merged_s)

    print("\n".join(report))
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="wydadhub-etl", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("refresh", help="refresh /data from Wikipedia")
    r.add_argument("--dry-run", action="store_true")
    r.add_argument("--only", default="squad,seasons", help="comma-separated: squad,seasons")
    r.add_argument("--data-dir", type=Path, default=DATA_DIR)
    args = parser.parse_args(argv)
    if args.cmd == "refresh":
        return refresh(args.data_dir, dry_run=args.dry_run, only=set(args.only.split(",")))
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
