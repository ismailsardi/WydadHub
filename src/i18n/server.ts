import type { Metadata } from "next";
import { getMessages, localePath, LOCALES, OG_LOCALE, toLocale, type Locale } from "./index";

/** Resolve a [lang] route param into the locale, its messages and a link helper. */
export async function getI18n(params: Promise<{ lang: string }>) {
  const locale = toLocale((await params).lang);
  return { locale, t: getMessages(locale), href: (path: string) => localePath(locale, path) };
}

/** Canonical URL plus hreflang alternates for a page, given its English path. */
export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l, localePath(l, path)]));
  languages["x-default"] = path;
  return { canonical: localePath(locale, path), languages };
}

/**
 * Standard metadata for a page: localized title and description, canonical and alternate URLs, and the
 * share card. Pass `image` for pages with their own card (the path of their opengraph-image route).
 */
export function pageMetadata(locale: Locale, path: string, title: string, description?: string, image?: string): Metadata {
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "WydadHub",
      locale: OG_LOCALE[locale],
      url: localePath(locale, path),
      images: [{ url: image ?? `/${locale}/opengraph-image`, width: 1200, height: 630, alt: title }],
    },
  };
}
