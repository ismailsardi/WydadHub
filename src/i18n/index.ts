import type { Locale } from "./config";
import { INTL_LOCALE } from "./config";
import { ar } from "./messages/ar";
import { en, type Messages } from "./messages/en";
import { fr } from "./messages/fr";

export * from "./config";
export type { Messages };

const MESSAGES: Record<Locale, Messages> = { en, fr, ar };

/** UI copy for a locale. Safe on the server and the client (the three dictionaries are small). */
export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}

export function formatDate(locale: Locale, iso: string, month: "long" | "short" = "long"): string {
  return new Date(iso).toLocaleDateString(INTL_LOCALE[locale], { day: "numeric", month, year: "numeric", timeZone: "UTC" });
}

export function countryName(locale: Locale, code?: string | null): string {
  if (!code) return "";
  return MESSAGES[locale].countries[code] ?? code;
}
