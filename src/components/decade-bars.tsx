"use client";

import { useState } from "react";
import { useLocale } from "@/i18n/locale-context";

/** Total titles per decade. One series, so one colour and no legend. */
export function DecadeBars({ data }: { data: { decade: number; count: number }[] }) {
  const { t } = useLocale();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <figure className="card p-4 sm:p-6">
      <figcaption className="mb-6">
        <div className="text-sm font-semibold text-white">{t.trophies.decadeTitle}</div>
        <div className="text-xs text-muted">{t.trophies.decadeSubtitle}</div>
      </figcaption>
      <div className="flex h-48 items-end gap-1.5 sm:gap-3" role="img" aria-label={t.trophies.decadeAria} dir="ltr">
        {data.map((d, i) => (
          <div
            key={d.decade}
            className="group relative flex h-full flex-1 flex-col items-center justify-end"
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
          >
            <span className={`mb-1.5 text-xs tabular-nums transition-colors ${hover === i ? "text-white" : "text-muted"}`}>{d.count || ""}</span>
            <div
              className={`w-full max-w-12 rounded-t-[4px] transition-colors ${hover === i ? "bg-red-glow" : "bg-red-wac"}`}
              style={{ height: `${(d.count / max) * 100}%`, minHeight: d.count ? 4 : 0 }}
            />
            <span className="mt-2 text-[11px] text-muted">
              <span className="hidden sm:inline">{t.common.decade(d.decade)}</span>
              <span className="sm:hidden">’{String(d.decade).slice(2)}</span>
            </span>
          </div>
        ))}
      </div>
    </figure>
  );
}
