"""Thin MediaWiki API client. Polite by default: identifying User-Agent, retries with backoff, one request at a time."""

from __future__ import annotations

import time

import requests

API = "https://en.wikipedia.org/w/api.php"
USER_AGENT = "WydadHub-ETL/0.1 (https://github.com/ismailsardi/WydadHub)"


class WikipediaError(RuntimeError):
    pass


def fetch_wikitext(title: str, *, session: requests.Session | None = None, retries: int = 3) -> str:
    """Returns the raw wikitext of a page, following redirects."""
    s = session or requests.Session()
    params = {
        "action": "parse",
        "page": title,
        "prop": "wikitext",
        "format": "json",
        "formatversion": "2",
        "redirects": "1",
    }
    last: Exception | None = None
    for attempt in range(retries):
        try:
            r = s.get(API, params=params, headers={"User-Agent": USER_AGENT}, timeout=30)
            r.raise_for_status()
            data = r.json()
            if "error" in data:
                raise WikipediaError(f"{title}: {data['error'].get('info', data['error'])}")
            return data["parse"]["wikitext"]
        except (requests.RequestException, ValueError) as e:
            last = e
            time.sleep(2**attempt)
    raise WikipediaError(f"could not fetch {title!r}: {last}")
