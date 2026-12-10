import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden border-b border-line">
      <div className="grain absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="absolute -end-24 -top-24 h-72 w-72 rounded-full bg-red-wac/20 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-glow">{eyebrow}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold uppercase tracking-tight sm:text-6xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-base text-soft sm:text-lg">{children}</div>}
      </div>
    </div>
  );
}

export function Section({ title, action, children, id }: { title: string; action?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold uppercase tracking-tight sm:text-3xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="focus-ring group shrink-0 rounded text-sm font-medium text-soft hover:text-white">
      {children}{" "}
      <span className="inline-block transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
        <span className="flip-rtl">→</span>
      </span>
    </Link>
  );
}

export function StatTile({ value, label, detail, accent = false }: { value: string | number; label: string; detail?: string; accent?: boolean }) {
  return (
    <div className={`card relative overflow-hidden p-5 ${accent ? "border-red-wac/40" : ""}`}>
      {accent && <div className="absolute inset-x-0 top-0 h-1 bg-red-wac" aria-hidden="true" />}
      <div className="font-display text-5xl font-semibold leading-none tabular-nums">{value}</div>
      <div className="mt-3 text-sm font-medium text-white">{label}</div>
      {detail && <div className="mt-1 text-xs text-muted">{detail}</div>}
    </div>
  );
}

export function SourceNote({ children }: { children: ReactNode }) {
  return <p className="mt-4 text-xs text-muted">{children}</p>;
}

export function Badge({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "red" | "gold" }) {
  const tones = {
    default: "border-line bg-white/[0.04] text-soft",
    red: "border-red-wac/40 bg-red-wac/10 text-red-glow",
    gold: "border-gold/40 bg-gold/10 text-gold",
  };
  return <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}
