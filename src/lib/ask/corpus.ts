import type { ClubRecord, Coach, Competition, Fact, Lineup, Player, Season, Title } from "../types";
import { coachesForSeason, countTitles, ordinal, seasonSlug, shownCompetitions, shownTitles, titlesInSeason } from "../stats";

/** One retrievable passage of the site's data, always tied to the page that shows it. */
export interface AskDoc {
  id: string;
  title: string;
  href: string;
  text: string;
  /** Summary passages are small and answer the most common questions, so they always go to the model. */
  pinned?: boolean;
}

export interface CorpusInput {
  competitions: Competition[];
  titles: Title[];
  seasons: Season[];
  players: Player[];
  coaches: Coach[];
  records: ClubRecord[];
  facts: Fact[];
  lineups: Lineup[];
  squadAsOf?: string;
}

const POSITION: Record<string, string> = { GK: "goalkeeper", DF: "defender", MF: "midfielder", FW: "forward" };

function list(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

/**
 * Turns the site's data into short passages written as plain sentences.
 * Counts and lists are computed here, not by the model, so an answer like
 * "how many Throne Cups" comes straight from the data.
 */
export function buildCorpus(d: CorpusInput): AskDoc[] {
  const docs: AskDoc[] = [];
  // Hidden competitions count in the overall total but are never named, same as the rest of the site.
  const compName = new Map(shownCompetitions(d.competitions).map((c) => [c.slug, c.name]));
  const counts = countTitles(shownCompetitions(d.competitions), d.titles).filter((c) => c.count > 0);

  docs.push({
    id: "trophies-total",
    title: "Trophy room: all titles",
    href: "/trophies",
    pinned: true,
    text:
      `Wydad AC has won ${d.titles.length} titles in total since the club was founded in 1937. All titles count the same. ` +
      counts.map((c) => `${c.competition.name}: ${c.count} (last in ${c.lastSeason})`).join("; ") +
      ".",
  });

  for (const c of counts) {
    const won = d.titles.filter((t) => t.competition === c.competition.slug).sort((a, b) => a.year - b.year);
    const notes = won.filter((t) => t.note).map((t) => `${t.season}: ${t.note}`);
    docs.push({
      id: `trophy-${c.competition.slug}`,
      title: `${c.competition.name} titles`,
      href: `/trophies#${c.competition.slug}`,
      text:
        `Wydad has won the ${c.competition.name} ${c.count} time${c.count === 1 ? "" : "s"}: ${list(won.map((t) => t.season))}.` +
        (c.competition.note ? ` ${c.competition.note}` : "") +
        (notes.length ? ` Notes: ${notes.join("; ")}.` : ""),
    });
  }

  const ranked = [...d.seasons].sort((a, b) => a.startYear - b.startYear);
  if (ranked.length) {
    const byPos = new Map<number, string[]>();
    for (const s of ranked) if (s.leaguePosition != null) byPos.set(s.leaguePosition, [...(byPos.get(s.leaguePosition) ?? []), s.label]);
    const positions = [...byPos.keys()].sort((a, b) => a - b);
    docs.push({
      id: "seasons-summary",
      title: "League finishes by season",
      href: "/seasons",
      pinned: true,
      text:
        `The site covers ${ranked.length} league seasons, from ${ranked[0].label} to ${ranked.at(-1)!.label}. ` +
        positions.map((p) => `Finished ${ordinal(p)} ${byPos.get(p)!.length} times: ${list(byPos.get(p)!)}`).join(". ") +
        ".",
    });
  }

  for (const s of ranked) {
    const won = shownTitles(titlesInSeason(d.titles, s.label), d.competitions).map((t) => compName.get(t.competition) ?? t.competition);
    const coaches = coachesForSeason(d.coaches, s.startYear).map((c) => c.name);
    const finish = s.leaguePosition === 1 ? "won the league (1st)" : s.leaguePosition ? `finished ${ordinal(s.leaguePosition)} in the league` : "has no recorded league finish";
    docs.push({
      id: `season-${seasonSlug(s.label)}`,
      title: `Season ${s.label}`,
      href: `/seasons/${seasonSlug(s.label)}`,
      text:
        `In the ${s.label} season Wydad ${finish}.` +
        (s.note ? ` ${s.note}` : "") +
        (won.length ? ` Trophies won that season: ${list(won)}.` : titlesInSeason(d.titles, s.label).length ? "" : " No trophy is recorded for that season.") +
        (coaches.length ? ` Head coach${coaches.length > 1 ? "es" : ""}: ${list(coaches)}.` : ""),
    });
  }

  const current = d.players.filter((p) => p.status === "CURRENT");
  const legends = d.players.filter((p) => p.status === "LEGEND");
  if (current.length) {
    docs.push({
      id: "squad",
      title: "Current squad",
      href: "/players",
      text:
        `Current first team${d.squadAsOf ? ` (as of ${d.squadAsOf})` : ""}, ${current.length} players: ` +
        current.map((p) => `${p.shirtNumber != null ? `#${p.shirtNumber} ` : ""}${p.name}${p.position ? ` (${POSITION[p.position] ?? p.position})` : ""}`).join(", ") +
        ".",
    });
  }
  if (legends.length) {
    docs.push({ id: "legends", title: "Club legends", href: "/players", text: `Club legends listed on the site: ${list(legends.map((p) => p.name))}.` });
  }
  for (const p of d.players) {
    const bits = [
      p.status === "CURRENT" ? "is in the current Wydad first team" : "is a Wydad club legend",
      p.shirtNumber != null ? `wears number ${p.shirtNumber}` : null,
      p.position ? `plays as a ${POSITION[p.position] ?? p.position}`.replace("plays", p.status === "LEGEND" ? "played" : "plays") : null,
      p.nationality ? `nationality ${p.nationality}` : null,
      p.wydadYears ? `at Wydad ${p.wydadYears}` : null,
    ].filter(Boolean);
    docs.push({
      id: `player-${p.slug}`,
      title: p.name,
      href: `/players/${p.slug}`,
      text:
        `${p.name} ${bits.join(", ")}.` +
        (p.highlights?.length ? ` Highlights: ${p.highlights.join("; ")}.` : "") +
        (p.why ? ` ${p.why}` : "") +
        (p.note ? ` ${p.note}` : ""),
    });
  }

  const coaches = [...d.coaches].sort((a, b) => a.firstYear - b.firstYear);
  if (coaches.length) {
    docs.push({
      id: "coaches-all",
      title: "All head coaches",
      href: "/coaches",
      text: `Wydad has had ${coaches.length} head coaches on record since ${coaches[0].firstYear}: ` + coaches.map((c) => `${c.name} (${c.spells})`).join(", ") + ".",
    });
  }
  for (const c of coaches) {
    const spells = c.spells.split(";").filter((s) => s.trim()).length;
    docs.push({
      id: `coach-${c.slug}`,
      title: `${c.name} (coach)`,
      href: `/coaches#${c.slug}`,
      text:
        `${c.name} was Wydad head coach in ${c.spells} (${spells} spell${spells === 1 ? "" : "s"}).` +
        (c.records ?? [])
          .map((r) => {
            const games = r.played != null ? `: ${r.played} games, ${r.won ?? "?"} won, ${r.drawn ?? "?"} drawn, ${r.lost ?? "?"} lost` : "";
            const rate = r.played && r.won != null ? ` (win rate ${Math.round((r.won / r.played) * 100)}%)` : "";
            return ` Spell from ${r.from} to ${r.to}${games}${rate}.`;
          })
          .join(""),
    });
  }

  for (const r of d.records) {
    docs.push({ id: `record-${r.slug}`, title: r.label, href: "/records", text: `Club record, ${r.label}: ${r.value}${r.detail ? ` (${r.detail})` : ""}.` });
  }
  for (const f of d.facts) {
    docs.push({ id: `fact-${f.slug}`, title: f.text.length > 60 ? `${f.text.slice(0, 57).trimEnd()}…` : f.text, href: `/facts#${f.slug}`, text: f.text });
  }
  for (const l of d.lineups) {
    docs.push({
      id: `lineup-${l.date}`,
      title: `${l.match}, ${l.season}`,
      href: `/seasons/${seasonSlug(l.season)}`,
      text: `${l.match} on ${l.date} against ${l.opponent}: ${l.result}. Wydad starting line-up: ${l.players.map((p) => `${p.name} (${p.number})`).join(", ")}.`,
    });
  }
  return docs;
}
