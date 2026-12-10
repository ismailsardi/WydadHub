import type { Coach, Competition, Fact, Player, Season, Title } from "./types";
import { campaignSlug, continental, outcomeOf } from "./continental";
import { ordinal, seasonSlug, shownTitles } from "./stats";

export type SearchKind = "Player" | "Legend" | "Season" | "Trophy" | "Coach" | "Fact" | "Africa" | "Page" | "Ask";

export interface SearchItem {
  kind: SearchKind;
  title: string;
  subtitle: string;
  href: string;
  keywords?: string;
}

const PAGES: SearchItem[] = [
  { kind: "Page", title: "Ask WydadHub", subtitle: "Ask a question in plain language, answered from our data", href: "/ask", keywords: "ai question answer chat" },
  { kind: "Page", title: "Trophy room", subtitle: "Every title since 1937, by competition", href: "/trophies", keywords: "honours titles palmares trophies cabinet" },
  { kind: "Page", title: "Seasons", subtitle: "League finish for every season since 1956", href: "/seasons" },
  { kind: "Page", title: "Squad", subtitle: "Current first team and club legends", href: "/players", keywords: "players roster" },
  { kind: "Page", title: "Coaches", subtitle: "Every head coach since 1939", href: "/coaches", keywords: "managers" },
  { kind: "Page", title: "Continental journey", subtitle: "Every African and world club campaign, round by round", href: "/continental", keywords: "caf champions league africa away trips map club world cup" },
  { kind: "Page", title: "Rivalries", subtitle: "Head-to-head with Raja and AS FAR", href: "/rivalries", keywords: "derby classico clasico head to head h2h" },
  { kind: "Page", title: "Casablanca derby", subtitle: "Every Wydad vs Raja result since 1957", href: "/rivalries/raja", keywords: "raja derby rca wac" },
  { kind: "Page", title: "Moroccan Classico", subtitle: "Every Wydad vs AS FAR result since 1958", href: "/rivalries/far", keywords: "far rabat classico clasico army" },
  { kind: "Page", title: "Records", subtitle: "Club records and milestones", href: "/records" },
  { kind: "Page", title: "Did you know?", subtitle: "Facts about the club, with sources", href: "/facts", keywords: "trivia facts" },
  { kind: "Page", title: "About the data", subtitle: "Sources and methodology", href: "/about", keywords: "sources" },
];

export function buildSearchIndex(input: {
  players: Player[];
  seasons: Season[];
  titles: Title[];
  competitions: Competition[];
  coaches: Coach[];
  facts?: Fact[];
}): SearchItem[] {
  const compName = new Map(input.competitions.map((c) => [c.slug, c.name]));
  return [
    ...PAGES,
    ...input.players.map<SearchItem>((p) => ({
      kind: p.status === "CURRENT" ? "Player" : "Legend",
      title: p.name,
      subtitle:
        p.status === "CURRENT"
          ? [p.shirtNumber != null ? `#${p.shirtNumber}` : null, p.position, p.nationality].filter(Boolean).join(" · ")
          : "Club legend",
      href: `/players/${p.slug}`,
    })),
    ...input.seasons.map<SearchItem>((s) => ({
      kind: "Season",
      title: s.label,
      subtitle: s.leaguePosition === 1 ? "League champions" : s.leaguePosition ? `Finished ${ordinal(s.leaguePosition)}` : "",
      href: `/seasons/${seasonSlug(s.label)}`,
    })),
    ...shownTitles(input.titles, input.competitions).map<SearchItem>((t) => ({
      kind: "Trophy",
      title: `${compName.get(t.competition) ?? t.competition} ${t.season}`,
      subtitle: t.note ?? "Winners",
      href: `/trophies#${t.competition}`,
    })),
    ...input.coaches.map<SearchItem>((c) => ({
      kind: "Coach",
      title: c.name,
      subtitle: `Head coach · ${c.spells}`,
      href: `/coaches#${c.slug}`,
    })),
    ...continental.campaigns.map<SearchItem>((c) => ({
      kind: "Africa",
      title: `${c.season} ${c.name}`,
      subtitle: outcomeOf(c).label,
      href: `/continental/${campaignSlug(c)}`,
      keywords: [...new Set(c.ties.map((t) => t.opponent))].join(" "),
    })),
    ...(input.facts ?? []).map<SearchItem>((f) => ({
      kind: "Fact",
      title: f.text,
      subtitle: "Did you know?",
      href: `/facts#${f.slug}`,
    })),
  ];
}
