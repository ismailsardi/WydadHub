"""
Build the font copies used by the Open Graph share cards (src/assets/og-fonts).

The card renderer (satori, via next/og) reads WOFF/TTF only and its built-in Arabic shaper can't handle
Cairo's lookup tables, so src/lib/og/arabic.ts shapes Arabic itself. These copies are prepared for that:
  - Cairo: layout tables removed (shaping is done in code), isolated-form presentation code points
    mapped to the base letters' glyphs, so shaped text never contains U+06xx code points.
  - Oswald: copied as is.

Run from the repo root after `npm install`:  pip install fonttools && python scripts/prepare-og-fonts.py
"""
from pathlib import Path
import shutil
from fontTools.ttLib import TTFont

SRC = Path("node_modules/@fontsource")
OUT = Path("src/assets/og-fonts")
OUT.mkdir(parents=True, exist_ok=True)

# Joining type of U+0621..U+064A (D: dual, R: right only, U: none, None: not a letter).
JOINING = ["U", "R", "R", "R", "R", "D", "R", "D", "R", "D", "D", "D", "D", "D", "R", "R", "R", "R", "D", "D", "D", "D", "D", "D", "D", "D",
           None, None, None, None, None, None, "D", "D", "D", "D", "D", "D", "D", "R", "R", "D"]
SLOTS = {"U": 1, "R": 2, "D": 4}


def unicode_cmaps(font):
    return [t for t in font["cmap"].tables if t.isUnicode()]


def prepare_cairo(name: str, arabic: bool):
    font = TTFont(SRC / "cairo/files" / name)
    for tag in ("GSUB", "GPOS") if arabic else ("GSUB",):
        if tag in font:
            del font[tag]
    if arabic:
        for cmap in unicode_cmaps(font):
            iso = 0xFE80
            for i, join in enumerate(JOINING):
                if join is None:
                    continue
                base = 0x0621 + i
                if iso not in cmap.cmap and base in cmap.cmap:
                    cmap.cmap[iso] = cmap.cmap[base]
                iso += SLOTS[join]
    font.flavor = "woff"
    font.save(OUT / name)


for weight in ("400", "700"):
    prepare_cairo(f"cairo-arabic-{weight}-normal.woff", arabic=True)
    prepare_cairo(f"cairo-latin-{weight}-normal.woff", arabic=False)
shutil.copy(SRC / "oswald/files/oswald-latin-700-normal.woff", OUT)
print("OG fonts written to", OUT)
