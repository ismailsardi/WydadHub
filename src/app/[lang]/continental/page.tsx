import type { Metadata } from "next";
import { AwayMap } from "@/components/away-map";
import { CampaignBrowser, type CampaignSummary } from "@/components/campaign-browser";
import { PageHeader, Section, SourceNote, StatTile } from "@/components/ui";
import { getI18n, pageMetadata } from "@/i18n/server";
import { awayMapGeometry } from "@/lib/away-map";
import { COMPETITION_ORDER, awayDestinations, campaignSlug, continental, recordOf, sortedCampaigns } from "@/lib/continental";
import { continentalText } from "@/lib/continental-text";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n(params);
  return pageMetadata(locale, "/continental", t.continental.metaTitle, t.continental.metaDescription);
}

export default async function ContinentalPage({ params }: Props) {
  const { locale } = await getI18n(params);
  const ct = continentalText(locale);
  const { t } = ct;
  const campaigns = sortedCampaigns();
  const record = recordOf(campaigns);
  const outcomes = campaigns.map(ct.outcome);
  const titles = outcomes.filter((o) => o.kind === "winner").length;
  const finals = outcomes.filter((o) => o.kind !== "out").length;
  const geo = ct.geo(awayMapGeometry(awayDestinations(campaigns)));
  const countries = new Set(geo.pins.map((p) => p.country)).size;

  const summaries: CampaignSummary[] = campaigns.map((c) => {
    const r = recordOf([c]);
    return {
      slug: campaignSlug(c),
      season: c.season,
      competition: c.competition,
      competitionLabel: ct.competition(c.competition),
      name: ct.name(c),
      outcome: ct.outcome(c),
      record: { won: r.won, drawn: r.drawn, lost: r.lost, goalsFor: r.goalsFor, goalsAgainst: r.goalsAgainst },
      steps: ct.steps(c),
    };
  });
  const competitions = COMPETITION_ORDER.map((key) => ({
    key,
    label: ct.competition(key),
    count: campaigns.filter((c) => c.competition === key).length,
  })).filter((c) => c.count > 0);

  const first = campaigns[0];
  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title}>
        {t.intro(campaigns.length, first.season)}
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatTile value={titles} label={t.titles} detail={t.titlesDetail} accent />
          <StatTile value={finals} label={t.finals} detail={t.finalsDetail} />
          <StatTile value={record.played} label={t.matches} detail={t.matchesDetail(record.won, record.drawn, record.lost)} />
          <StatTile value={countries} label={t.countries} detail={t.countriesDetail(geo.pins.length)} />
        </div>

        <Section title={t.awayTrips} id="map">
          <AwayMap geo={geo} title={t.mapTitle} caption={t.mapCaption} />
        </Section>

        <Section title={t.campaigns} id="campaigns">
          <CampaignBrowser campaigns={summaries} competitions={competitions} />
        </Section>

        <SourceNote>
          {t.sourceBefore}
          <a href={continental.sources.main} className="underline underline-offset-4 hover:text-soft">
            {t.sourceLink}
          </a>
          {t.sourceAfter}
        </SourceNote>
      </div>
    </>
  );
}
