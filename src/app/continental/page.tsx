import type { Metadata } from "next";
import { AwayMap } from "@/components/away-map";
import { CampaignBrowser, type CampaignSummary } from "@/components/campaign-browser";
import { PageHeader, Section, SourceNote, StatTile } from "@/components/ui";
import { awayMapGeometry } from "@/lib/away-map";
import {
  COMPETITION_LABEL,
  COMPETITION_ORDER,
  awayDestinations,
  campaignSlug,
  continental,
  outcomeOf,
  recordOf,
  sortedCampaigns,
  stepsOf,
} from "@/lib/continental";

export const metadata: Metadata = {
  title: "Continental journey",
  description: "Every Wydad AC campaign in African and world club competitions, round by round, with a map of every away trip.",
};

export default function ContinentalPage() {
  const campaigns = sortedCampaigns();
  const record = recordOf(campaigns);
  const outcomes = campaigns.map(outcomeOf);
  const titles = outcomes.filter((o) => o.kind === "winner").length;
  const finals = outcomes.filter((o) => o.kind !== "out").length;
  const geo = awayMapGeometry(awayDestinations(campaigns));
  const countries = new Set(geo.pins.map((p) => p.country)).size;

  const summaries: CampaignSummary[] = campaigns.map((c) => {
    const r = recordOf([c]);
    return {
      slug: campaignSlug(c),
      season: c.season,
      competition: c.competition,
      competitionLabel: COMPETITION_LABEL[c.competition],
      name: c.name,
      outcome: outcomeOf(c),
      record: { won: r.won, drawn: r.drawn, lost: r.lost, goalsFor: r.goalsFor, goalsAgainst: r.goalsAgainst },
      steps: stepsOf(c),
    };
  });
  const competitions = COMPETITION_ORDER.map((key) => ({
    key,
    label: COMPETITION_LABEL[key],
    count: campaigns.filter((c) => c.competition === key).length,
  })).filter((c) => c.count > 0);

  const first = campaigns[0];
  return (
    <>
      <PageHeader eyebrow="Continental journey" title="Africa and beyond">
        {campaigns.length} campaigns since {first.season}: every round, every score and every away trip, from Kumasi to Tehran.
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatTile value={titles} label="Titles" detail="3 Champions League, plus Cup Winners' Cup, Super Cup and Afro-Asian" accent />
          <StatTile value={finals} label="Finals reached" detail="Two-legged and one-off finals" />
          <StatTile value={record.played} label="Matches" detail={`${record.won} won · ${record.drawn} drawn · ${record.lost} lost`} />
          <StatTile value={countries} label="Countries visited" detail={`${geo.pins.length} cities on away legs`} />
        </div>

        <Section title="Away trips" id="map">
          <AwayMap
            geo={geo}
            title="Every away leg since 1987"
            caption="Pins mark each opponent's home city. Some away legs were played elsewhere, and one-off finals are not shown."
          />
        </Section>

        <Section title="Campaigns" id="campaigns">
          <CampaignBrowser campaigns={summaries} competitions={competitions} />
        </Section>

        <SourceNote>
          Results from{" "}
          <a href={continental.sources.main} className="underline underline-offset-4 hover:text-soft">
            Wydad AC in international football (Wikipedia)
          </a>
          , which cites RSSSF for each season, plus FIFA and ESPN match reports where noted on a campaign page. Match counts include extra time;
          penalty shoot-outs count as draws, and walkovers and the abandoned 2019 final are left out. Arab club competitions are not included here.
        </SourceNote>
      </div>
    </>
  );
}
