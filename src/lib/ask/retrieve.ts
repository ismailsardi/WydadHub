import type { AskDoc } from "./corpus";

const STOP = new Set(
  "a an and are as at be by did do does for from had has have how i in is it many much of on or the to was were what when where which who whom why will with wydad wac club ever times time combien de du des la le les un une est qui quand quel quelle elle il ont fois كم مرة من ما هل متى في الوداد".split(" "),
);

/**
 * Words people use that don't appear in the data, mapped to words that do.
 * Covers common French and Arabic terms too, since the data is written in English.
 */
const SYNONYMS: [RegExp, string][] = [
  [/\b(league|championship|championnat|botola|title race)\b|البطولة|الدوري/iu, " botola league "],
  [/\b(coupes? du tr[oô]ne|throne|king'?s cup)\b|كأس العرش/iu, " throne cup "],
  [/\b(champions league|ligues? des champions|cl)\b|دوري الأبطال|عصبة الأبطال/iu, " caf champions league african "],
  [/\b(manager|managers|coach|coaches|entra[iî]neurs?|trainer)\b|مدرب|المدرب/iu, " coach head "],
  [/\b(trophies|trophy|honours|honors|titres?|troph[ée]es?|palmar[eè]s|cups)\b|ألقاب|الألقاب|بطولات/iu, " titles trophy "],
  [/\b(player|players|joueurs?|squad|roster|effectif)\b|لاعب|اللاعبين/iu, " player squad "],
  [/\b(goalkeeper|keeper|gardien)\b|حارس/iu, " goalkeeper "],
  [/\b(striker|attaquant)\b|مهاجم/iu, " forward "],
  [/\b(record|records)\b|رقم قياسي/iu, " record "],
  [/\b(founded|fond[ée]e?|creation|cr[ée]ation)\b|تأسس|تأسيس/iu, " founded "],
  [/\b(stadium|stade)\b|ملعب/iu, " stadium "],
  [/\b(second|runners?-up|deuxi[eè]me)\b/iu, " 2nd "],
  [/\b(third|troisi[eè]me)\b/iu, " 3rd "],
];

export function normalize(text: string): string {
  return text.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function tokenize(text: string): string[] {
  return normalize(text)
    // "2016–17" and "2016-17" become one token so a season can be matched exactly.
    .replace(/(\d{4})\s*[–-]\s*(\d{2})/g, "$1_$2")
    .split(/[^\p{L}\p{N}_]+/u)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

export function expandQuery(q: string): string {
  let out = q;
  const plain = normalize(q);
  for (const [re, add] of SYNONYMS) if (re.test(plain) || re.test(q)) out += add;
  // A single year like "2017" should also find the season that starts or ends in it.
  for (const m of q.matchAll(/\b(19|20)(\d{2})\b/g)) {
    const y = Number(m[0]);
    out += ` ${y - 1}_${String(y % 100).padStart(2, "0")} ${y}_${String((y + 1) % 100).padStart(2, "0")}`;
  }
  return out;
}

/** Plain BM25 over the passages. The corpus is a few hundred short passages, so this runs in well under a millisecond. */
export function rankDocs(docs: AskDoc[], question: string, k1 = 1.2, b = 0.75): { doc: AskDoc; score: number }[] {
  const terms = [...new Set(tokenize(expandQuery(question)))];
  if (terms.length === 0) return [];
  const toks = docs.map((d) => tokenize(`${d.title} ${d.title} ${d.text}`));
  const avg = toks.reduce((s, t) => s + t.length, 0) / Math.max(toks.length, 1);
  const df = new Map<string, number>();
  for (const t of toks) for (const term of new Set(t)) df.set(term, (df.get(term) ?? 0) + 1);

  return docs
    .map((doc, i) => {
      const tf = new Map<string, number>();
      for (const t of toks[i]) tf.set(t, (tf.get(t) ?? 0) + 1);
      let score = 0;
      for (const term of terms) {
        const f = tf.get(term);
        if (!f) continue;
        const n = df.get(term) ?? 0;
        const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
        score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * toks[i].length) / avg)));
      }
      return { doc, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Picks the passages sent to the model: the pinned summaries first, then the
 * best matches until the character budget is used. Duplicates are skipped.
 */
export function selectContext(docs: AskDoc[], question: string, budget = 9000, maxDocs = 14): AskDoc[] {
  const pinned = docs.filter((d) => d.pinned);
  let used = pinned.reduce((s, d) => s + d.text.length, 0);
  const ranked: AskDoc[] = [];
  for (const { doc } of rankDocs(docs, question)) {
    if (ranked.length + pinned.length >= maxDocs) break;
    if (doc.pinned || used + doc.text.length > budget) continue;
    ranked.push(doc);
    used += doc.text.length;
  }
  // Best matches first, so the strongest passage is [1]; the summaries follow.
  return [...ranked, ...pinned];
}
