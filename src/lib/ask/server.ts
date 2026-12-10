import "server-only";
import { getRepository } from "../data";
import { ask, type AskResult } from "./answer";
import { buildCorpus, type AskDoc } from "./corpus";
import { generate } from "./gemini";

let corpus: Promise<AskDoc[]> | undefined;

export function getCorpus(): Promise<AskDoc[]> {
  corpus ??= (async () => {
    const repo = await getRepository();
    const [competitions, titles, seasons, players, coaches, records, facts, lineups] = await Promise.all([
      repo.competitions(),
      repo.titles(),
      repo.seasons(),
      repo.players(),
      repo.coaches(),
      repo.records(),
      repo.facts(),
      repo.lineups(),
    ]);
    return buildCorpus({ competitions, titles, seasons, players, coaches, records, facts, lineups });
  })();
  return corpus;
}

export function aiEnabled(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

// Small per-instance cache: popular questions ("how many leagues?") don't spend the free quota twice.
const cache = new Map<string, { at: number; result: AskResult }>();
const CACHE_MS = 6 * 60 * 60 * 1000;

export async function answerQuestion(question: string): Promise<AskResult> {
  const key = question.toLowerCase().replace(/\s+/g, " ").replace(/[?؟!.]+$/u, "").trim();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.result;

  const apiKey = process.env.GEMINI_API_KEY;
  const models = process.env.GEMINI_MODEL?.split(",").map((m) => m.trim()).filter(Boolean);
  const llm = apiKey ? (system: string, prompt: string) => generate({ apiKey, system, prompt, models }) : null;
  const result = await ask(question, await getCorpus(), llm);

  // Only cache real outcomes; an outage shouldn't stick for hours.
  if (result.mode !== "search") {
    if (cache.size > 300) cache.delete(cache.keys().next().value!);
    cache.set(key, { at: Date.now(), result });
  }
  return result;
}
