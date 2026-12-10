"""Pydantic models that mirror the JSON files in /data. Every row is validated before it is written."""

from __future__ import annotations

import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

SEASON_RE = re.compile(r"^\d{4}–(\d{2}|\d{4})$")


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Player(Strict):
    slug: str = Field(pattern=r"^[a-z0-9-]+$")
    name: str = Field(min_length=2)
    position: Literal["GK", "DF", "MF", "FW"] | None = None
    nationality: str | None = Field(default=None, pattern=r"^[A-Z]{3}$")
    shirtNumber: int | None = Field(default=None, ge=1, le=99)
    status: Literal["CURRENT", "LEGEND"]
    note: str | None = None
    wydadYears: str | None = None
    highlights: list[str] | None = None
    why: str | None = None
    sourceTitle: str | None = None
    sourceUrl: str | None = None
    source: str


class Season(Strict):
    label: str
    startYear: int = Field(ge=1900, le=2100)
    leaguePosition: int | None = Field(default=None, ge=1, le=30)
    note: str | None = None

    @field_validator("label")
    @classmethod
    def label_format(cls, v: str) -> str:
        if not SEASON_RE.match(v):
            raise ValueError(f"season label must look like 1990–91, got {v!r}")
        return v


class PlayersFile(Strict):
    squadAsOf: str
    players: list[Player]


class SeasonsFile(Strict):
    source: str
    seasons: list[Season]
