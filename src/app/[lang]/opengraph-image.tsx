import { getMessages, toLocale } from "@/i18n";
import { getRepository } from "@/lib/data";
import { OG_COLORS, OG_CONTENT_TYPE, OG_SIZE, OgFrame, OgText, ogImage } from "@/lib/og/card";
import { siteUrl } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "WydadHub";

export { generateStaticParams } from "./layout";

/** Default card for every page that doesn't have its own. */
export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const locale = toLocale((await params).lang);
  const t = getMessages(locale);
  const repo = await getRepository(locale);
  const titles = await repo.titles();
  const count = (slug: string) => titles.filter((x) => x.competition === slug).length;
  const stats: [number, string][] = [
    [titles.length, t.home.statTotal],
    [count("botola"), t.home.statLeague],
    [count("caf-champions-league"), t.home.statCaf],
  ];
  const rtl = locale === "ar";

  return ogImage(
    <OgFrame locale={locale} footerNote={siteUrl().host}>
      <OgText text={t.meta.tagline} locale={locale} size={30} color={OG_COLORS.GOLD} />
      <div style={{ display: "flex", marginTop: 18, maxWidth: 1000 }}>
        <OgText text={t.og.heroLine} locale={locale} size={rtl ? 76 : 92} display lineHeight={1} />
      </div>
      <div style={{ display: "flex", flexDirection: rtl ? "row-reverse" : "row", gap: 48, marginTop: 36 }}>
        {stats.map(([n, label]) => (
          <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: rtl ? "flex-end" : "flex-start" }}>
            <div style={{ display: "flex", fontFamily: "Oswald", fontSize: 64, fontWeight: 700, color: "white", lineHeight: 1 }}>{n}</div>
            <OgText text={label} locale={locale} size={24} weight={400} color="#9a9aa6" />
          </div>
        ))}
      </div>
    </OgFrame>,
  );
}
