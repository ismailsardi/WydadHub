"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LOCALE, localePath, type Locale } from "./config";
import { getMessages } from "./index";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** Makes the current locale available to client components. Messages are looked up locally, not serialised. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const locale = useContext(LocaleContext);
  return { locale, t: getMessages(locale), href: (path: string) => localePath(locale, path) };
}
