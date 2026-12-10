import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { rtlTokens } from "./arabic";

/** Shared look for every share card: 1200x630, dark, club red, gold for honours. */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const RED = "#e0101e";
const GOLD = "#e8b64c";
const INK = "#0b0b0d";

async function fonts() {
  const dir = join(process.cwd(), "src/assets/og-fonts");
  // Hand the renderer an ArrayBuffer of exactly the file: a Node Buffer can be a view into a larger pool.
  const load = async (file: string) => {
    const b = await readFile(join(dir, file));
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
  };
  const [oswald, cairo4, cairo7, cairoAr4, cairoAr7] = await Promise.all([
    load("oswald-latin-700-normal.woff"),
    load("cairo-latin-400-normal.woff"),
    load("cairo-latin-700-normal.woff"),
    load("cairo-arabic-400-normal.woff"),
    load("cairo-arabic-700-normal.woff"),
  ]);
  return [
    { name: "Oswald", data: oswald, weight: 700 as const },
    { name: "Cairo", data: cairo4, weight: 400 as const },
    { name: "Cairo", data: cairo7, weight: 700 as const },
    // One family per Arabic weight: with both under "Cairo", the renderer picks the first Arabic file
    // it finds for every weight.
    { name: "CairoAr400", data: cairoAr4, weight: 400 as const },
    { name: "CairoAr700", data: cairoAr7, weight: 700 as const },
  ];
}

/**
 * Text that wraps correctly in every language. The image renderer can't lay out right-to-left text,
 * so Arabic is placed word by word (see ./arabic.ts); other languages render as plain text.
 */
export function OgText({
  text,
  locale,
  size,
  weight = 700,
  color = "white",
  display = false,
  lineHeight = 1.2,
}: {
  text: string;
  locale: Locale;
  size: number;
  weight?: 400 | 700;
  color?: string;
  /** Use the condensed display face (Latin scripts only). */
  display?: boolean;
  lineHeight?: number;
}) {
  // Direction isolates (added for the HTML site) mean nothing to the image renderer.
  text = text.replace(/[\u2066-\u2069]/g, "");
  if (locale === "ar") {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "row-reverse",
          flexWrap: "wrap",
          alignItems: "baseline",
          columnGap: Math.round(size * 0.27),
          fontFamily: `CairoAr${weight}, Cairo`,
          fontSize: size,
          fontWeight: weight,
          lineHeight: 1.45,
          color,
        }}
      >
        {rtlTokens(text).map(({ word, punct }, i) => (
          <span key={i} style={{ display: "flex", alignItems: "baseline" }}>
            {punct?.map((p, j) => (
              <span key={j} style={p.flip ? { transform: p.flip === "mirror" ? "scaleX(-1)" : `rotate(180deg) translateY(${-Math.round(size * 0.24)}px)` } : undefined}>
                {p.text}
              </span>
            ))}
            <span>{word}</span>
          </span>
        ))}
      </div>
    );
  }
  return (
    <div
      style={{
        display: "flex",
        fontFamily: display ? "Oswald, Cairo" : "Cairo",
        fontSize: size,
        fontWeight: weight,
        lineHeight,
        color,
        textTransform: display ? "uppercase" : "none",
      }}
    >
      {text}
    </div>
  );
}

function Logo({ size = 56 }: { size?: number }) {
  const c = "M39.07 30.57 A11 11 0 1 0 39.07 47.43";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <rect width="64" height="64" rx="14" fill={INK} stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
      <path d="M6 12 L18.5 52 L32 20 L45.5 52 L58 12" fill="none" stroke="#fff" strokeWidth="7.5" strokeLinejoin="miter" strokeMiterlimit="10" />
      <path d={c} fill="none" stroke={INK} strokeWidth="8.6" />
      <path d={c} fill="none" stroke={RED} strokeWidth="5" />
    </svg>
  );
}

/** Logo + wordmark, always left to right. */
export function Wordmark() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Logo />
      <div style={{ display: "flex", fontFamily: "Oswald", fontSize: 38, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "white" }}>
        Wydad<span style={{ color: RED }}>Hub</span>
      </div>
    </div>
  );
}

/** Frame shared by all cards: background glow, red/white stripe band, wordmark in the footer. */
export function OgFrame({ locale, children, accent = RED, footerNote }: { locale: Locale; children: ReactNode; accent?: string; footerNote?: string }) {
  const rtl = locale === "ar";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        backgroundColor: INK,
        backgroundImage: `radial-gradient(circle at ${rtl ? "12%" : "88%"} 0%, ${accent}50 0%, ${accent}00 45%)`,
        fontFamily: "Cairo",
      }}
    >

      <div style={{ display: "flex", height: 14, width: "100%", backgroundImage: `repeating-linear-gradient(-45deg, ${RED} 0 14px, rgba(255,255,255,0.06) 14px 28px)` }} />
      <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "52px 72px 0", alignItems: rtl ? "flex-end" : "flex-start" }}>{children}</div>
      <div
        style={{
          display: "flex",
          flexDirection: rtl ? "row-reverse" : "row",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 72px 48px",
        }}
      >
        <Wordmark />
        {footerNote && <OgText text={footerNote} locale={locale} size={24} weight={400} color="#9a9aa6" />}
      </div>
    </div>
  );
}

export async function ogImage(node: ReactNode) {
  return new ImageResponse(node as React.ReactElement, { ...OG_SIZE, fonts: await fonts() });
}

export const OG_COLORS = { RED, GOLD, INK };
