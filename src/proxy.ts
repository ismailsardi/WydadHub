import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE } from "./i18n/config";

/**
 * Locale routing. Every page lives under app/[lang]; English is served without a prefix.
 *   /trophies       -> rewritten to /en/trophies (or redirected to /fr/trophies if the visitor chose French)
 *   /fr/trophies    -> served as is
 *   /en/trophies    -> redirected to /trophies, so English has one URL
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1];

  if (first === DEFAULT_LOCALE) {
    // Generated share images keep their /en path; pages get the clean URL.
    if (/(opengraph|twitter)-image/.test(pathname)) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }
  if (isLocale(first)) return NextResponse.next();

  // A visitor who picked another language on a previous visit lands back in it.
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(saved) && saved !== DEFAULT_LOCALE && !/(opengraph|twitter)-image/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${saved}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url, 307);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname}`;
  url.search = search;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip Next internals and files with an extension (icon.svg, robots.txt...).
  matcher: ["/((?!_next/|api/|.*\\.[^/]+$).*)"],
};
