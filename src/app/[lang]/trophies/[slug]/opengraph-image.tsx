import { TrophySvg } from "@/components/trophy-icons";
import { getMessages, toLocale } from "@/i18n";
import { getRepository } from "@/lib/data";
import { OG_COLORS, OG_CONTENT_TYPE, OG_SIZE, OgFrame, OgText, ogImage } from "@/lib/og/card";
import { siteUrl } from "@/lib/site";
import { svgDataUri } from "@/lib/og/svg";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "WydadHub · Trophy room";

export { generateStaticParams } from "../[slug]/page";

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  const t = getMessages(locale);
  const repo = await getRepository(locale);
  const [competitions, titles] = await Promise.all([repo.competitions(), repo.titles()]);
  const competition = competitions.find((c) => c.slug === slug && !c.hidden);
  const won = titles.filter((x) => x.competition === slug).sort((a, b) => a.year - b.year);
  const seasons = won.map((w) => w.season);
  const shown = seasons.length > 9 ? [...seasons.slice(0, 4), "…", ...seasons.slice(-4)] : seasons;
  const rtl = locale === "ar";

  return ogImage(
    <OgFrame locale={locale} accent={OG_COLORS.GOLD} footerNote={siteUrl().host}>
      <div style={{ display: "flex", flexDirection: rtl ? "row-reverse" : "row", alignItems: "center", gap: 56, width: "100%" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img src={svgDataUri(<TrophySvg competition={slug} uid="og" width={250} height={300} />)} width={250} height={300} />
          <div style={{ display: "flex", width: 240, height: 6, borderRadius: 9999, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.3), rgba(255,255,255,0))" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, alignItems: rtl ? "flex-end" : "flex-start" }}>
          <OgText text={t.og.trophyRoom} locale={locale} size={28} color={OG_COLORS.GOLD} />
          <div style={{ display: "flex", marginTop: 10 }}>
            <OgText text={competition?.name ?? slug} locale={locale} size={competition && competition.name.length > 26 ? 56 : 68} display lineHeight={1.05} />
          </div>
          <div style={{ display: "flex", flexDirection: rtl ? "row-reverse" : "row", alignItems: "baseline", gap: 18, marginTop: 18 }}>
            <div style={{ display: "flex", fontFamily: "Oswald", fontSize: 96, fontWeight: 700, color: OG_COLORS.GOLD, lineHeight: 1 }}>×{won.length}</div>
            <OgText text={t.og.titles(won.length)} locale={locale} size={30} weight={400} color="#c9c9d1" />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 22, maxWidth: 640, justifyContent: rtl ? "flex-end" : "flex-start" }}>
            {shown.map((s, i) => (
              <div
                key={`${s}-${i}`}
                style={{ display: "flex", padding: "4px 12px", borderRadius: 8, border: "1px solid #2a2a32", background: "rgba(255,255,255,0.04)", color: "#c9c9d1", fontSize: 22 }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      </div>
    </OgFrame>,
  );
}
