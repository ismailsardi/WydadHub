from pathlib import Path

from wydadhub_etl.parsers import parse_seasons, parse_squad, section
from wydadhub_etl.text import normalise_season, parse_position, season_label, slugify

FIX = Path(__file__).parent / "fixtures"


def read(name: str) -> str:
    return (FIX / name).read_text(encoding="utf-8")


def test_squad_section_only_reads_numbered_first_team():
    text = section(read("club_page.wikitext"), r"^(current |first[- ]team )?squad")
    players = parse_squad(text)
    assert [p.shirtNumber for p in players] == [2, 10, 15, 20, 40]
    assert all(p.status == "CURRENT" for p in players)


def test_squad_cleans_links_refs_and_disambiguators():
    text = section(read("club_page.wikitext"), r"squad")
    by_no = {p.shirtNumber: p for p in parse_squad(text)}
    assert by_no[20].name == "Moises Paniagua"
    assert by_no[20].slug == "moises-paniagua"
    assert by_no[20].note == "On loan from Always Ready."
    assert by_no[40].name == "Omar Aqzdaou"
    assert by_no[15].slug == "silvere-ganvoula"
    assert by_no[15].nationality == "CGO"


def test_seasons_table_takes_last_row_and_skips_totals():
    seasons = parse_seasons(read("seasons_page.wikitext"))
    assert [(s.label, s.leaguePosition) for s in seasons] == [
        ("1984–85", 4),
        ("1985–86", 1),
        ("1986–87", 6),
        ("1999–2000", 2),
    ]


def test_text_helpers():
    assert season_label(1999) == "1999–2000"
    assert season_label(2016) == "2016–17"
    assert normalise_season("2016-17") == "2016–17"
    assert normalise_season("2016/2017") == "2016–17"
    assert normalise_season("2016–19") is None
    assert parse_position("1st (C)") == 1
    assert parse_position("—") is None
    assert slugify("Naïm Byar") == "naim-byar"
