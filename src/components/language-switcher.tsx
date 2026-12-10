"use client";

import { usePathname } from "next/navigation";
import { LOCALE_COOKIE, LOCALE_NAMES, LOCALES, localePath, stripLocale, type Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/locale-context";

function remember(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Links to the same page in each language. A full page load (plain <a>) is used on purpose: the
 * document's lang and dir change, and so does the font stack.
 */
export function LanguageSwitcher({ variant = "compact" }: { variant?: "compact" | "full" }) {
  const { locale, t } = useLocale();
  const path = stripLocale(usePathname() || "/");

  if (variant === "full") {
    return (
      <div className="mt-3 border-t border-line pt-3">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted">{t.common.language}</p>
        <div className="grid grid-cols-3 gap-2">
          {LOCALES.map((l) => (
            <a
              key={l}
              href={localePath(l, path)}
              hrefLang={l}
              lang={l}
              onClick={() => remember(l)}
              aria-current={l === locale ? "true" : undefined}
              className={`rounded-lg border px-3 py-2.5 text-center text-sm ${
                l === locale ? "border-red-wac bg-red-wac/15 text-white" : "border-line text-soft"
              }`}
            >
              {LOCALE_NAMES[l].native}
            </a>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div role="group" aria-label={t.common.language} className="flex h-10 items-center rounded-xl border border-line bg-panel p-1">
      {LOCALES.map((l) => (
        <a
          key={l}
          href={localePath(l, path)}
          hrefLang={l}
          lang={l}
          title={LOCALE_NAMES[l].native}
          onClick={() => remember(l)}
          aria-current={l === locale ? "true" : undefined}
          className={`focus-ring grid h-8 min-w-8 place-items-center rounded-lg px-1.5 text-xs font-semibold transition-colors ${
            l === locale ? "bg-red-wac text-white" : "text-muted hover:text-white"
          } ${l === "ar" ? "font-arabic text-sm" : ""}`}
        >
          <span aria-hidden="true">{LOCALE_NAMES[l].short}</span>
          <span className="sr-only">{LOCALE_NAMES[l].native}</span>
        </a>
      ))}
    </div>
  );
}
