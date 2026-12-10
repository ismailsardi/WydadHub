import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CommandPalette } from "@/components/command-palette";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getRepository } from "@/lib/data";
import { buildSearchIndex } from "@/lib/search";

export const metadata: Metadata = {
  title: { default: "WydadHub · The Wydad Casablanca knowledge base", template: "%s · WydadHub" },
  description: "Trophies, seasons, players, coaches and records of Wydad Athletic Club, in one fast, searchable place.",
  openGraph: { title: "WydadHub", description: "The Wydad Casablanca knowledge base", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0b0b0d" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const repo = await getRepository();
  const [players, seasons, titles, competitions, coaches, facts] = await Promise.all([
    repo.players(),
    repo.seasons(),
    repo.titles(),
    repo.competitions(),
    repo.coaches(),
    repo.facts(),
  ]);
  const searchItems = buildSearchIndex({ players, seasons, titles, competitions, coaches, facts });

  return (
    <html lang="en">
      <body className="min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-ink">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <CommandPalette items={searchItems} />
      </body>
    </html>
  );
}
