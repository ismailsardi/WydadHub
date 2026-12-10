/**
 * Locale setup. English is the default and lives at the root (/trophies); the other languages get a
 * prefix (/fr/trophies, /ar/trophies). src/proxy.ts maps root URLs onto the [lang] route segment.
 */
export const LOCALES = ["en", "fr", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "wydadhub-locale";

export const isLocale = (value: string | undefined | null): value is Locale => !!value && (LOCALES as readonly string[]).includes(value);

/** Narrow a route param to a supported locale. The proxy only lets valid ones through, so this is a safety net. */
export const toLocale = (value: string | undefined | null): Locale => (isLocale(value) ? value : DEFAULT_LOCALE);

export const dir = (locale: Locale): "rtl" | "ltr" => (locale === "ar" ? "rtl" : "ltr");

/** Each language named in itself, for the switcher. */
export const LOCALE_NAMES: Record<Locale, { native: string; short: string }> = {
  en: { native: "English", short: "EN" },
  fr: { native: "Français", short: "FR" },
  ar: { native: "العربية", short: "ع" },
};

/** BCP 47 tags for Intl formatting. Arabic keeps Western digits, as used in Morocco. */
export const INTL_LOCALE: Record<Locale, string> = {
  en: "en-GB",
  fr: "fr-FR",
  ar: "ar-MA-u-nu-latn",
};

/** Open Graph locale codes. */
export const OG_LOCALE: Record<Locale, string> = { en: "en_GB", fr: "fr_FR", ar: "ar_MA" };

/**
 * Build a link for a locale. Pass paths as you would for English ("/trophies", "/players/x#bio").
 * External URLs and in-page anchors come back unchanged.
 */
export function localePath(locale: Locale, path: string): string {
  if (!path.startsWith("/")) return path;
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Strip any locale prefix from a pathname: "/fr/trophies" -> "/trophies", "/ar" -> "/". */
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  if (isLocale(first)) return "/" + rest.join("/");
  return pathname || "/";
}
