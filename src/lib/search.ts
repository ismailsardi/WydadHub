import { getMessages, localePath, type Locale } from "@/i18n";
import { isolateRanges } from "@/i18n/bidi";
import type { Coach, Competition, Fact, Player, Season, Title } from "./types";
import { seasonSlug } from "./stats";

export type SearchKind = "Player" | "Legend" | "Season" | "Trophy" | "Coach" | "Fact" | "Page";

export interface SearchItem {
  kind: SearchKind;
  title: string;
  subtitle: string;
  href: string;
  keywords?: string;
}

const PAGE_PATHS = ["trophies", "seasons", "players", "coaches", "records", "facts", "about"] as const;

/** Everything the command palette can find, with titles and links in the given language. */
export function buildSearchIndex(
  input: {
    players: Player[];
    seasons: Season[];
    titles: Title[];
    competitions: Competition[];
    coaches: Coach[];
    facts?: Fact[];
  },
  locale: Locale = "en",
): SearchItem[] {
  const t = getMessages(locale);
  const href = (path: string) => localePath(locale, path);
  const compName = new Map(input.competitions.map((c) => [c.slug, c.name]));
  const items: SearchItem[] = [
    ...PAGE_PATHS.map<SearchItem>((p) => ({ kind: "Page", ...t.search.pages[p], href: href(`/${p}`) })),
    ...input.players.map<SearchItem>((p) => ({
      kind: p.status === "CURRENT" ? "Player" : "Legend",
      title: p.name,
      subtitle:
        p.status === "CURRENT"
          ? [p.shirtNumber != null ? `#${p.shirtNumber}` : null, p.position, p.nationality].filter(Boolean).join(" · ")
          : t.common.clubLegend,
      href: href(`/players/${p.slug}`),
    })),
    ...input.seasons.map<SearchItem>((s) => ({
      kind: "Season",
      title: s.label,
      subtitle: s.leaguePosition === 1 ? t.search.leagueChampions : s.leaguePosition ? t.common.finished(s.leaguePosition) : "",
      href: href(`/seasons/${seasonSlug(s.label)}`),
    })),
    ...input.titles.map<SearchItem>((title) => ({
      kind: "Trophy",
      title: `${compName.get(title.competition) ?? title.competition} ${title.season}`,
      subtitle: title.note ?? t.search.winners,
      href: href(`/trophies/${title.competition}`),
    })),
    ...input.coaches.map<SearchItem>((c) => ({
      kind: "Coach",
      title: c.name,
      subtitle: t.search.headCoach(c.spells),
      href: href(`/coaches#${c.slug}`),
    })),
    ...(input.facts ?? []).map<SearchItem>((f) => ({
      kind: "Fact",
      title: f.text,
      subtitle: t.didYouKnow.title,
      href: href(`/facts/${f.slug}`),
    })),
  ];
  // Keep season labels in reading order inside Arabic results.
  return locale === "ar" ? items.map((i) => ({ ...i, title: isolateRanges(i.title), subtitle: isolateRanges(i.subtitle) })) : items;
}
