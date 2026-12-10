import { useId } from "react";

/**
 * Original, stylised trophy silhouettes. Each one is drawn to echo the general shape of the real cup
 * (big-handled league cup, lidded royal cup, plate super cup...) without copying any official artwork.
 */
export type TrophyShape =
  | "league"
  | "royal"
  | "champions"
  | "plate"
  | "goblet"
  | "globe"
  | "amphora"
  | "star"
  | "laurel"
  | "winged";

export const TROPHY_SHAPE: Record<string, TrophyShape> = {
  botola: "league",
  "throne-cup": "royal",
  "independence-cup": "laurel",
  "moroccan-super-cup": "plate",
  "moroccan-elite-cup": "winged",
  "caf-champions-league": "champions",
  "caf-cup-winners-cup": "goblet",
  "caf-super-cup": "plate",
  "afro-asian": "globe",
  "arab-champions-cup": "amphora",
  "arab-super-cup": "plate",
  "mohammed-v-cup": "royal",
  "north-african-championship": "star",
  "north-african-cup": "goblet",
  "ulna-friendship-cup": "laurel",
};

type Metal = "gold" | "silver";
export const TROPHY_METAL: Record<string, Metal> = {
  "caf-champions-league": "silver",
  "caf-super-cup": "silver",
  "arab-champions-cup": "silver",
  "afro-asian": "silver",
};

const METALS: Record<Metal, [string, string, string]> = {
  gold: ["#fff1c2", "#e8b64c", "#8a5a12"],
  silver: ["#ffffff", "#c9ced6", "#5d6470"],
};

function Base({ fill }: { fill: string }) {
  return (
    <g>
      <rect x="30" y="100" width="40" height="7" rx="1.5" fill="#2a1d10" />
      <rect x="26" y="107" width="48" height="9" rx="2" fill="#3b2914" />
      <rect x="34" y="102" width="32" height="2" rx="1" fill={fill} opacity="0.5" />
    </g>
  );
}

export function TrophyIcon({ competition, className = "h-28 w-auto", label }: { competition: string; className?: string; label?: string }) {
  const uid = useId().replace(/:/g, "");
  return <TrophySvg competition={competition} className={className} uid={uid} label={label} />;
}

/** The drawing itself, without hooks, so it can also be rendered into Open Graph images. */
export function TrophySvg({
  competition,
  className,
  uid,
  label = "Trophy",
  width,
  height,
}: {
  competition: string;
  className?: string;
  uid: string;
  label?: string;
  width?: number;
  height?: number;
}) {
  const shape = TROPHY_SHAPE[competition] ?? "goblet";
  const [hi, mid, lo] = METALS[TROPHY_METAL[competition] ?? "gold"];
  const g = `url(#m-${uid})`;
  const shine = `url(#s-${uid})`;

  const bodies: Record<TrophyShape, React.ReactNode> = {
    // Classic league cup: deep bowl, two large loop handles, tall stem.
    league: (
      <g>
        <path d="M22 24 C8 24 8 52 30 56" fill="none" stroke={g} strokeWidth="5" />
        <path d="M78 24 C92 24 92 52 70 56" fill="none" stroke={g} strokeWidth="5" />
        <path d="M24 16 H76 C76 46 66 62 50 64 C34 62 24 46 24 16 Z" fill={g} />
        <rect x="46" y="64" width="8" height="18" fill={g} />
        <path d="M36 82 H64 L68 100 H32 Z" fill={g} />
        <path d="M30 18 H40 C40 40 44 52 48 58 C36 54 30 40 30 18 Z" fill={shine} />
      </g>
    ),
    // Royal cup: lidded urn with a crown finial.
    royal: (
      <g>
        <path d="M40 6 L44 12 L50 5 L56 12 L60 6 L60 15 H40 Z" fill={g} />
        <path d="M30 26 C30 18 40 15 50 15 C60 15 70 18 70 26 Z" fill={g} />
        <path d="M26 28 H74 C74 52 64 64 50 66 C36 64 26 52 26 28 Z" fill={g} />
        <path d="M26 32 C16 32 16 48 30 50" fill="none" stroke={g} strokeWidth="4" />
        <path d="M74 32 C84 32 84 48 70 50" fill="none" stroke={g} strokeWidth="4" />
        <rect x="46" y="66" width="8" height="14" fill={g} />
        <path d="M38 80 H62 L66 100 H34 Z" fill={g} />
        <path d="M32 30 H40 C40 48 44 56 47 60 C38 56 32 46 32 30 Z" fill={shine} />
      </g>
    ),
    // Continental champions cup: tall body with wide "big ear" handles running its full height.
    champions: (
      <g>
        <path d="M30 14 C6 10 6 66 40 72" fill="none" stroke={g} strokeWidth="5.5" />
        <path d="M70 14 C94 10 94 66 60 72" fill="none" stroke={g} strokeWidth="5.5" />
        <path d="M30 10 H70 L66 58 C64 70 58 76 50 76 C42 76 36 70 34 58 Z" fill={g} />
        <path d="M44 76 H56 L58 88 H42 Z" fill={g} />
        <path d="M34 88 H66 L70 100 H30 Z" fill={g} />
        <path d="M35 12 H43 L41 58 C41 66 43 70 46 73 C40 70 38 64 38 58 Z" fill={shine} />
      </g>
    ),
    // Super cups are often plates or discs on a stand.
    plate: (
      <g>
        <circle cx="50" cy="44" r="32" fill={g} />
        <circle cx="50" cy="44" r="24" fill="none" stroke={lo} strokeOpacity="0.45" strokeWidth="2" />
        <path d="M50 30 l4 9 10 1 -7.5 7 2.2 10 -8.7-5 -8.7 5 2.2-10 -7.5-7 10-1 Z" fill={lo} fillOpacity="0.5" />
        <path d="M26 30 A28 28 0 0 1 50 16" fill="none" stroke={hi} strokeOpacity="0.8" strokeWidth="3" strokeLinecap="round" />
        <rect x="45" y="76" width="10" height="10" fill={g} />
        <path d="M36 86 H64 L68 100 H32 Z" fill={g} />
      </g>
    ),
    // Handle-less goblet.
    goblet: (
      <g>
        <path d="M26 12 H74 C74 44 64 58 50 60 C36 58 26 44 26 12 Z" fill={g} />
        <path d="M47 60 H53 L54 84 H46 Z" fill={g} />
        <ellipse cx="50" cy="88" rx="16" ry="5" fill={g} />
        <path d="M36 88 H64 L68 100 H32 Z" fill={g} />
        <path d="M32 14 H41 C41 36 44 48 47 55 C37 50 32 38 32 14 Z" fill={shine} />
      </g>
    ),
    // Intercontinental: a globe held up on a column.
    globe: (
      <g>
        <circle cx="50" cy="36" r="26" fill={g} />
        <ellipse cx="50" cy="36" rx="12" ry="26" fill="none" stroke={lo} strokeOpacity="0.5" strokeWidth="2" />
        <path d="M24 36 H76 M28 22 H72 M28 50 H72" stroke={lo} strokeOpacity="0.5" strokeWidth="2" />
        <path d="M32 24 A22 22 0 0 1 48 13" fill="none" stroke={hi} strokeWidth="3" strokeLinecap="round" />
        <path d="M40 62 C44 66 56 66 60 62 L56 84 H44 Z" fill={g} />
        <path d="M34 84 H66 L70 100 H30 Z" fill={g} />
      </g>
    ),
    // Arab club cup: slender amphora with side handles.
    amphora: (
      <g>
        <path d="M42 8 H58 L56 18 C70 24 72 46 62 60 C58 66 54 70 50 70 C46 70 42 66 38 60 C28 46 30 24 44 18 Z" fill={g} />
        <path d="M42 22 C30 22 30 40 38 44" fill="none" stroke={g} strokeWidth="4" />
        <path d="M58 22 C70 22 70 40 62 44" fill="none" stroke={g} strokeWidth="4" />
        <rect x="46" y="70" width="8" height="14" fill={g} />
        <path d="M36 84 H64 L68 100 H32 Z" fill={g} />
        <path d="M40 24 C36 36 37 50 44 62 C40 50 40 36 44 24 Z" fill={shine} />
      </g>
    ),
    // Regional championship: a star crowning a column.
    star: (
      <g>
        <path d="M50 4 l7.6 15.4 17 2.5 -12.3 12 2.9 16.9 -15.2-8 -15.2 8 2.9-16.9 -12.3-12 17-2.5 Z" fill={g} />
        <path d="M43 50 H57 L60 84 H40 Z" fill={g} />
        <path d="M45 52 H49 L48 82 H44 Z" fill={shine} />
        <path d="M34 84 H66 L70 100 H30 Z" fill={g} />
      </g>
    ),
    // Cup wrapped in laurels.
    laurel: (
      <g>
        <path d="M32 14 H68 C68 40 60 52 50 54 C40 52 32 40 32 14 Z" fill={g} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <ellipse cx={22 + i * 1.5} cy={22 + i * 12} rx="4" ry="8" transform={`rotate(-30 ${22 + i * 1.5} ${22 + i * 12})`} fill={g} />
            <ellipse cx={78 - i * 1.5} cy={22 + i * 12} rx="4" ry="8" transform={`rotate(30 ${78 - i * 1.5} ${22 + i * 12})`} fill={g} />
          </g>
        ))}
        <rect x="46" y="54" width="8" height="28" fill={g} />
        <path d="M36 82 H64 L68 100 H32 Z" fill={g} />
        <path d="M37 16 H44 C44 34 46 44 48 50 C40 44 37 34 37 16 Z" fill={shine} />
      </g>
    ),
    // Small cup with swept wings.
    winged: (
      <g>
        <path d="M34 26 C20 18 10 22 6 30 C16 28 22 32 34 40 Z" fill={g} />
        <path d="M66 26 C80 18 90 22 94 30 C84 28 78 32 66 40 Z" fill={g} />
        <path d="M32 18 H68 C68 44 60 58 50 60 C40 58 32 44 32 18 Z" fill={g} />
        <rect x="46" y="60" width="8" height="22" fill={g} />
        <path d="M36 82 H64 L68 100 H32 Z" fill={g} />
        <path d="M37 20 H44 C44 40 46 50 48 56 C40 50 37 40 37 20 Z" fill={shine} />
      </g>
    ),
  };

  return (
    <svg viewBox="0 0 100 120" className={className} width={width} height={height} role="img" aria-label={label}>
      <defs>
        <linearGradient id={`m-${uid}`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0%" stopColor={mid} />
          <stop offset="35%" stopColor={hi} />
          <stop offset="65%" stopColor={mid} />
          <stop offset="100%" stopColor={lo} />
        </linearGradient>
        <linearGradient id={`s-${uid}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {bodies[shape]}
      <Base fill={hi} />
    </svg>
  );
}
