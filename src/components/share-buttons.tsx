"use client";

import { useState } from "react";
import { useLocale } from "@/i18n/locale-context";

export function ShareIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}

/**
 * Share controls for a fact or trophy page. The link carries the page's Open Graph card, so pasting it
 * into WhatsApp, X or Facebook shows the image. Uses the native share sheet where the browser has one.
 */
export function ShareButtons({ path, text }: { path: string; text: string }) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);
  const url = () => new URL(path, window.location.origin).toString();

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "WydadHub", text, url: url() });
        return;
      } catch {
        // Dismissed or unsupported: fall back to copying.
      }
    }
    await navigator.clipboard?.writeText(url());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const open = (target: "whatsapp" | "x") => {
    const u = encodeURIComponent(url());
    const msg = encodeURIComponent(text);
    const link = target === "whatsapp" ? `https://wa.me/?text=${msg}%20${u}` : `https://x.com/intent/post?text=${msg}&url=${u}`;
    window.open(link, "_blank", "noopener,noreferrer");
  };

  const btn = "focus-ring inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium text-soft transition-colors hover:border-white/25 hover:text-white";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button onClick={share} className="focus-ring inline-flex h-10 items-center gap-2 rounded-xl bg-red-wac px-4 text-sm font-semibold text-white shadow-lg shadow-red-wac/20 transition-colors hover:bg-red-glow">
        <ShareIcon /> {copied ? t.share.copied : t.share.share}
      </button>
      <button onClick={() => open("whatsapp")} className={btn}>
        {t.share.whatsapp}
      </button>
      <button onClick={() => open("x")} className={btn}>
        {t.share.x}
      </button>
      <a href={`${path === "/" ? "" : path}/opengraph-image`} download className={btn}>
        {t.share.download}
      </a>
      <span className="sr-only" aria-live="polite">
        {copied ? t.share.copied : ""}
      </span>
    </div>
  );
}
