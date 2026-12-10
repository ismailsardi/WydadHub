/**
 * Minimal client for Google's Gemini API (free tier, key from aistudio.google.com).
 * Plain fetch, no SDK, so the bundle stays small and the provider is easy to swap.
 */
export class LlmError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

// "-latest" aliases track Google's current free Flash models, so the site keeps
// working when a model version is retired. GEMINI_MODEL pins one if needed.
const DEFAULT_MODELS = ["gemini-flash-lite-latest", "gemini-flash-latest"];

export async function generate(opts: { apiKey: string; system: string; prompt: string; models?: string[]; timeoutMs?: number }): Promise<string> {
  const models = opts.models?.length ? opts.models : DEFAULT_MODELS;
  let lastError: LlmError | undefined;
  for (const model of models) {
    try {
      return await callModel(model, opts);
    } catch (e) {
      lastError = e instanceof LlmError ? e : new LlmError(String(e), 500);
      // Unknown model or that model's quota is spent: try the next one. Anything else (bad key, bad request) won't get better.
      if (![404, 429, 503].includes(lastError.status)) throw lastError;
    }
  }
  throw lastError ?? new LlmError("No model configured", 500);
}

async function callModel(model: string, opts: { apiKey: string; system: string; prompt: string; timeoutMs?: number }): Promise<string> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": opts.apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 1024 },
    }),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 15000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new LlmError(`Gemini ${model} returned ${res.status}: ${body.slice(0, 200)}`, res.status);
  }
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!text) throw new LlmError(`Gemini ${model} returned an empty answer`, 502);
  return text;
}
