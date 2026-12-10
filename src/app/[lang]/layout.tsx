import type { Metadata, Viewport } from "next";
import "../globals.css";
import { CommandPalette } from "@/components/command-palette";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { dir, LOCALES, OG_LOCALE } from "@/i18n";
import { LocaleProvider } from "@/i18n/locale-context";
import { alternates, getI18n } from "@/i18n/server";
import { getRepository } from "@/lib/data";
import { buildSearchIndex } from "@/lib/search";
import { siteUrl } from "@/lib/site";

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return {
    metadataBase: siteUrl(),
    title: { default: t.meta.siteTitle, template: "%s · WydadHub" },
    description: t.meta.siteDescription,
    alternates: alternates(locale, "/"),
    openGraph: { title: "WydadHub", description: t.meta.tagline, type: "website", siteName: "WydadHub", locale: OG_LOCALE[locale] },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#0b0b0d" };

export default async function RootLayout({ children, params }: Props) {
  const { locale, t } = await getI18n(params);
  const repo = await getRepository(locale);
  const [players, seasons, titles, competitions, coaches, facts] = await Promise.all([
    repo.players(),
    repo.seasons(),
    repo.titles(),
    repo.competitions(),
    repo.coaches(),
    repo.facts(),
  ]);
  const searchItems = buildSearchIndex({ players, seasons, titles, competitions, coaches, facts }, locale);

  return (
    <html lang={locale} dir={dir(locale)}>
      <body className="min-h-screen">
        <LocaleProvider locale={locale}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-ink"
          >
            {t.common.skip}
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <CommandPalette items={searchItems} />
        </LocaleProvider>
      </body>
    </html>
  );
}
