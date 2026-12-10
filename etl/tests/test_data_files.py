"""The committed JSON must always pass the same validation the ETL applies before writing."""

import json
from pathlib import Path

from wydadhub_etl.merge import merge_seasons, merge_squad
from wydadhub_etl.models import Player, PlayersFile, Season, SeasonsFile

DATA = Path(__file__).resolve().parents[2] / "data"


def load(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def test_players_file_is_valid():
    f = PlayersFile.model_validate(load("players.json"))
    assert len({p.slug for p in f.players}) == len(f.players)


def test_seasons_file_is_valid_and_contiguous():
    f = SeasonsFile.model_validate(load("seasons.json"))
    years = [s.startYear for s in f.seasons]
    assert years == list(range(years[0], years[-1] + 1))


def test_merge_squad_keeps_legends_and_reports_changes():
    existing = PlayersFile.model_validate(load("players.json"))
    current = [p for p in existing.players if p.status == "CURRENT"]
    newcomer = Player(
        slug="new-signing",
        name="New Signing",
        position="FW",
        nationality="MAR",
        shirtNumber=98,
        status="CURRENT",
        source="wiki-club",
    )
    scraped = current[1:] + [newcomer]
    merged, changes = merge_squad(existing, scraped, "2027-01-01")
    assert changes.added == ["new-signing"]
    assert changes.removed == [current[0].slug]
    assert merged.squadAsOf == "2027-01-01"
    assert sum(p.status == "LEGEND" for p in merged.players) == sum(p.status == "LEGEND" for p in existing.players)


def test_merge_squad_without_changes_keeps_date():
    existing = PlayersFile.model_validate(load("players.json"))
    current = [p for p in existing.players if p.status == "CURRENT"]
    merged, changes = merge_squad(existing, current, "2027-01-01")
    assert merged.squadAsOf == existing.squadAsOf
    assert changes.summary("squad") == "squad: no changes"


def test_merge_seasons_adds_new_and_keeps_notes():
    existing = SeasonsFile.model_validate(load("seasons.json"))
    noted = next(s for s in existing.seasons if s.note)
    scraped = [
        Season(label="2025–26", startYear=2025, leaguePosition=2),
        Season(label=noted.label, startYear=noted.startYear, leaguePosition=(noted.leaguePosition or 0) + 1),
    ]
    merged, changes = merge_seasons(existing, scraped)
    assert changes.added == ["2025–26"]
    assert changes.updated == [noted.label]
    assert next(s for s in merged.seasons if s.label == noted.label).note == noted.note
