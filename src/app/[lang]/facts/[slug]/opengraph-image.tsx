import { getMessages, toLocale } from "@/i18n";
import { getRepository } from "@/lib/data";
import { OG_COLORS, OG_CONTENT_TYPE, OG_SIZE, OgFrame, OgText, ogImage } from "@/lib/og/card";
import { siteUrl } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "WydadHub · Did you know?";

export { generateStaticParams } from "../[slug]/page";

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  const t = getMessages(locale);
  const facts = await (await getRepository(locale)).facts();
  const i = Math.max(0, facts.findIndex((f) => f.slug === slug));
  const text = facts[i]?.text ?? "";
  const fontSize = text.length < 70 ? 66 : text.length < 120 ? 56 : text.length < 170 ? 48 : 42;

  return ogImage(
    <OgFrame locale={locale} accent={OG_COLORS.GOLD} footerNote={siteUrl().host}>
      <div style={{ display: "flex", flexDirection: locale === "ar" ? "row-reverse" : "row", alignItems: "center", gap: 18 }}>
        <OgText text={t.og.didYouKnow} locale={locale} size={30} color={OG_COLORS.GOLD} />
        <div style={{ display: "flex", fontFamily: "Oswald", fontSize: 26, color: "#9a9aa6" }}>
          #{i + 1}
        </div>
      </div>
      <div style={{ display: "flex", marginTop: 28, maxWidth: 1056 }}>
        <OgText text={text} locale={locale} size={fontSize} lineHeight={1.18} />
      </div>
    </OgFrame>,
  );
}
