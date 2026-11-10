'use client';

import React from 'react';
import { DecoGeometryType } from '@/data/museumData';

interface ArtDecoPlateProps {
  geometry: DecoGeometryType;
  catalogNo: string;
  roman: string;
  mode?: 'cinema' | 'paper';
}

export const ArtDecoPlate: React.FC<ArtDecoPlateProps> = ({
  geometry,
  catalogNo,
  roman,
  mode = 'cinema',
}) => {
  const isPaper = mode === 'paper';
  const strokePrimary = isPaper ? '#121210' : '#F4F1EA';
  const strokeGold = isPaper ? '#9A7836' : '#C5A059';
  const strokeMuted = isPaper ? 'rgba(18,18,16,0.22)' : 'rgba(244,241,234,0.18)';
  const strokeFaint = isPaper ? 'rgba(18,18,16,0.1)' : 'rgba(197,160,89,0.14)';
  const accentVermilion = '#C83E2B';
  const bgFill = isPaper ? '#F4F1EA' : '#080807';

  // Generate 72 degree tick marks for astrolabe / sunburst dials
  const ticks72 = Array.from({ length: 72 }, (_, i) => i * 5);
  const rays36 = Array.from({ length: 36 }, (_, i) => i * 10);

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none">
      <svg
        viewBox="0 0 600 760"
        className="w-full h-full max-h-[76vh]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Fine Art Deco Linear Hatching Pattern */}
          <pattern
            id={`deco-hatch-${geometry}-${mode}`}
            width="6"
            height="6"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke={strokeGold}
              strokeWidth="0.7"
              strokeOpacity="0.45"
            />
          </pattern>

          <pattern
            id={`deco-v-hatch-${geometry}-${mode}`}
            width="4"
            height="4"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="4"
              stroke={strokePrimary}
              strokeWidth="0.6"
              strokeOpacity="0.3"
            />
          </pattern>

          <radialGradient id={`deco-glow-${geometry}-${mode}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={strokeGold} stopOpacity={isPaper ? '0.12' : '0.18'} />
            <stop offset="70%" stopColor={strokeGold} stopOpacity="0.03" />
            <stop offset="100%" stopColor={strokeGold} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* OUTER STEPPED ART DECO ARCHITECTURAL FRAME */}
        <rect
          x="16"
          y="16"
          width="568"
          height="728"
          stroke={strokeMuted}
          strokeWidth="1"
        />
        {/* Stepped Ziggurat Corner Frame */}
        <path
          d="M 44 28 L 556 28 L 556 44 L 572 44 L 572 716 L 556 716 L 556 732 L 44 732 L 44 716 L 28 716 L 28 44 L 44 44 Z"
          stroke={strokeGold}
          strokeWidth="1.2"
        />
        <path
          d="M 54 38 L 546 38 L 546 54 L 562 54 L 562 706 L 546 706 L 546 722 L 54 722 L 54 706 L 38 706 L 38 54 L 54 54 Z"
          stroke={strokeFaint}
          strokeWidth="0.75"
        />

        {/* Corner Art Deco Chevrons */}
        <path d="M 28 68 L 52 68 L 52 28" stroke={strokeGold} strokeWidth="0.9" />
        <path d="M 572 68 L 548 68 L 548 28" stroke={strokeGold} strokeWidth="0.9" />
        <path d="M 28 692 L 52 692 L 52 732" stroke={strokeGold} strokeWidth="0.9" />
        <path d="M 572 692 L 548 692 L 548 732" stroke={strokeGold} strokeWidth="0.9" />

        {/* Central Meridian & Datum Hairlines */}
        <line x1="300" y1="28" x2="300" y2="732" stroke={strokeFaint} strokeWidth="0.75" strokeDasharray="3 6" />
        <line x1="28" y1="360" x2="572" y2="360" stroke={strokeFaint} strokeWidth="0.75" strokeDasharray="3 6" />

        {/* Ambient Center Radial Glow */}
        <circle cx="300" cy="360" r="240" fill={`url(#deco-glow-${geometry}-${mode})`} />

        {/* Top Plate Inscription */}
        <text
          x="64"
          y="58"
          fill={strokeGold}
          fontSize="10"
          letterSpacing="0.28em"
          className="font-mono-archival"
        >
          {catalogNo}
        </text>
        <text
          x="536"
          y="58"
          textAnchor="end"
          fill={strokeMuted}
          fontSize="10"
          letterSpacing="0.28em"
          className="font-mono-archival"
        >
          PLATE {roman}
        </text>

        {/* ============================================================
            PLATE I: OUROBOROS SUNBURST (Recursive Billing Meridian)
           ============================================================ */}
        {geometry === 'ouroboros-sunburst' && (
          <g>
            {/* Radiating Art Deco Sunburst Rays */}
            <g className="animate-deco-spin" style={{ transformOrigin: '300px 360px' }}>
              {rays36.map((deg) => (
                <line
                  key={deg}
                  x1="300"
                  y1="360"
                  x2={300 + 215 * Math.cos((deg * Math.PI) / 180)}
                  y2={360 + 215 * Math.sin((deg * Math.PI) / 180)}
                  stroke={deg % 30 === 0 ? strokeGold : strokeFaint}
                  strokeWidth={deg % 30 === 0 ? '1.1' : '0.6'}
                />
              ))}
            </g>

            {/* Outer Graduated Astrolabe Dial */}
            <circle cx="300" cy="360" r="215" stroke={strokeGold} strokeWidth="1.2" />
            <circle cx="300" cy="360" r="198" stroke={strokePrimary} strokeWidth="0.75" />

            <g className="animate-deco-spin-reverse" style={{ transformOrigin: '300px 360px' }}>
              {ticks72.map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const r1 = deg % 15 === 0 ? 186 : 192;
                const r2 = 198;
                return (
                  <line
                    key={deg}
                    x1={300 + r1 * Math.cos(rad)}
                    y1={360 + r1 * Math.sin(rad)}
                    x2={300 + r2 * Math.cos(rad)}
                    y2={360 + r2 * Math.sin(rad)}
                    stroke={deg % 45 === 0 ? accentVermilion : strokeGold}
                    strokeWidth={deg % 15 === 0 ? '1.2' : '0.6'}
                  />
                );
              })}
              {/* Inscribed Octagram Square 1 */}
              <rect
                x="160"
                y="220"
                width="280"
                height="280"
                stroke={strokeGold}
                strokeWidth="0.9"
              />
              {/* Inscribed Octagram Square 2 (Rotated 45deg) */}
              <rect
                x="160"
                y="220"
                width="280"
                height="280"
                transform="rotate(45 300 360)"
                stroke={strokePrimary}
                strokeWidth="0.75"
              />
            </g>

            {/* Recursive Off-Center Tangent Circles (The Infinite Loop) */}
            <circle cx="300" cy="360" r="118" fill={bgFill} stroke={strokeGold} strokeWidth="1.5" />
            <circle
              cx="300"
              cy="360"
              r="112"
              fill={`url(#deco-hatch-${geometry}-${mode})`}
            />
            <circle cx="300" cy="336" r="84" fill={bgFill} stroke={strokePrimary} strokeWidth="1.1" />
            <circle cx="300" cy="316" r="56" stroke={strokeGold} strokeWidth="1.1" />
            <circle cx="300" cy="298" r="32" stroke={accentVermilion} strokeWidth="1.4" />
            <circle cx="300" cy="285" r="14" fill={accentVermilion} />

            {/* Vertical Deco Spear Needle */}
            <polygon
              points="300,90 293,170 300,158 307,170"
              fill={strokeGold}
            />
            <polygon
              points="300,630 293,550 300,562 307,550"
              fill={strokeGold}
            />
          </g>
        )}

        {/* ============================================================
            PLATE II: ZIGGURAT MONOLITH (Ziggurat for a Single Checklist)
           ============================================================ */}
        {geometry === 'ziggurat-monolith' && (
          <g>
            {/* Diagonal Metropolis Searchlight Beams from Spire */}
            <polygon
              points="300,130 70,580 155,580"
              fill={`url(#deco-hatch-${geometry}-${mode})`}
              stroke={strokeFaint}
              strokeWidth="0.6"
            />
            <polygon
              points="300,130 530,580 445,580"
              fill={`url(#deco-hatch-${geometry}-${mode})`}
              stroke={strokeFaint}
              strokeWidth="0.6"
            />

            {/* Halo Arches Behind Spire */}
            <circle cx="300" cy="230" r="140" stroke={strokeGold} strokeWidth="0.8" />
            <circle cx="300" cy="230" r="110" stroke={strokeMuted} strokeWidth="0.6" strokeDasharray="4 4" />
            <circle cx="300" cy="230" r="80" stroke={strokeGold} strokeWidth="1.1" />

            {/* Stepped Monumental Ziggurat Tiers (Massive Infrastructure) */}
            {[0, 1, 2, 3, 4, 5, 6].map((tier) => {
              const width = 60 + tier * 52;
              const y = 170 + tier * 54;
              const x = 300 - width / 2;
              return (
                <g key={tier}>
                  <rect
                    x={x}
                    y={y}
                    width={width}
                    height="54"
                    fill={bgFill}
                    stroke={tier === 0 ? strokeGold : strokePrimary}
                    strokeWidth={tier === 0 ? '1.5' : '1.1'}
                  />
                  {/* Vertical Art Deco Fluting inside each tier */}
                  {Array.from({ length: 3 + tier * 2 }, (_, k) => {
                    const lx = x + ((k + 1) * width) / (4 + tier * 2);
                    return (
                      <line
                        key={k}
                        x1={lx}
                        y1={y + 6}
                        x2={lx}
                        y2={y + 48}
                        stroke={strokeGold}
                        strokeWidth="0.7"
                        strokeOpacity="0.65"
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* Spire Crown */}
            <polygon
              points="300,95 282,170 318,170"
              fill={strokeGold}
              stroke={strokePrimary}
              strokeWidth="1"
            />

            {/* Beneath the massive monument: The Solitary Tiny Errand Dot */}
            <line x1="110" y1="585" x2="490" y2="585" stroke={strokeGold} strokeWidth="1.5" />
            <circle
              cx="300"
              cy="632"
              r="5"
              fill={accentVermilion}
              className="animate-deco-pulse"
            />
            <circle cx="300" cy="632" r="14" stroke={accentVermilion} strokeWidth="0.8" />
          </g>
        )}

        {/* ============================================================
            PLATE III: FRACTURED PENDULUM (The Tethered Heating Element)
           ============================================================ */}
        {geometry === 'fractured-pendulum' && (
          <g>
            {/* Vertical Art Deco Heating Flutes (Cold Columns) */}
            {[-140, -105, -70, -35, 0, 35, 70, 105, 140].map((offset, idx) => (
              <g key={offset}>
                <line
                  x1={300 + offset}
                  y1="120"
                  x2={300 + offset}
                  y2="345"
                  stroke={idx % 2 === 0 ? strokeGold : strokePrimary}
                  strokeWidth={idx === 4 ? '2' : '1'}
                />
                <line
                  x1={300 + offset}
                  y1="385"
                  x2={300 + offset}
                  y2="600"
                  stroke={strokeMuted}
                  strokeWidth="0.8"
                  strokeDasharray="2 5"
                />
              </g>
            ))}

            {/* Upper Stepped Arch */}
            <path
              d="M 130 345 L 130 220 A 170 170 0 0 1 470 220 L 470 345"
              stroke={strokeGold}
              strokeWidth="1.4"
            />
            <path
              d="M 150 345 L 150 225 A 150 150 0 0 1 450 225 L 450 345"
              stroke={strokePrimary}
              strokeWidth="0.8"
            />

            {/* The Severed Certificate Cutoff Line */}
            <line x1="90" y1="365" x2="510" y2="365" stroke={accentVermilion} strokeWidth="1.8" />
            <polygon points="90,365 106,358 106,372" fill={accentVermilion} />
            <polygon points="510,365 494,358 494,372" fill={accentVermilion} />

            {/* Swinging Geometric Deco Pendulum */}
            <g className="animate-deco-pendulum">
              <line x1="300" y1="120" x2="300" y2="520" stroke={strokeGold} strokeWidth="1.5" />
              <polygon
                points="300,475 268,525 300,575 332,525"
                fill={bgFill}
                stroke={strokeGold}
                strokeWidth="1.6"
              />
              <polygon
                points="300,490 280,525 300,560 320,525"
                fill={strokeGold}
              />
            </g>

            {/* Pivot Sun */}
            <circle cx="300" cy="120" r="16" fill={bgFill} stroke={strokeGold} strokeWidth="1.6" />
            <circle cx="300" cy="120" r="5" fill={strokeGold} />
          </g>
        )}

        {/* ============================================================
            PLATE IV: ECLIPSE PRISM (The Thin Veneer)
           ============================================================ */}
        {geometry === 'eclipse-prism' && (
          <g>
            {/* Outer Golden Ratio Framing Circles */}
            <circle cx="300" cy="350" r="210" stroke={strokeMuted} strokeWidth="0.8" />
            <circle
              cx="300"
              cy="350"
              r="185"
              fill={`url(#deco-hatch-${geometry}-${mode})`}
              stroke={strokeGold}
              strokeWidth="1.3"
            />

            {/* Eccentric Shifting Eclipse Void (The Upstream Giant) */}
            <circle
              cx="318"
              cy="338"
              r="142"
              fill={bgFill}
              stroke={strokePrimary}
              strokeWidth="1.4"
            />

            {/* The Thin Veneer: A Razor-Thin Gilded Crescent & Diamond */}
            <path
              d="M 190 220 L 300 105 L 410 220 L 300 595 Z"
              stroke={strokeGold}
              strokeWidth="1.2"
              fill="none"
            />
            <path
              d="M 235 240 L 300 140 L 365 240 L 300 545 Z"
              stroke={accentVermilion}
              strokeWidth="1"
              fill="none"
            />

            {/* Refracted Rays from Bottom Vertex */}
            {[-90, -60, -30, 0, 30, 60, 90].map((offset) => (
              <line
                key={offset}
                x1="300"
                y1="595"
                x2={300 + offset * 1.6}
                y2="665"
                stroke={offset === 0 ? accentVermilion : strokeGold}
                strokeWidth="0.9"
              />
            ))}

            <circle cx="300" cy="350" r="8" fill={strokeGold} />
            <circle cx="300" cy="350" r="28" stroke={strokeGold} strokeWidth="0.9" />
          </g>
        )}

        {/* ============================================================
            PLATE V: HORIZON MERIDIAN (The Fractional Archipelago)
           ============================================================ */}
        {geometry === 'horizon-meridian' && (
          <g>
            {/* High Arch Sky Sunburst */}
            <path
              d="M 110 400 A 190 190 0 0 1 490 400 Z"
              fill={`url(#deco-hatch-${geometry}-${mode})`}
              stroke={strokeGold}
              strokeWidth="1.4"
            />

            {/* Perspective Rays Converging at Horizon Vanishing Point (300, 400) */}
            {[-180, -135, -90, -45, 0, 45, 90, 135, 180].map((dx) => (
              <line
                key={dx}
                x1="300"
                y1="400"
                x2={300 + dx}
                y2="160"
                stroke={bgFill}
                strokeWidth="2.2"
              />
            ))}

            {/* Unreachable Solitary Island Monolith on the Horizon */}
            <polygon
              points="300,320 264,400 336,400"
              fill={bgFill}
              stroke={strokePrimary}
              strokeWidth="1.5"
            />
            <polygon
              points="300,320 300,400 336,400"
              fill={strokeGold}
              fillOpacity="0.4"
            />

            {/* Art Deco Graduated Maritime Wave Bands Below Horizon */}
            {Array.from({ length: 14 }, (_, i) => {
              const y = 412 + i * 16;
              const halfWidth = 190 - i * 9;
              return (
                <line
                  key={i}
                  x1={300 - halfWidth}
                  y1={y}
                  x2={300 + halfWidth}
                  y2={y}
                  stroke={i === 0 ? accentVermilion : i % 2 === 0 ? strokeGold : strokePrimary}
                  strokeWidth={i === 0 ? '1.8' : '1.1'}
                />
              );
            })}

            {/* Elongated Four-Point Art Deco Compass Star */}
            <polygon
              points="300,125 312,235 410,250 312,265 300,375 288,265 190,250 288,235"
              fill={bgFill}
              stroke={strokeGold}
              strokeWidth="1.3"
            />
            <circle cx="300" cy="250" r="6" fill={accentVermilion} />
          </g>
        )}

        {/* ============================================================
            PLATE VI: TABULA RASA GRID (Tabula Rasa at 16:59)
           ============================================================ */}
        {geometry === 'tabula-rasa-grid' && (
          <g>
            {/* 6x6 Matrix of Art Deco Rosettes — Upper Intact, Lower Erased */}
            {Array.from({ length: 6 }, (_, row) =>
              Array.from({ length: 6 }, (_, col) => {
                const cx = 135 + col * 66;
                const cy = 175 + row * 68;
                // Diagonal erasure boundary
                const isErased = row * 1.2 + col * 0.6 > 4.2;

                return (
                  <g key={`${row}-${col}`}>
                    {!isErased ? (
                      <>
                        <rect
                          x={cx - 24}
                          y={cy - 24}
                          width="48"
                          height="48"
                          stroke={strokeGold}
                          strokeWidth="1"
                        />
                        <polygon
                          points={`${cx},${cy - 20} ${cx + 20},${cy} ${cx},${cy + 20} ${cx - 20},${cy}`}
                          fill={`url(#deco-hatch-${geometry}-${mode})`}
                          stroke={strokePrimary}
                          strokeWidth="0.9"
                        />
                        <circle cx={cx} cy={cy} r="3.5" fill={strokeGold} />
                      </>
                    ) : (
                      /* Ghostly Empty Coordinate Crosshair */
                      <>
                        <line x1={cx - 5} y1={cy} x2={cx + 5} y2={cy} stroke={strokeMuted} strokeWidth="0.7" />
                        <line x1={cx} y1={cy - 5} x2={cx} y2={cy + 5} stroke={strokeMuted} strokeWidth="0.7" />
                      </>
                    )}
                  </g>
                );
              })
            )}

            {/* The Guillotine Deletion Slash */}
            <line
              x1="88"
              y1="490"
              x2="512"
              y2="245"
              stroke={accentVermilion}
              strokeWidth="2.2"
            />
            <line
              x1="88"
              y1="498"
              x2="512"
              y2="253"
              stroke={accentVermilion}
              strokeWidth="0.7"
            />
          </g>
        )}

        {/* ============================================================
            PLATE VII: METRONOME VAULT (The Consensus Dispenser)
           ============================================================ */}
        {geometry === 'metronome-vault' && (
          <g>
            {/* Upper Inverted Stepped Hopper */}
            <polygon
              points="140,140 460,140 330,330 270,330"
              fill={`url(#deco-hatch-${geometry}-${mode})`}
              stroke={strokeGold}
              strokeWidth="1.4"
            />
            <polygon
              points="175,160 425,160 320,315 280,315"
              fill={bgFill}
              stroke={strokePrimary}
              strokeWidth="1"
            />

            {/* 8 Concentric Validation Rings Blocking the Outlet */}
            {[18, 34, 50, 66, 82, 98, 114, 130].map((r, i) => (
              <circle
                key={r}
                cx="300"
                cy="475"
                r={r}
                stroke={i === 0 ? accentVermilion : i % 2 === 0 ? strokeGold : strokePrimary}
                strokeWidth={i === 0 ? '1.6' : '0.9'}
                strokeDasharray={i % 3 === 0 ? '12 6' : undefined}
              />
            ))}

            {/* Locked Gate Bar */}
            <rect x="240" y="340" width="120" height="14" fill={accentVermilion} />

            {/* Center Unreleased Grain */}
            <circle cx="300" cy="255" r="9" fill={strokeGold} className="animate-deco-float" />
          </g>
        )}

        {/* ============================================================
            PLATE VIII: BISMUTH LATTICE (Telemetry of the Table)
           ============================================================ */}
        {geometry === 'bismuth-lattice' && (
          <g>
            {/* Nested Stepped Bismuth Crystal Squares (Frank Lloyd Wright Deco) */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((step) => {
              const size = 380 - step * 44;
              const half = size / 2;
              return (
                <g key={step}>
                  <rect
                    x={300 - half}
                    y={360 - half}
                    width={size}
                    height={size}
                    stroke={step % 2 === 0 ? strokeGold : strokePrimary}
                    strokeWidth={step === 0 ? '1.5' : '1'}
                    transform={step % 2 === 1 ? 'rotate(45 300 360)' : undefined}
                  />
                </g>
              );
            })}

            {/* Three Pronged Tuning Fork Monolith in Center */}
            <path
              d="M 272 210 L 272 350 L 328 350 L 328 210 M 300 210 L 300 530"
              stroke={strokeGold}
              strokeWidth="2.4"
            />
            {/* Short-Circuit Vermilion Spark Node */}
            <polygon
              points="300,330 318,360 300,390 282,360"
              fill={accentVermilion}
            />
          </g>
        )}

        {/* Bottom Archival Registration Marks */}
        <line x1="64" y1="696" x2="536" y2="696" stroke={strokeFaint} strokeWidth="0.75" />
        <text
          x="64"
          y="714"
          fill={strokeMuted}
          fontSize="9"
          letterSpacing="0.24em"
          className="font-mono-archival"
        >
          PERMANENT ARCHIVE // FIG. {roman}
        </text>
        <text
          x="536"
          y="714"
          textAnchor="end"
          fill={strokeGold}
          fontSize="9"
          letterSpacing="0.24em"
          className="font-mono-archival"
        >
          SCALE 1:1
        </text>
      </svg>
    </div>
  );
};
