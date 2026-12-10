"use client";

import Fuse from "fuse.js";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SearchItem } from "@/lib/search";

const KIND_STYLE: Record<SearchItem["kind"], string> = {
  Player: "bg-red-wac/15 text-red-glow",
  Legend: "bg-gold/15 text-gold",
  Season: "bg-white/10 text-soft",
  Trophy: "bg-gold/15 text-gold",
  Coach: "bg-white/10 text-soft",
  Fact: "bg-gold/10 text-gold",
  Africa: "bg-red-wac/10 text-red-glow",
  Page: "bg-white/5 text-muted",
  Ask: "bg-red-wac text-white",
};

// Looks like a question rather than a name: several words, a "?", or a question word (EN/FR/AR).
const QUESTION = /\?|؟|^(how|who|what|when|which|where|why|did|does|is|combien|qui|quand|quel|quelle|est-ce|كم|من|متى|ما|هل)\b|\S+\s+\S+\s+\S+/iu;

export function CommandPalette({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const fuse = useMemo(
    () =>
      new Fuse(items, {
        keys: [
          { name: "title", weight: 3 },
          { name: "subtitle", weight: 1 },
          { name: "keywords", weight: 1 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [items],
  );

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return items.filter((i) => i.kind === "Page");
    const found = fuse.search(q, { limit: 12 }).map((r) => r.item);
    if (q.length < 3) return found;
    const ask: SearchItem = { kind: "Ask", title: `Ask: “${q}”`, subtitle: "Get an answer from WydadHub data", href: `/ask?q=${encodeURIComponent(q)}` };
    return QUESTION.test(q) || found.length === 0 ? [ask, ...found] : [...found, ask];
  }, [fuse, items, query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !open && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    // Server-rendered buttons opt in with a data attribute, so they don't need to be client components.
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-open-search]")) setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wydadhub:search", onOpen);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wydadhub:search", onOpen);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (item: SearchItem) => {
    close();
    // A full navigation for Ask, so /ask reads the new ?q= even when it's already open.
    if (item.kind === "Ask") window.location.assign(item.href);
    else router.push(item.href);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search WydadHub">
      <button aria-label="Close search" className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={close} />
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl shadow-red-wac/10">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <SearchIcon />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              }
              if (e.key === "Enter" && results[active]) go(results[active]);
            }}
            placeholder="Search, or ask a question…"
            className="h-14 w-full bg-transparent text-base text-white placeholder:text-muted focus:outline-none"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-result-${active}` : undefined}
          />
          <kbd className="hidden rounded border border-line px-1.5 py-0.5 text-[11px] text-muted sm:block">Esc</kbd>
        </div>
        <ul ref={listRef} id="search-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">No match for “{query}”.</li>}
          {results.map((item, i) => (
            <li key={`${item.kind}-${item.href}-${item.title}`} id={`search-result-${i}`} role="option" aria-selected={i === active} data-index={i}>
              <button
                onClick={() => go(item)}
                onMouseMove={() => setActive(i)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${i === active ? "bg-white/[0.06]" : ""}`}
              >
                <span className={`w-16 shrink-0 rounded-md px-1.5 py-0.5 text-center text-[11px] font-medium ${KIND_STYLE[item.kind]}`}>{item.kind}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-white">{item.title}</span>
                  {item.subtitle && <span className="block truncate text-xs text-muted">{item.subtitle}</span>}
                </span>
                {i === active && <span className="text-xs text-muted">↵</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SearchIcon({ className = "h-5 w-5 text-muted" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
}
