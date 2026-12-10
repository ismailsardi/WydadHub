import { isolateRanges } from "./bidi";
import { INTL_LOCALE, type Locale } from "./config";
import { getMessages } from "./index";

/** Formats a date only as precisely as the source gives it: "1998", "Mar 1998" or "4 Mar 1998". */
export function partialDate(locale: Locale, value: string): string {
  const [y, m, d] = value.split("-").map(Number);
  if (!m) return String(y);
  const date = new Date(Date.UTC(y, m - 1, d || 1));
  const opts: Intl.DateTimeFormatOptions = d ? { day: "numeric", month: "short", year: "numeric" } : { month: "short", year: "numeric" };
  return date.toLocaleDateString(INTL_LOCALE[locale], { ...opts, timeZone: "UTC" });
}

/** A match date, or its season label when the date isn't recorded. */
export function matchDate(locale: Locale, m: { date?: string | null; season: string }): string {
  if (m.date) return partialDate(locale, m.date);
  return locale === "ar" ? isolateRanges(m.season) : m.season;
}

// In Arabic, each side's goals sit next to that side's name. A right-to-left mark on each side of
// the dash keeps the two numbers in reading order instead of one left-to-right "2–1" run.
const RLM = "‏";
export const scoreDash = (locale: Locale) => (locale === "ar" ? `${RLM}–${RLM}` : "–");

/** "Wydad 2–1 Raja" with the home side first, as the source tables show it. */
export function scoreline(locale: Locale, m: { wydadHome: boolean; wydad: number; opponent: number }, opponentShort: string): string {
  const wydad = getMessages(locale).rivalry.wydad;
  const dash = scoreDash(locale);
  return m.wydadHome ? `${wydad} ${m.wydad}${dash}${m.opponent} ${opponentShort}` : `${opponentShort} ${m.opponent}${dash}${m.wydad} ${wydad}`;
}

const AR_CLUBS: Record<string, string> = { Wydad: "الوداد", Raja: "الرجاء", FAR: "الجيش" };

/** Club names inside short source strings ("Raja (3), Wydad (2)", "Wydad 4–1 FAR"), in the reader's script. */
export function clubText(locale: Locale, text: string): string {
  if (locale !== "ar") return text;
  return text.replace(/\b(Wydad|Raja|FAR)\b/g, (m) => AR_CLUBS[m]).replace(/(\d+)–(\d+)/g, `$1${RLM}–${RLM}$2`);
}
