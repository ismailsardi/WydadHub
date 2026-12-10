import type { AskDoc } from "./corpus";
import { rankDocs, selectContext } from "./retrieve";

export interface Citation {
  n: number;
  title: string;
  href: string;
}

export type AskResult =
  | { mode: "answer"; answer: string; citations: Citation[]; suggestions: Citation[] }
  | { mode: "not-found"; suggestions: Citation[] }
  | { mode: "search"; reason: "no-key" | "unavailable"; suggestions: Citation[] };

export const NOT_IN_DATA = "NOT_IN_DATA";

export const SYSTEM_PROMPT = `You answer questions about Wydad AC (Wydad Casablanca) for WydadHub, a fan-made site.

Rules:
- Use ONLY the numbered passages you are given. They are the site's own data. Never use outside knowledge, even if you are sure.
- Every sentence with a fact must end with the passage number(s) it comes from, like [1] or [2][3].
- Copy numbers exactly as written in the passages. Do not add up, estimate or round.
- If the passages don't answer the question, reply with exactly ${NOT_IN_DATA} and nothing else. A partial answer is fine only if it is clearly correct.
- Reply in the language of the question (English, French or Arabic). Keep names and season labels as written.
- Keep it short: one to four sentences, plain text, no lists, no markdown.
- Never mention independence in any form, and never describe the club's history as before or after any political event.
- Don't mention "passages" or "documents"; just answer.`;

export function buildPrompt(question: string, docs: AskDoc[]): string {
  const passages = docs.map((d, i) => `[${i + 1}] ${d.title}\n${d.text}`).join("\n\n");
  return `Passages:\n\n${passages}\n\nQuestion: ${question}`;
}

export function suggestionsFor(docs: AskDoc[], question: string, limit = 5): Citation[] {
  const seen = new Set<string>();
  const out: Citation[] = [];
  for (const { doc } of rankDocs(docs, question)) {
    if (seen.has(doc.href)) continue;
    seen.add(doc.href);
    out.push({ n: out.length + 1, title: doc.title, href: doc.href });
    if (out.length >= limit) break;
  }
  return out;
}

/** Every number a passage (or the question) mentions. "2016–17" also allows 2016 and 2017. */
function allowedNumbers(texts: string[]): Set<string> {
  const allowed = new Set<string>();
  for (const t of texts) {
    for (const m of t.matchAll(/\d+/g)) allowed.add(String(Number(m[0])));
    for (const m of t.matchAll(/(\d{2})(\d{2})\s*[–-]\s*(\d{2})\b/g)) allowed.add(String(Number(m[1] + m[3]) + (m[3] < m[2] ? 100 : 0)));
  }
  return allowed;
}

/**
 * Checks the model's reply and turns its [n] markers into links.
 * The reply is rejected (treated as "not in our data") when it cites nothing,
 * or when it contains a number that appears in none of the passages. That
 * stops the model from slipping in a stat from memory.
 */
export function parseAnswer(raw: string, question: string, context: AskDoc[]): { answer: string; citations: Citation[] } | null {
  const text = raw.trim();
  if (!text || text.includes(NOT_IN_DATA)) return null;
  // Project rule: the site never mentions independence, so a reply that does is dropped.
  if (/independen|ind[ée]pendance|استقلال/iu.test(text)) return null;

  const order: number[] = [];
  const answer = text
    .replace(/\[(\d+(?:\s*,\s*\d+)*)\]/g, (_, nums: string) => {
      const refs = nums
        .split(",")
        .map((n) => Number(n.trim()))
        .filter((n) => n >= 1 && n <= context.length);
      return refs
        .map((n) => {
          if (!order.includes(n)) order.push(n);
          return `[${order.indexOf(n) + 1}]`;
        })
        .join("");
    })
    .replace(/\s+([.,;!?،])/g, "$1")
    .trim();
  if (order.length === 0) return null;

  const allowed = allowedNumbers([question, ...context.map((d) => `${d.title} ${d.text}`)]);
  const prose = answer.replace(/\[\d+\]/g, "");
  for (const m of prose.matchAll(/\d+/g)) if (!allowed.has(String(Number(m[0])))) return null;

  const citations = order.map((n, i) => ({ n: i + 1, title: context[n - 1].title, href: context[n - 1].href }));
  return { answer, citations };
}

export async function ask(
  question: string,
  docs: AskDoc[],
  llm: ((system: string, prompt: string) => Promise<string>) | null,
): Promise<AskResult> {
  const suggestions = suggestionsFor(docs, question);
  if (!llm) return { mode: "search", reason: "no-key", suggestions };
  const context = selectContext(docs, question);
  let raw: string;
  try {
    raw = await llm(SYSTEM_PROMPT, buildPrompt(question, context));
  } catch {
    return { mode: "search", reason: "unavailable", suggestions };
  }
  const parsed = parseAnswer(raw, question, context);
  if (!parsed) return { mode: "not-found", suggestions };
  return { mode: "answer", ...parsed, suggestions: suggestions.filter((s) => !parsed.citations.some((c) => c.href === s.href)).slice(0, 3) };
}
