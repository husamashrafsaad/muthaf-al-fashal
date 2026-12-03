/**
 * Core independent visual identity elements for متحف الفشل:
 * 1. BaghdadiStarMark — unframed 8-pointed Baghdadi star with 8 radiating light ticks.
 * 2. WitnessStarGlyph — compact unframed star marker replacing generic Sparkles.
 */

export function BaghdadiStarMark({
  size = 48,
  variant = "solid",
  lit = true,
  tone = "lapis",
  showRays = true,
  className = "",
}: {
  size?: number;
  variant?: "solid" | "outline" | "witness";
  lit?: boolean;
  tone?: "lapis" | "light";
  showRays?: boolean;
  className?: string;
}) {
  const isWitness = variant === "witness";
  const active = isWitness ? lit : true;

  const fillPrimary =
    tone === "light"
      ? active
        ? "#F8FAFC"
        : "none"
      : active
        ? "#12294D"
        : "none";

  const fillSecondary =
    tone === "light"
      ? active
        ? "#D9E4F5"
        : "none"
      : active
        ? "#1F4785"
        : "none";

  const strokeColor =
    tone === "light"
      ? active
        ? "#F8FAFC"
        : "#D9E4F5"
      : active
        ? "#12294D"
        : "#333D4D";

  const centerDotColor =
    tone === "light"
      ? active
        ? "#12294D"
        : "#D9E4F5"
      : active
        ? "#D9E4F5"
        : "#5D687A";

  const rayStroke =
    tone === "light"
      ? active
        ? "#D9E4F5"
        : "rgba(217, 228, 245, 0.45)"
      : active
        ? "#1F4785"
        : "rgba(15, 20, 28, 0.34)";

  // Two overlapping 26x26 squares centered at (32, 32), one rotated 45deg -> exact 8-pointed Baghdadi octagram
  // Cardinal vertices reach +-18.38 from center; diagonal corners sit at (+-13, +-13).
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`shrink-0 transition-all duration-500 ${className}`}
      aria-hidden="true"
    >
      {/* 8 Independent Radiating Skylight Ticks (zero enclosing frame) */}
      {showRays && (
        <g
          stroke={rayStroke}
          strokeWidth={active ? "1.65" : "1.25"}
          strokeLinecap="square"
          className="transition-all duration-500"
        >
          {/* Cardinal */}
          <line x1="32" y1="4" x2="32" y2={active ? "9.5" : "8"} />
          <line x1="32" y1={active ? "54.5" : "56"} x2="32" y2="60" />
          <line x1="4" y1="32" x2={active ? "9.5" : "8"} y2="32" />
          <line x1={active ? "54.5" : "56"} y1="32" x2="60" y2="32" />
          {/* Diagonal */}
          <line x1="12.2" y1="12.2" x2={active ? "16.4" : "15.2"} y2={active ? "16.4" : "15.2"} />
          <line x1="51.8" y1="12.2" x2={active ? "47.6" : "48.8"} y2={active ? "16.4" : "15.2"} />
          <line x1="12.2" y1="51.8" x2={active ? "16.4" : "15.2"} y2={active ? "47.6" : "48.8"} />
          <line x1="51.8" y1="51.8" x2={active ? "47.6" : "48.8"} y2={active ? "47.6" : "48.8"} />
        </g>
      )}

      {/* Subtle carved octagram body */}
      {variant === "outline" && !isWitness ? (
        <>
          <rect
            x="20"
            y="20"
            width="24"
            height="24"
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <rect
            x="20"
            y="20"
            width="24"
            height="24"
            transform="rotate(45 32 32)"
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <polygon
            points="32,26 38,32 32,38 26,32"
            stroke={strokeColor}
            strokeWidth="1.2"
          />
        </>
      ) : (
        <>
          <rect
            x="20"
            y="20"
            width="24"
            height="24"
            fill={fillPrimary}
            stroke={strokeColor}
            strokeWidth={active ? "1.1" : "1.45"}
            className="transition-colors duration-500"
          />
          <rect
            x="20"
            y="20"
            width="24"
            height="24"
            transform="rotate(45 32 32)"
            fill={fillSecondary}
            fillOpacity={active ? "0.88" : "0"}
            stroke={strokeColor}
            strokeWidth={active ? "1.1" : "1.45"}
            className="transition-colors duration-500"
          />
          {/* Inner Baghdadi diamond facet */}
          <polygon
            points="32,26.2 37.8,32 32,37.8 26.2,32"
            fill={active ? centerDotColor : "none"}
            stroke={active ? "none" : strokeColor}
            strokeWidth="1.15"
            className="transition-all duration-500"
          />
        </>
      )}
    </svg>
  );
}

/**
 * Compact unframed 8-pointed star glyph replacing Lucide Sparkles across counters & cards.
 */
export function WitnessStarGlyph({
  lit = true,
  className = "h-4 w-4 text-[#12294D]",
}: {
  lit?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1.35" strokeLinecap="square" strokeOpacity={lit ? 0.9 : 0.45}>
        <line x1="12" y1="1.5" x2="12" y2="3.8" />
        <line x1="12" y1="20.2" x2="12" y2="22.5" />
        <line x1="1.5" y1="12" x2="3.8" y2="12" />
        <line x1="20.2" y1="12" x2="22.5" y2="12" />
      </g>
      <rect
        x="7"
        y="7"
        width="10"
        height="10"
        fill={lit ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <rect
        x="7"
        y="7"
        width="10"
        height="10"
        transform="rotate(45 12 12)"
        fill={lit ? "currentColor" : "none"}
        fillOpacity={lit ? "0.75" : "0"}
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}
