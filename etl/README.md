# WydadHub ETL

Python pipeline that keeps `/data` up to date.

```
Wikipedia API ──► fetch (wikipedia.py) ──► parse (parsers.py) ──► validate (models.py) ──► merge (merge.py) ──► data/*.json
```

- **Extract:** pulls raw wikitext through the MediaWiki API with an identifying User-Agent and retries.
- **Transform:** reads `{{Fs player}}` templates for the squad and finds the seasons table by its headers (`Season`, `Pos.`), so cosmetic edits to the articles don't break it.
- **Validate:** every row goes through a strict Pydantic model. If a scrape returns suspiciously few rows, the run fails and the committed data stays untouched.
- **Merge:** scraped fields win, hand-curated fields (legend notes, season notes, honours) are kept.

```bash
cd etl
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
python -m wydadhub_etl refresh --dry-run   # show what would change
python -m wydadhub_etl refresh             # write data/*.json
pytest && ruff check .
```

Parsers are tested against wikitext fixtures in `tests/fixtures/`. The weekly `Data refresh` workflow runs the pipeline against live Wikipedia and opens a pull request with any changes, so a human reviews every data update before it ships.
