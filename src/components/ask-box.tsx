"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { AskResult, Citation } from "@/lib/ask/answer";

interface Turn {
  id: number;
  question: string;
  result?: AskResult;
  error?: string;
}

const RTL = /[؀-ۿ]/;

export function AskBox({ aiEnabled, examples }: { aiEnabled: boolean; examples: string[] }) {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(1);

  const submit = async (q: string) => {
    const text = q.trim();
    if (text.length < 3 || busy) return;
    const id = nextId.current++;
    setTurns((t) => [{ id, question: text }, ...t].slice(0, 6));
    setQuestion("");
    setBusy(true);
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: text }) });
      const data = (await res.json()) as AskResult & { error?: string };
      setTurns((t) => t.map((x) => (x.id === id ? (res.ok ? { ...x, result: data } : { ...x, error: data.error ?? "Something went wrong." }) : x)));
    } catch {
      setTurns((t) => t.map((x) => (x.id === id ? { ...x, error: "Couldn't reach the server. Check your connection and try again." } : x)));
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  // /ask?q=... (from the search palette) asks straight away.
  const asked = useRef(false);
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) void submit(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit(question);
        }}
        className="card relative overflow-hidden p-2 focus-within:border-red-wac/60"
      >
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-red-wac via-red-glow to-gold" aria-hidden="true" />
        <label htmlFor="ask-input" className="sr-only">
          Your question
        </label>
        <textarea
          id="ask-input"
          ref={inputRef}
          autoFocus
          rows={2}
          maxLength={300}
          value={question}
          dir="auto"
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void submit(question);
            }
          }}
          placeholder="How many Throne Cups has Wydad won?"
          className="block w-full resize-none bg-transparent px-3 py-3 text-lg text-white placeholder:text-muted focus:outline-none"
        />
        <div className="flex items-center justify-between gap-3 px-3 pb-1">
          <span className="text-xs text-muted">{aiEnabled ? "Answers use only WydadHub data" : "AI answers are off, showing matching pages instead"}</span>
          <button
            type="submit"
            disabled={busy || question.trim().length < 3}
            className="focus-ring rounded-xl bg-red-wac px-4 py-2 text-sm font-semibold text-white transition-opacity disabled:opacity-40"
          >
            {busy ? "Thinking…" : "Ask"}
          </button>
        </div>
      </form>

      {turns.length === 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Try one of these</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {examples.map((ex) => (
              <li key={ex}>
                <button
                  onClick={() => void submit(ex)}
                  dir="auto"
                  className="focus-ring rounded-full border border-line bg-white/[0.03] px-3 py-1.5 text-sm text-soft transition-colors hover:border-white/20 hover:text-white"
                >
                  {ex}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ol className="mt-8 space-y-5" aria-live="polite">
        {turns.map((t) => (
          <li key={t.id} className="card p-5">
            <p dir="auto" className="text-sm font-medium text-muted">
              {t.question}
            </p>
            <div className="mt-3">{t.error ? <p className="text-sm text-red-glow">{t.error}</p> : t.result ? <TurnResult result={t.result} /> : <Thinking />}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Thinking() {
  return (
    <div className="space-y-2" aria-label="Looking through WydadHub data">
      <div className="h-4 w-11/12 animate-pulse rounded bg-white/[0.06]" />
      <div className="h-4 w-8/12 animate-pulse rounded bg-white/[0.06]" />
    </div>
  );
}

function TurnResult({ result }: { result: AskResult }) {
  if (result.mode === "answer") {
    const byN = new Map(result.citations.map((c) => [c.n, c]));
    const parts = result.answer.split(/(\[\d+\])/g);
    return (
      <>
        <p dir={RTL.test(result.answer) ? "rtl" : "auto"} className="text-lg leading-relaxed text-white">
          {parts.map((part, i) => {
            const m = /^\[(\d+)\]$/.exec(part);
            const c = m ? byN.get(Number(m[1])) : undefined;
            if (!m) return <span key={i}>{part}</span>;
            if (!c) return null;
            return (
              <Link
                key={i}
                href={c.href}
                title={c.title}
                className="focus-ring mx-0.5 inline-grid h-5 min-w-5 place-items-center rounded-md bg-gold/15 px-1 align-super text-[11px] font-semibold text-gold hover:bg-gold/25"
              >
                {c.n}
              </Link>
            );
          })}
        </p>
        <Sources label="Sources on WydadHub" items={result.citations} numbered />
        {result.suggestions.length > 0 && <Sources label="Related" items={result.suggestions} />}
      </>
    );
  }
  if (result.mode === "not-found") {
    return (
      <>
        <p className="text-base text-white">That isn&apos;t in our data yet, so we won&apos;t guess.</p>
        {result.suggestions.length > 0 && <Sources label="These pages might still help" items={result.suggestions} />}
      </>
    );
  }
  return (
    <>
      <p className="text-base text-soft">
        {result.reason === "no-key" ? "AI answers aren't switched on for this site yet." : "The AI service is busy right now."}{" "}
        {result.suggestions.length ? "Here are the pages that match your question best:" : "No page matched your question. Try other words."}
      </p>
      {result.suggestions.length > 0 && <Sources label="Matching pages" items={result.suggestions} />}
    </>
  );
}

function Sources({ label, items, numbered = false }: { label: string; items: Citation[]; numbered?: boolean }) {
  return (
    <div className="mt-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{label}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {items.map((c) => (
          <li key={`${c.n}-${c.href}`}>
            <Link
              href={c.href}
              className="focus-ring flex items-center gap-2 rounded-lg border border-line bg-white/[0.03] px-2.5 py-1.5 text-sm text-soft transition-colors hover:border-white/20 hover:text-white"
            >
              {numbered && <span className="text-xs font-semibold text-gold">{c.n}</span>}
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
