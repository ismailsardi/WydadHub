/**
 * WydadHub mark: a W cut through by a C. The W's middle peak reads as an A,
 * and the C's arc crossing it makes the A's bar, so the mark spells WAC.
 * Original design, not the club's crest.
 */
export function LogoMark({ className = "h-9 w-9", bg = "#0b0b0d" }: { className?: string; bg?: string }) {
  const c = "M39.07 30.57 A11 11 0 1 0 39.07 47.43";
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={bg} />
      <path d="M6 12 L18.5 52 L32 20 L45.5 52 L58 12" fill="none" stroke="#fff" strokeWidth="7.5" strokeLinejoin="miter" strokeMiterlimit="10" />
      <path d={c} fill="none" stroke={bg} strokeWidth="8.6" />
      <path d={c} fill="none" stroke="#e0101e" strokeWidth="5" />
    </svg>
  );
}
