/**
 * Minimal Arabic shaping for Open Graph images.
 *
 * The OG renderer (satori) can't lay out Arabic properly: it measures words before joining their letters
 * (uneven gaps), doesn't order right-to-left lines, and its shaper crashes on Cairo's lookup tables. So we
 * do the work ourselves: letters become their Unicode presentation forms (isolated, initial, medial,
 * final), each word is reversed into visual order, and lines are laid out word by word in a row-reverse
 * flexbox. The font copies in src/assets/og-fonts are prepared for this (see scripts/prepare-og-fonts.py).
 * Only used for images; the HTML site relies on the browser's own shaping.
 */

// Letters U+0621..U+064A in order, with how they join. "D" joins on both sides, "R" only to the
// previous letter, "U" not at all. null marks code points that aren't letters (U+063B..U+0640).
const JOINING: (string | null)[] = [
  "U", "R", "R", "R", "R", "D", "R", "D", "R", "D", "D", "D", "D", "D", "R", "R", "R", "R", "D", "D", "D", "D", "D", "D", "D", "D",
  null, null, null, null, null, null,
  "D", "D", "D", "D", "D", "D", "D", "R", "R", "D",
];
const TATWEEL = 0x0640;

function info(cp: number): { join: string; base: number } | null {
  if (cp === TATWEEL) return { join: "D", base: -1 };
  if (cp < 0x0621 || cp > 0x064a) return null;
  const join = JOINING[cp - 0x0621];
  if (!join) return null;
  // Presentation forms start at U+FE80 and follow the same letter order, 2 slots per R/U letter, 4 per D letter.
  let base = 0xfe80;
  for (let c = 0x0621; c < cp; c++) {
    const j = JOINING[c - 0x0621];
    if (j === "D") base += 4;
    else if (j === "R") base += 2;
    else if (j === "U") base += 1;
  }
  return { join, base };
}

const isDiacritic = (cp: number) => cp >= 0x064b && cp <= 0x065f;
const LAM = 0x0644;
const LAM_ALEF: Record<number, number> = { 0x0622: 0xfef5, 0x0623: 0xfef7, 0x0625: 0xfef9, 0x0627: 0xfefb };

/** Replace Arabic letters with contextual presentation forms. Non-Arabic text passes through unchanged. */
export function shapeArabic(text: string): string {
  const cps = [...text].map((c) => c.codePointAt(0) as number).filter((cp) => !isDiacritic(cp));
  const out: number[] = [];
  const joinsNext = (i: number) => {
    const n = cps[i + 1] != null ? info(cps[i + 1]) : null;
    return !!n && n.join !== "U";
  };
  const joinsPrev = (i: number) => {
    const p = cps[i - 1] != null ? info(cps[i - 1]) : null;
    return !!p && p.join === "D";
  };
  for (let i = 0; i < cps.length; i++) {
    const cp = cps[i];
    const me = info(cp);
    if (!me || me.base === -1) {
      out.push(cp);
      continue;
    }
    // Lam followed by alef becomes a single ligature.
    if (cp === LAM && LAM_ALEF[cps[i + 1]]) {
      out.push(LAM_ALEF[cps[i + 1]] + (joinsPrev(i) ? 1 : 0));
      i++;
      continue;
    }
    const prev = joinsPrev(i);
    const next = me.join === "D" && joinsNext(i);
    if (me.join === "U") out.push(me.base); // hamza never joins
    else if (prev && next) out.push(me.base + 3);
    else if (next) out.push(me.base + 2);
    else if (prev) out.push(me.base + 1);
    else out.push(me.base); // isolated form: our font copies map it to the base letter's glyph
  }
  return String.fromCodePoint(...out);
}

const hasArabic = (s: string) => /[\u0600-\u06FF]/u.test(s);

// Paired marks are mirrored in right-to-left text, as browsers do.
const MIRROR: Record<string, string> = { "«": "»", "»": "«", "(": ")", ")": "(", "[": "]", "]": "[", "‹": "›", "›": "‹" };

/** Shape one word and put its letters in visual (left-to-right) order, since the renderer won't reorder them. */
function visualWord(word: string): string {
  if (!hasArabic(word)) return word;
  // Quotes or brackets around the word keep their glyph and swap sides: an opening « ends up on the right.
  const [, lead, core, trail] = word.match(/^([^\u0600-\u06FF]*)(.*?)([^\u0600-\u06FF]*)$/u) ?? ["", "", word, ""];
  // Tatweel (as in "بـ") only stretches the join; the letter before it already took its joining form.
  const letters = [...shapeArabic(core).replace(/\u0640/gu, "")].reverse().join("");
  const mirror = (part: string) => [...part].reverse().map((c) => MIRROR[c] ?? c).join("");
  return mirror(trail) + letters + mirror(lead);
}

export interface RtlToken {
  /** The word, shaped and in visual order. */
  word: string;
  /**
   * Trailing punctuation, drawn to the word's left. Arabic marks are given as their Latin look-alikes
   * plus a flip, because the renderer's own Arabic handling crashes on the Arabic code points.
   */
  punct?: { text: string; flip?: "mirror" | "turn" }[];
}

const PUNCT: Record<string, { text: string; flip?: "mirror" | "turn" }> = {
  "؟": { text: "?", flip: "mirror" },
  "?": { text: "?", flip: "mirror" },
  "،": { text: ",", flip: "turn" },
  ",": { text: ",", flip: "turn" },
  "؛": { text: ";", flip: "turn" },
};

/** Words for a row-reverse, wrapping layout, already in visual order. */
export function rtlTokens(text: string): RtlToken[] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const m = raw.match(/^(.*?)([.,،؛:!?؟]+)$/u);
      if (!m || !m[1]) return { word: visualWord(raw) };
      return { word: visualWord(m[1]), punct: [...m[2]].reverse().map((c) => PUNCT[c] ?? { text: c }) };
    });
}
