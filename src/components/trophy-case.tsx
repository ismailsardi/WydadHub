"use client";

import Link from "next/link";
import { useLocale } from "@/i18n/locale-context";
import type { Competition, Title } from "@/lib/types";
import { seasonSlug } from "@/lib/stats";
import { TrophyIcon } from "./trophy-icons";

/** One lit display case: spotlight, trophy on a glass shelf, brass plaque, and the winning seasons. */
export function TrophyCase({
  competition,
  titles,
  seasonLabels,
  compact = false,
  linkToPage = true,
}: {
  competition: Competition;
  titles: Title[];
  seasonLabels?: Set<string>;
  compact?: boolean;
  /** Make the trophy and plaque a link to the trophy's own (shareable) page. */
  linkToPage?: boolean;
}) {
  const { t, href } = useLocale();
  const won = [...titles].sort((a, b) => a.year - b.year);
  const notes = [...new Set(won.map((t) => t.note).filter((n): n is string => !!n))];
  const mark = (note?: string | null) => (note ? "*".repeat(notes.indexOf(note) + 1) : "");
  const page = href(`/trophies/${competition.slug}`);

  const display = (
    <>
      <div className={`relative flex flex-col items-center px-4 ${compact ? "pt-6" : "pt-8"}`}>
        <div className="relative transition-transform duration-500 group-hover:-translate-y-1.5">
          <TrophyIcon
            competition={competition.slug}
            label={competition.name}
            className={compact ? "h-24 w-auto drop-shadow-[0_10px_20px_rgba(232,182,76,0.15)]" : "h-32 w-auto drop-shadow-[0_12px_24px_rgba(232,182,76,0.18)] sm:h-36"}
          />
          {won.length > 1 && (
            <span
              className="absolute -end-5 top-1 grid h-9 min-w-9 place-items-center rounded-full border border-gold/50 bg-ink px-1.5 font-display text-base font-bold text-gold shadow-lg"
              dir="ltr"
            >
              ×{won.length}
            </span>
          )}
        </div>
        {/* glass shelf */}
        <div className="mt-1 h-1.5 w-4/5 rounded-full bg-gradient-to-r from-transparent via-white/25 to-transparent" aria-hidden="true" />
        <div className="h-4 w-3/5 bg-gradient-to-b from-white/[0.06] to-transparent blur-sm" aria-hidden="true" />
      </div>
      <div className="relative px-4 text-center">
        <div className="mx-auto w-fit rounded-md border border-gold/30 bg-gradient-to-b from-[#3a2b12] to-[#24190a] px-3 py-1.5 shadow-inner">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-[#f3d58a] sm:text-base">{competition.name}</h3>
        </div>
        <p className="mt-2 text-xs text-muted">{t.trophies.titleCount(won.length)}</p>
      </div>
    </>
  );

  return (
    <article
      id={competition.slug}
      className="group relative flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-[#17171c] to-[#0e0e12]"
    >
      {/* spotlight */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-70 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(60% 70% at 50% 0%, rgba(255,236,190,0.16), transparent 70%)" }}
        aria-hidden="true"
      />
      {linkToPage ? (
        <Link href={page} className="focus-ring relative block rounded-2xl" aria-label={`${competition.name}: ${t.trophies.titleCount(won.length)}`}>
          {display}
        </Link>
      ) : (
        display
      )}
      <div className="relative flex flex-1 flex-col px-4 pb-5 text-center">
        {!compact && (
          <>
            <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
              {won.map((t) => {
                const chip = (
                  <span title={t.note ?? undefined} className="inline-block rounded-md border border-line bg-white/[0.03] px-2 py-0.5 text-xs tabular-nums text-soft" dir="ltr">
                    {t.season}
                    {t.note && <span className="text-gold">{mark(t.note)}</span>}
                  </span>
                );
                return (
                  <li key={t.season}>
                    {seasonLabels?.has(t.season) ? (
                      <Link href={href(`/seasons/${seasonSlug(t.season)}`)} className="focus-ring block rounded-md hover:[&>span]:border-white/25 hover:[&>span]:text-white">
                        {chip}
                      </Link>
                    ) : (
                      chip
                    )}
                  </li>
                );
              })}
            </ul>
            {(notes.length > 0 || competition.note) && (
              <div className="mt-3 space-y-0.5 text-[11px] text-muted">
                {competition.note && <p>{competition.note}</p>}
                {notes.map((n) => (
                  <p key={n}>
                    <span className="text-gold">{mark(n)}</span> {n}
                  </p>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}
