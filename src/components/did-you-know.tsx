"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/i18n/locale-context";
import type { Fact, Source } from "@/lib/types";
import { ShareIcon } from "./share-buttons";

/** Rotating "Did you know?" card. Starts on the first fact so server and client render the same markup. */
export function DidYouKnow({ facts, sources }: { facts: Fact[]; sources: Source[] }) {
  const { t, href } = useLocale();
  const [i, setI] = useState(0);
  const [fade, setFade] = useState(true);
  const source = new Map(sources.map((s) => [s.key, s]));

  const next = useCallback(() => {
    setFade(false);
    setTimeout(() => {
      // Jump to a random other fact, never the same one twice in a row.
      setI((x) => (x + 1 + Math.floor(Math.random() * Math.max(facts.length - 1, 1))) % facts.length);
      setFade(true);
    }, 180);
  }, [facts.length]);

  useEffect(() => {
    const t = setInterval(next, 9000);
    return () => clearInterval(t);
  }, [next]);

  const fact = facts[i];
  if (!fact) return null;
  const src = source.get(fact.source);

  return (
    <aside className="card relative overflow-hidden p-6 sm:p-8" aria-live="polite">
      <div className="absolute -end-10 -top-10 h-40 w-40 rounded-full bg-gold/10 blur-2xl" aria-hidden="true" />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t.didYouKnow.title}</p>
        <div className="flex items-center gap-2">
          <button onClick={next} className="focus-ring rounded-lg border border-line px-3 py-1.5 text-xs text-soft hover:border-white/25 hover:text-white">
            {t.didYouKnow.another} ↻
          </button>
          <Link
            href={href(`/facts/${fact.slug}`)}
            className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs text-soft hover:border-white/25 hover:text-white"
          >
            <ShareIcon className="h-3.5 w-3.5" /> {t.share.share}
          </Link>
          <Link href={href("/facts")} className="focus-ring rounded-lg px-2 py-1.5 text-xs text-muted hover:text-white">
            {t.didYouKnow.all(facts.length)}
          </Link>
        </div>
      </div>
      <p className={`relative mt-4 min-h-[4.5rem] font-display text-2xl leading-snug transition-opacity duration-200 sm:text-3xl ${fade ? "opacity-100" : "opacity-0"}`}>
        {fact.text}
      </p>
      {src && (
        <p className="relative mt-3 text-xs text-muted">
          {t.common.source}:{" "}
          <a href={src.url} className="underline decoration-line underline-offset-4 hover:text-soft">
            {src.title}
          </a>
        </p>
      )}
    </aside>
  );
}
