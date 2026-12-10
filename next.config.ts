import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Share cards read their fonts from disk. They're prerendered at build time, but keep the fonts in
  // the server bundle in case one is ever rendered on demand.
  outputFileTracingIncludes: {
    "/[lang]/**/opengraph-image": ["./src/assets/og-fonts/**/*"],
    "/[lang]/opengraph-image": ["./src/assets/og-fonts/**/*"],
  },
};

export default nextConfig;
