import type { SculptureKey } from "@/lib/constants";

export function SculptureEmblem({
  sculptureKey,
  className = "w-11 h-11",
}: {
  sculptureKey: SculptureKey | string;
  className?: string;
}) {
  switch (sculptureKey) {
    case "arch-plinth":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          {/* Stepped circular amphitheater stylobate & sanctuary threshold */}
          <path
            d="M7.5 40.6h33M10 38.2h28M12.5 35.8h23"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path d="M16 35.8c2.2 0.8 13.8 0.8 16 0" stroke="currentColor" strokeWidth="1" />
          {/* Tall rhythmic colonnade framing open sanctuary center */}
          <path
            d="M13.5 35.8V23M17 35.8V23M20.2 35.8V23M27.8 35.8V23M31 35.8V23M34.5 35.8V23"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {/* Sculpted circular entablature drum & recessed frieze */}
          <path d="M12 23h24M11.5 20.6h25" stroke="currentColor" strokeWidth="1.2" />
          <path d="M13 21.8h22" stroke="currentColor" strokeWidth="1" />
          {/* Soaring open-ribbed dome ribs & concentric meridian tension rings */}
          <path
            d="M12.8 20.6c0-5.4 3-8.6 7.2-10M35.2 20.6c0-5.4-3-8.6-7.2-10"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M17 20.6c0-4.6 1.8-7.8 4.8-9.8M31 20.6c0-4.6-1.8-7.8-4.8-9.8"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M13.6 16.3c3.4 0.9 17.4 0.9 20.8 0M16.2 13.1c2.7 0.7 12.9 0.7 15.6 0"
            stroke="currentColor"
            strokeWidth="1"
          />
          {/* Open gilded oculus, miniature lantern turret & Baghdadi star finial */}
          <ellipse cx="24" cy="10.4" rx="4.2" ry="1.3" stroke="currentColor" strokeWidth="1.2" />
          <path d="M21.2 10.1l1.2-2.8h3.2l1.2 2.8" stroke="currentColor" strokeWidth="1.1" />
          <path
            d="M24 7.3V4.4M22.7 5.8h2.6M23.1 4.9l1.8 1.8M24.9 4.9l-1.8 1.8"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          {/* Central sanctuary pedestal, ascending octagonal vision spire & sunbeam */}
          <path d="M21.5 35.8V34h5v1.8" stroke="currentColor" strokeWidth="1.2" />
          <path d="M24 23.6l1.7 3.2-.6 5.6h-2.2l-.6-5.6Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M24 12.2v9.6" stroke="currentColor" strokeWidth="1" strokeDasharray="1.4 2" />
        </svg>
      );

    case "gathering-circle":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          {/* Pavilion colonnade & council circle */}
          <circle cx="24" cy="24" r="15.5" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="24" cy="24" r="8.2" stroke="currentColor" strokeWidth="1.2" />
          {/* Glowing central lantern */}
          <circle cx="24" cy="24" r="3" stroke="currentColor" strokeWidth="1.2" />
          <path d="M24 19v1.8M24 27.2V29M19 24h1.8M27.2 24H29" stroke="currentColor" strokeWidth="1.2" />
          {/* Six symmetrical seats */}
          <circle cx="24" cy="11.8" r="1.7" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="24" cy="36.2" r="1.7" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="13.4" cy="17.9" r="1.7" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="34.6" cy="17.9" r="1.7" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="13.4" cy="30.1" r="1.7" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="34.6" cy="30.1" r="1.7" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );

    case "open-manuscript":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          {/* Rahle base */}
          <path d="M14 39l10-4.8L34 39" stroke="currentColor" strokeWidth="1.2" />
          {/* Complete symmetrical open gilded codex */}
          <path
            d="M24 18.5v16.2M24 18.5c-4.5-3.2-10-3-15-.6v16.4c5-2.4 10.5-2.6 15 0.4M24 18.5c4.5-3.2 10-3 15-.6v16.4c-5-2.4-10.5-2.6-15 0.4"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {/* Illuminated dual pages */}
          <path d="M12.5 22.5h7.5M12.5 26.5h7M28 22.5h7.5M28.5 26.5h7" stroke="currentColor" strokeWidth="1.2" />
          {/* Orbiting brass calligraphy crescent & quill crest */}
          <path d="M17.5 11.8a7.5 7.5 0 0 0 13 0" stroke="currentColor" strokeWidth="1.2" />
          <path d="M24 6.5l2 4.2-2 3.2-2-3.2Z" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );

    case "draped-frame":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          {/* Stepped plinth */}
          <path d="M9 39h30" stroke="currentColor" strokeWidth="1.2" />
          {/* Triptych portal & side wings */}
          <rect x="16" y="10" width="16" height="26" stroke="currentColor" strokeWidth="1.2" />
          <path d="M16 12.5l-6 2.5v18.5l6 2.5M32 12.5l6 2.5v18.5l-6 2.5" stroke="currentColor" strokeWidth="1.2" />
          {/* Eight-pointed Baghdadi star relief */}
          <rect x="20.2" y="19.2" width="7.6" height="7.6" stroke="currentColor" strokeWidth="1.2" />
          <rect
            x="20.2"
            y="19.2"
            width="7.6"
            height="7.6"
            transform="rotate(45 24 23)"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="24" cy="23" r="1.4" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );

    case "compass-hourglass":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          {/* Fluted pedestal column */}
          <path d="M14 40h20M18 37.5h12M21 37.5v-7.5M27 37.5v-7.5M19 30h10" stroke="currentColor" strokeWidth="1.2" />
          {/* Celestial armillary rings */}
          <circle cx="24" cy="18.5" r="11.5" stroke="currentColor" strokeWidth="1.2" />
          <ellipse cx="24" cy="18.5" rx="11.5" ry="4.5" transform="rotate(-22 24 18.5)" stroke="currentColor" strokeWidth="1.2" />
          <ellipse cx="24" cy="18.5" rx="4.5" ry="11.5" transform="rotate(-22 24 18.5)" stroke="currentColor" strokeWidth="1.2" />
          {/* Tilted axis & central lapis globe */}
          <path d="M15.5 27l17-17" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="24" cy="18.5" r="2.8" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );

    case "ceramic-vessel":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          {/* Stepped plinth */}
          <path d="M12 39h24M15 36.5h18" stroke="currentColor" strokeWidth="1.2" />
          {/* Complete wheel-thrown Baghdadi amphora */}
          <path
            d="M18.5 12.5h11l-1.5 4.2c3.8 3.2 4.6 9.8 1.8 16.3l-1.3 3.5h-9l-1.3-3.5c-2.8-6.5-2-13.1 1.8-16.3Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {/* Sculpted twin handles */}
          <path
            d="M19.2 15.5c-3.8 0-4.8 4.2-2.2 7.5M28.8 15.5c3.8 0 4.8 4.2 2.2 7.5"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {/* Gleaming brass collars & floating crown halo */}
          <path d="M16.5 24.5h15M20 17h8" stroke="currentColor" strokeWidth="1.2" />
          <ellipse cx="24" cy="9.2" rx="7.5" ry="2.2" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );

    case "folio-nib":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          {/* Pedestal & stacked bound editions */}
          <path d="M10 39h28" stroke="currentColor" strokeWidth="1.2" />
          <rect x="13" y="32" width="22" height="4.5" rx="0.8" stroke="currentColor" strokeWidth="1.2" />
          <rect x="14.5" y="27.5" width="19" height="4.5" rx="0.8" stroke="currentColor" strokeWidth="1.2" />
          {/* Upright ceremonial fountain nib inside orbiting halo */}
          <circle cx="24" cy="17.5" r="9.5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
          <path d="M24 9.5l4.2 8.5-2 6h-4.4l-2-6Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M24 9.5v6.5" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="24" cy="17.4" r="1" fill="currentColor" />
        </svg>
      );

    case "stained-glass-ray":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          {/* Stepped chevron sanctuary base */}
          <path d="M10.5 40.5h27M13.5 38h21" stroke="currentColor" strokeWidth="1.2" />
          {/* Outer Gothic pointed arch & inner recessed lancet rib */}
          <path
            d="M13 38V22c0-7.2 4.6-13.2 11-17.2 6.4 4 11 10 11 17.2v16"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M16.4 38V22.5c0-5.4 3.2-10 7.6-13 4.4 3 7.6 7.6 7.6 13V38"
            stroke="currentColor"
            strokeWidth="1"
          />
          {/* Concentric rose-oculus halo */}
          <circle cx="24" cy="18.5" r="6.2" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="24" cy="18.5" r="3.8" stroke="currentColor" strokeWidth="1" />
          {/* Head & serene vertical drapery pleats */}
          <circle cx="24" cy="18.5" r="1.8" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M20.2 38l1.6-13.5h4.4L27.8 38M24 24.5V38"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
      );

    case "folded-zine":
    default:
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          {/* Pedestal */}
          <path d="M11 38.5h26" stroke="currentColor" strokeWidth="1.2" />
          {/* Unfurled radiant fan of broadsheet wings */}
          <path d="M24 34L10 21l4.5-4L24 30M24 34l14-13-4.5-4L24 30" stroke="currentColor" strokeWidth="1.2" />
          <path d="M24 34L16 14l4.8-2L24 27.5M24 34l8-20-4.8-2L24 27.5" stroke="currentColor" strokeWidth="1.2" />
          <path d="M21.5 10.5h5L24 27.5Z" stroke="currentColor" strokeWidth="1.2" />
          {/* Central brass sun medallion */}
          <circle cx="24" cy="29.5" r="3.6" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="24" cy="29.5" r="1.2" fill="currentColor" />
        </svg>
      );
  }
}
