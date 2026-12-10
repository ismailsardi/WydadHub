"use client";

import Link from "next/link";
import { useLocale } from "@/i18n/locale-context";
import { LanguageSwitcher } from "./language-switcher";
import { Wordmark } from "./site-header";

export function SiteFooter() {
  const { t, href } = useLocale();
  const links = [
    ["/trophies", t.nav.trophies],
    ["/players", t.nav.squad],
    ["/seasons", t.nav.seasons],
    ["/coaches", t.nav.coaches],
    ["/records", t.nav.records],
    ["/facts", t.nav.facts],
    ["/about", t.nav.about],
  ] as const;
  return (
    <footer className="mt-24 border-t border-line">
      <div className="stripes h-1.5 opacity-80" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1fr_auto] sm:px-6">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-md text-sm text-muted">
            {t.footer.blurbBefore}
            <Link href={href("/about")} className="underline decoration-line underline-offset-4 hover:text-soft">
              {t.footer.blurbLink}
            </Link>
            {t.footer.blurbAfter}
          </p>
          <div className="mt-5 inline-block">
            <LanguageSwitcher />
          </div>
        </div>
        <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm text-soft" aria-label={t.nav.footer}>
          {links.map(([path, label]) => (
            <Link key={path} href={href(path)} className="hover:text-white">
              {label}
            </Link>
          ))}
          <a href="https://github.com/ismailsardi/WydadHub" className="hover:text-white">
            {t.nav.github}
          </a>
        </nav>
      </div>
    </footer>
  );
}
