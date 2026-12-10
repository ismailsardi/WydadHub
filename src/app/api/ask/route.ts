import { answerQuestion } from "@/lib/ask/server";

export const dynamic = "force-dynamic";

const MAX_LEN = 300;
const WINDOW_MS = 60_000;
const PER_WINDOW = 8;
const hits = new Map<string, number[]>();

/** Best-effort limit per visitor, so one person can't burn the whole free daily quota. */
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > PER_WINDOW;
}

export async function POST(req: Request) {
  let question = "";
  try {
    const body = (await req.json()) as { question?: unknown };
    question = typeof body.question === "string" ? body.question.trim() : "";
  } catch {
    return Response.json({ error: "Send JSON like {\"question\": \"...\"}." }, { status: 400 });
  }
  if (question.length < 3) return Response.json({ error: "Ask a question first." }, { status: 400 });
  if (question.length > MAX_LEN) return Response.json({ error: `Keep it under ${MAX_LEN} characters.` }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "Too many questions in a row. Try again in a minute." }, { status: 429 });

  const result = await answerQuestion(question);
  return Response.json(result, { headers: { "cache-control": "no-store" } });
}
