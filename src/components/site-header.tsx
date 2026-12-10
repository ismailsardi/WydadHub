"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SearchIcon } from "./command-palette";
import { LogoMark } from "./logo";

const NAV = [
  { href: "/trophies", label: "Trophies" },
  { href: "/seasons", label: "Seasons" },
  { href: "/players", label: "Squad" },
  { href: "/coaches", label: "Coaches" },
  { href: "/continental", label: "Africa" },
  { href: "/rivalries", label: "Rivalries" },
  { href: "/records", label: "Records" },
  { href: "/facts", label: "Did you know?" },
  { href: "/ask", label: "Ask" },
];

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="h-9 w-9 rounded-[10px] ring-1 ring-white/15" />
      <span className="font-display text-xl font-semibold uppercase tracking-wide">
        Wydad<span className="text-red-wac">Hub</span>
      </span>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const openSearch = () => window.dispatchEvent(new Event("wydadhub:search"));

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="focus-ring rounded-lg" aria-label="WydadHub home" onClick={() => setMenu(false)}>
          <Wordmark />
        </Link>
        <nav className="ml-2 hidden items-center gap-0.5 lg:flex xl:ml-6 xl:gap-1" aria-label="Main">
          {NAV.map((n) => {
            const active = pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`focus-ring whitespace-nowrap rounded-lg px-2.5 py-2 text-sm transition-colors xl:px-3 ${active ? "bg-white/[0.07] text-white" : "text-soft hover:text-white"}`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={openSearch}
          className="focus-ring ml-auto flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-line bg-panel px-3 text-sm text-muted transition-colors hover:border-white/20 hover:text-soft md:w-64 lg:w-auto xl:w-60"
          aria-label="Search"
        >
          <SearchIcon className="h-4 w-4 shrink-0" />
          <span className="hidden md:inline lg:hidden xl:inline">Search WydadHub…</span>
          <kbd className="ml-auto hidden rounded border border-line px-1.5 text-[11px] md:inline lg:hidden xl:inline">Ctrl K</kbd>
        </button>
        <button
          className="focus-ring grid h-10 w-10 place-items-center rounded-xl border border-line lg:hidden"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {menu ? <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" /> : <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />}
          </svg>
        </button>
      </div>
      {menu && (
        <nav className="border-t border-line px-4 pb-4 pt-2 lg:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setMenu(false)}
              className={`block rounded-lg px-3 py-3 text-base ${pathname.startsWith(n.href) ? "bg-white/[0.07] text-white" : "text-soft"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
