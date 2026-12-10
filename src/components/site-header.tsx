"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { stripLocale } from "@/i18n/config";
import { useLocale } from "@/i18n/locale-context";
import { SearchIcon } from "./command-palette";
import { LanguageSwitcher } from "./language-switcher";
import { LogoMark } from "./logo";

const NAV = [
  { href: "/trophies", key: "trophies" },
  { href: "/seasons", key: "seasons" },
  { href: "/players", key: "squad" },
  { href: "/coaches", key: "coaches" },
  { href: "/continental", key: "continental" },
  { href: "/rivalries", key: "rivalries" },
  { href: "/records", key: "records" },
  { href: "/facts", key: "facts" },
] as const;

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5" dir="ltr">
      <LogoMark className="h-9 w-9 rounded-[10px] ring-1 ring-white/15" />
      <span className="font-wordmark text-xl font-semibold uppercase tracking-wide">
        Wydad<span className="text-red-wac">Hub</span>
      </span>
    </span>
  );
}

export function SiteHeader() {
  const { t, href } = useLocale();
  // The inline nav needs room for the longest language (French) next to search and the switcher.
  const wide = { show: "xl:flex", hide: "xl:hidden" };
  const pathname = stripLocale(usePathname() || "/");
  const [menu, setMenu] = useState(false);
  const openSearch = () => window.dispatchEvent(new Event("wydadhub:search"));

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href={href("/")} className="focus-ring shrink-0 rounded-lg" aria-label={t.common.homeAria} onClick={() => setMenu(false)}>
          <Wordmark />
        </Link>
        <nav className={`ms-4 hidden items-center gap-0.5 ${wide.show}`} aria-label={t.nav.main}>
          {NAV.map((n) => {
            const active = pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={href(n.href)}
                aria-current={active ? "page" : undefined}
                className={`focus-ring whitespace-nowrap rounded-lg px-2.5 py-2 text-sm transition-colors ${active ? "bg-white/[0.07] text-white" : "text-soft hover:text-white"}`}
              >
                {t.nav[n.key]}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={openSearch}
          className="focus-ring ms-auto flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-line bg-panel px-3 text-sm text-muted transition-colors hover:border-white/20 hover:text-soft md:w-56 xl:w-auto"
          aria-label={t.common.search}
        >
          <SearchIcon className="h-4 w-4 shrink-0" />
          <span className="hidden md:inline xl:hidden">{t.common.searchShort}</span>
          <kbd className="ms-auto hidden rounded border border-line px-1.5 text-[11px] md:inline xl:hidden" dir="ltr">
            Ctrl K
          </kbd>
        </button>
        <div className="hidden sm:block">
          <LanguageSwitcher />
        </div>
        <button
          className={`focus-ring grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line ${wide.hide}`}
          aria-label={menu ? t.common.closeMenu : t.common.openMenu}
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {menu ? <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" /> : <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />}
          </svg>
        </button>
      </div>
      {menu && (
        <nav className={`border-t border-line px-4 pb-4 pt-2 ${wide.hide}`} aria-label={t.nav.mobile}>
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={href(n.href)}
              onClick={() => setMenu(false)}
              className={`block rounded-lg px-3 py-3 text-base ${pathname.startsWith(n.href) ? "bg-white/[0.07] text-white" : "text-soft"}`}
            >
              {t.nav[n.key]}
            </Link>
          ))}
          <div className="sm:hidden">
            <LanguageSwitcher variant="full" />
          </div>
        </nav>
      )}
    </header>
  );
}
