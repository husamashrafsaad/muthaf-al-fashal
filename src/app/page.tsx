'use client';

import React, { useState, useEffect, useRef } from 'react';
import { WINGS, EXHIBITS, Exhibit } from '@/data/museumData';
import { ArtDecoPlate } from '@/components/ArtDecoPlate';
import { museumAudio } from '@/lib/audioEngine';

export default function MuseumOfFailurePage() {
  const [selectedWingId, setSelectedWingId] = useState<string | null>(null);
  const [isCinemaZone, setIsCinemaZone] = useState<boolean>(false);
  const [activeExhibitIndex, setActiveExhibitIndex] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [respectsMap, setRespectsMap] = useState<Record<string, number>>({});
  const [recentRespectId, setRecentRespectId] = useState<string | null>(null);

  const screeningRoomRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  const filteredExhibits: Exhibit[] = selectedWingId
    ? EXHIBITS.filter((e) => e.wingId === selectedWingId)
    : EXHIBITS;

  // Load saved respects from localStorage
  useEffect(() => {
    const initial: Record<string, number> = {};
    EXHIBITS.forEach((ex) => {
      try {
        const saved = localStorage.getItem(`mof-respect-${ex.id}`);
        initial[ex.id] = saved ? parseInt(saved, 10) : ex.initialRespects;
      } catch {
        initial[ex.id] = ex.initialRespects;
      }
    });
    setRespectsMap(initial);
  }, []);

  // Track scroll position to toggle header contrast between Paper (#F4F1EA) and Cinema (#080807)
  useEffect(() => {
    const handleScroll = () => {
      if (screeningRoomRef.current) {
        const rect = screeningRoomRef.current.getBoundingClientRect();
        setIsCinemaZone(rect.top <= 72);
      }

      // Determine which exhibit chapter is currently centered in viewport
      chapterRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= window.innerHeight * 0.5 && r.bottom >= window.innerHeight * 0.5) {
          setActiveExhibitIndex(idx);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [filteredExhibits.length]);

  // Keyboard navigation: F to pay respects on active chapter, Up/Down arrows for chapters in Cinema zone
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if ((e.key === 'f' || e.key === 'F') && isCinemaZone) {
        const currentEx = filteredExhibits[activeExhibitIndex];
        if (currentEx) {
          handlePayRespect(currentEx.id);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handlePayRespect = (exhibitId: string) => {
    museumAudio.playRespectNote();
    setRespectsMap((prev) => {
      const nextVal = (prev[exhibitId] ?? 100) + 1;
      try {
        localStorage.setItem(`mof-respect-${exhibitId}`, String(nextVal));
      } catch {}
      return { ...prev, [exhibitId]: nextVal };
    });
    setRecentRespectId(exhibitId);
    setTimeout(() => setRecentRespectId(null), 600);
  };

  const scrollToChapter = (index: number) => {
    museumAudio.playTick();
    const target = chapterRefs.current[index];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToIndexTop = () => {
    museumAudio.playTick();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSound = () => {
    const next = museumAudio.toggleSound();
    setSoundEnabled(next);
  };

  return (
    <div className="relative min-h-screen">
      {/* 35mm Film & Archival Paper Grain Overlay */}
      <svg
        className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.04]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="a24-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#a24-grain)" />
      </svg>

      {/* =====================================================================
          STICKY ARCHITECTURAL HEADER BAR (Adapts from Paper to Cinema Black)
         ===================================================================== */}
      <header
        className={`sticky top-0 z-40 w-full transition-colors duration-300 border-b ${
          isCinemaZone
            ? 'bg-[#080807]/95 text-[#F4F1EA] border-[#F4F1EA]/15'
            : 'bg-[#F4F1EA]/95 text-[#121210] border-[#121210]/20'
        } backdrop-blur-sm`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 h-14 flex items-center justify-between text-[11px] font-mono-archival tracking-[0.22em] uppercase">
          {/* Brand Monogram */}
          <button
            onClick={scrollToIndexTop}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <polygon
                points="10,1 19,10 10,19 1,10"
                stroke="#C5A059"
                strokeWidth="1.4"
              />
              <circle cx="10" cy="10" r="2.5" fill="#C5A059" />
            </svg>
            <span className="font-medium tracking-[0.26em]">MUSEUM OF FAILURE</span>
            <span className="hidden lg:inline opacity-45">// ARCHIVE 2022–2024</span>
          </button>

          {/* Roman Numeral Wing Filter Links */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => {
                museumAudio.playTick();
                setSelectedWingId(null);
              }}
              className={`cursor-pointer transition-opacity ${
                selectedWingId === null
                  ? 'text-[#C5A059] font-medium'
                  : 'opacity-55 hover:opacity-100'
              }`}
            >
              ALL [{EXHIBITS.length}]
            </button>
            {WINGS.map((w) => (
              <button
                key={w.id}
                onClick={() => {
                  museumAudio.playTick();
                  setSelectedWingId(w.id === selectedWingId ? null : w.id);
                }}
                className={`cursor-pointer transition-opacity ${
                  selectedWingId === w.id
                    ? 'text-[#C5A059] font-medium'
                    : 'opacity-55 hover:opacity-100'
                }`}
                title={w.name}
              >
                {w.roman}. {w.name.split(' ')[0]}
              </button>
            ))}
          </nav>

          {/* Right Controls: Screening Room Jump & Minimalist Sound Toggle */}
          <div className="flex items-center gap-5">
            {isCinemaZone ? (
              <span className="hidden sm:inline text-[#C5A059]">
                PLATE {filteredExhibits[activeExhibitIndex]?.roman || 'I'} /{' '}
                {filteredExhibits.length}
              </span>
            ) : (
              <button
                onClick={() => scrollToChapter(0)}
                className="hidden sm:inline cursor-pointer opacity-70 hover:opacity-100 hover:text-[#C5A059] transition-colors"
              >
                SCREENING ROOM [↓]
              </button>
            )}

            <button
              onClick={handleToggleSound}
              className="cursor-pointer px-2.5 py-1 border border-current/25 hover:border-[#C5A059] transition-colors text-[10px] tracking-[0.2em]"
            >
              SOUND [{soundEnabled ? 'ON' : 'OFF'}]
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          ACT I: WARM ARCHIVAL PAPER INDEX (#F4F1EA)
         ===================================================================== */}
      <section className="bg-[#F4F1EA] text-[#121210] border-b border-[#121210]">
        <div className="max-w-[1440px] mx-auto">
          {/* Top Monumental Masthead Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#121210]/20">
            {/* Left 7 Columns: Editorial Typography */}
            <div className="lg:col-span-7 p-6 sm:p-12 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#121210]/20">
              <div className="space-y-6">
                <div className="flex items-center justify-between font-mono-archival text-[11px] tracking-[0.25em] uppercase text-[#5C5A54]">
                  <span>CATALOGUE RAISONNÉ // PERMANENT COLLECTION</span>
                  <span>VOL. IV</span>
                </div>

                {/* Stepped Art Deco Ornamental Rule */}
                <div className="flex items-center gap-2">
                  <div className="h-[1px] flex-1 bg-[#121210]/25" />
                  <div className="w-2 h-2 rotate-45 border border-[#9A7836]" />
                  <div className="h-[1px] w-12 bg-[#9A7836]" />
                </div>

                <div className="pt-2">
                  <h1 className="font-deco-display text-5xl sm:text-7xl xl:text-[5.4rem] font-bold uppercase tracking-[-0.03em] leading-[0.92] text-[#121210]">
                    MUSEUM
                  </h1>
                  <div className="flex items-baseline gap-4 mt-1">
                    <span className="font-serif-editorial italic font-light text-5xl sm:text-7xl xl:text-[5.5rem] leading-[0.95] text-[#9A7836]">
                      of Failure
                    </span>
                    <span className="font-mono-archival text-xs tracking-[0.25em] uppercase text-[#5C5A54]">
                      [EST. MMXXIV]
                    </span>
                  </div>
                </div>

                <p className="font-serif-editorial text-xl sm:text-2xl text-[#121210]/80 font-normal leading-relaxed max-w-xl pt-4">
                  An archival index of unfinished architectures, miscalculated
                  hypotheses, and quiet departures. Preserved without mockery as
                  geometric studies in human ambition.
                </p>
              </div>

              {/* Bottom Archival Spec Strip */}
              <div className="pt-12 mt-12 border-t border-[#121210]/20 grid grid-cols-3 gap-4 font-mono-archival">
                <div>
                  <div className="text-[10px] tracking-[0.22em] text-[#5C5A54] uppercase">
                    CURATED WINGS
                  </div>
                  <div className="text-xl sm:text-2xl font-normal text-[#121210] mt-1">
                    05
                  </div>
                </div>
                <div className="border-l border-[#121210]/20 pl-4">
                  <div className="text-[10px] tracking-[0.22em] text-[#5C5A54] uppercase">
                    ARCHIVAL PLATES
                  </div>
                  <div className="text-xl sm:text-2xl font-normal text-[#121210] mt-1">
                    08
                  </div>
                </div>
                <div className="border-l border-[#121210]/20 pl-4">
                  <div className="text-[10px] tracking-[0.22em] text-[#5C5A54] uppercase">
                    ACTIVE USERS
                  </div>
                  <div className="text-xl sm:text-2xl font-normal text-[#C83E2B] mt-1">
                    00
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Art Deco Master Emblem SVG */}
            <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col items-center justify-between bg-[#EFECE4]">
              <div className="w-full flex items-center justify-between font-mono-archival text-[10px] tracking-[0.24em] text-[#5C5A54] uppercase">
                <span>FIG. 00 — FRONTISPIECE</span>
                <span>SCALE 1:1</span>
              </div>

              <div className="w-full max-w-[340px] my-6">
                <svg
                  viewBox="0 0 400 440"
                  className="w-full h-auto"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Stepped Art Deco Arch Frame */}
                  <path
                    d="M 40 410 L 40 160 L 65 160 L 65 120 L 95 120 L 95 85 L 305 85 L 305 120 L 335 120 L 335 160 L 360 160 L 360 410 Z"
                    stroke="#121210"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M 52 398 L 52 170 L 77 170 L 77 132 L 107 132 L 107 97 L 293 97 L 293 132 L 323 132 L 323 170 L 348 170 L 348 398 Z"
                    stroke="#9A7836"
                    strokeWidth="0.9"
                  />
                  {/* Radiating Sunburst Lines from Center (200, 260) */}
                  {Array.from({ length: 24 }, (_, i) => {
                    const angle = (i * 15 * Math.PI) / 180;
                    return (
                      <line
                        key={i}
                        x1="200"
                        y1="260"
                        x2={200 + 130 * Math.cos(angle)}
                        y2={260 + 130 * Math.sin(angle)}
                        stroke={i % 2 === 0 ? '#9A7836' : '#121210'}
                        strokeOpacity={i % 2 === 0 ? '0.45' : '0.18'}
                        strokeWidth="0.8"
                      />
                    );
                  })}
                  {/* Rotating Astrolabe Ring */}
                  <g className="animate-deco-spin" style={{ transformOrigin: '200px 260px' }}>
                    <circle cx="200" cy="260" r="105" stroke="#121210" strokeWidth="1" />
                    <rect
                      x="126"
                      y="186"
                      width="148"
                      height="148"
                      stroke="#9A7836"
                      strokeWidth="0.9"
                    />
                    <rect
                      x="126"
                      y="186"
                      width="148"
                      height="148"
                      transform="rotate(45 200 260)"
                      stroke="#121210"
                      strokeWidth="0.75"
                    />
                  </g>
                  {/* Stepped Monolith Pyramid at Base */}
                  <polygon
                    points="200,195 130,398 270,398"
                    fill="#F4F1EA"
                    stroke="#121210"
                    strokeWidth="1.4"
                  />
                  <line x1="200" y1="45" x2="200" y2="398" stroke="#C83E2B" strokeWidth="1.2" />
                  <circle cx="200" cy="195" r="5" fill="#C83E2B" />
                </svg>
              </div>

              <button
                onClick={() => scrollToChapter(0)}
                className="w-full py-3.5 border border-[#121210] hover:bg-[#121210] hover:text-[#F4F1EA] transition-colors font-mono-archival text-[11px] tracking-[0.26em] uppercase cursor-pointer"
              >
                ENTER SCREENING ROOM [↓]
              </button>
            </div>
          </div>

          {/* =================================================================
              WING DIRECTORY BAR (5 Architectural Columns on Paper)
             ================================================================= */}
          <div className="border-b border-[#121210]/20">
            <div className="px-6 sm:px-12 py-4 border-b border-[#121210]/15 flex items-center justify-between font-mono-archival text-[10px] tracking-[0.24em] uppercase text-[#5C5A54]">
              <span>SECTION I — CURATED WINGS</span>
              {selectedWingId && (
                <button
                  onClick={() => setSelectedWingId(null)}
                  className="text-[#C83E2B] underline cursor-pointer"
                >
                  RESET FILTER [SHOW ALL 08]
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#121210]/20">
              {WINGS.map((wing) => {
                const isSelected = selectedWingId === wing.id;
                const count = EXHIBITS.filter((e) => e.wingId === wing.id).length;
                return (
                  <button
                    key={wing.id}
                    onClick={() => {
                      museumAudio.playTick();
                      setSelectedWingId(isSelected ? null : wing.id);
                    }}
                    className={`p-6 text-left transition-colors cursor-pointer flex flex-col justify-between min-h-[168px] ${
                      isSelected
                        ? 'bg-[#121210] text-[#F4F1EA]'
                        : 'hover:bg-[#EAE5DA] text-[#121210]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono-archival text-[10px] tracking-[0.24em]">
                      <span className={isSelected ? 'text-[#C5A059]' : 'text-[#9A7836]'}>
                        WING {wing.roman}
                      </span>
                      <span className="opacity-60">0{count} PLATES</span>
                    </div>

                    <div className="my-3">
                      <h2 className="font-serif-editorial text-2xl font-normal tracking-tight">
                        {wing.name}
                      </h2>
                      <p
                        className={`text-xs font-serif-editorial italic mt-1 leading-relaxed ${
                          isSelected ? 'text-[#F4F1EA]/75' : 'text-[#5C5A54]'
                        }`}
                      >
                        {wing.subtitle}
                      </p>
                    </div>

                    <div className="font-mono-archival text-[9px] tracking-[0.22em] uppercase opacity-60">
                      {isSelected ? '[ ACTIVE FILTER ]' : 'FILTER CATALOG →'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* =================================================================
              CATALOG PLATE INDEX GRID (Exposed 1px Hairline Print Matrix)
             ================================================================= */}
          <div>
            <div className="px-6 sm:px-12 py-4 border-b border-[#121210]/15 flex items-center justify-between font-mono-archival text-[10px] tracking-[0.24em] uppercase text-[#5C5A54]">
              <span>SECTION II — ARCHIVAL PLATE INDEX</span>
              <span>CLICK ANY PLATE TO INSPECT IN SCREENING ROOM</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#121210]/20">
              {filteredExhibits.map((ex, idx) => (
                <div
                  key={ex.id}
                  onClick={() => scrollToChapter(idx)}
                  className="group cursor-pointer p-6 flex flex-col justify-between border-b border-[#121210]/20 hover:bg-[#EAE5DA]/80 transition-colors"
                >
                  {/* Top Catalog Row */}
                  <div className="flex items-center justify-between font-mono-archival text-[10px] tracking-[0.22em] text-[#5C5A54] pb-4 border-b border-[#121210]/15">
                    <span className="text-[#121210] font-medium">{ex.catalogNo}</span>
                    <span>{ex.year}</span>
                  </div>

                  {/* Miniature Paper Art Deco Plate */}
                  <div className="my-6 h-64 flex items-center justify-center overflow-hidden transition-transform duration-500 group-hover:scale-[1.03]">
                    <ArtDecoPlate
                      geometry={ex.geometry}
                      catalogNo={ex.catalogNo}
                      roman={ex.roman}
                      mode="paper"
                    />
                  </div>

                  {/* Plate Title & 3 Archival Spec Figures */}
                  <div className="space-y-3 pt-4 border-t border-[#121210]/15">
                    <div className="font-mono-archival text-[9px] tracking-[0.22em] uppercase text-[#9A7836]">
                      {ex.wingName}
                    </div>
                    <h3 className="font-serif-editorial text-2xl font-normal text-[#121210] leading-snug group-hover:text-[#9A7836] transition-colors">
                      {ex.title}
                    </h3>
                    <p className="font-serif-editorial italic text-sm text-[#5C5A54] line-clamp-2">
                      {ex.subtitle}
                    </p>

                    <div className="pt-3 grid grid-cols-3 gap-2 border-t border-[#121210]/15 font-mono-archival text-[9px] tracking-[0.14em] uppercase">
                      <div>
                        <div className="text-[#5C5A54]">TIME</div>
                        <div className="text-[#121210] font-medium mt-0.5">
                          {ex.specs.duration}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#5C5A54]">COST</div>
                        <div className="text-[#121210] font-medium mt-0.5">
                          {ex.specs.expenditure}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#5C5A54]">OUTCOME</div>
                        <div className="text-[#C83E2B] font-medium mt-0.5 truncate">
                          {ex.specs.outcome}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT II: PITCH-BLACK CINEMA SCREENING ROOM (#080807)
         ===================================================================== */}
      <div ref={screeningRoomRef} className="bg-[#080807] text-[#F4F1EA]">
        {/* Theatrical A24 Title-Card Threshold Divider */}
        <div className="border-b border-[#F4F1EA]/15 py-16 px-6 sm:px-12 text-center">
          <div className="max-w-xl mx-auto space-y-3">
            <div className="font-mono-archival text-[10px] tracking-[0.35em] text-[#C5A059] uppercase">
              ACT II // FULL-SCALE PLATES
            </div>
            <h2 className="font-deco-display text-2xl sm:text-3xl tracking-[0.18em] uppercase font-normal text-[#F4F1EA]">
              THE SCREENING ROOM
            </h2>
            <div className="flex items-center justify-center gap-3 pt-2">
              <div className="h-[1px] w-16 bg-[#C5A059]/40" />
              <div className="w-1.5 h-1.5 rotate-45 bg-[#C5A059]" />
              <div className="h-[1px] w-16 bg-[#C5A059]/40" />
            </div>
          </div>
        </div>

        {/* Full-Viewport (100vh) A24 + Art Deco Exhibit Chapters */}
        {filteredExhibits.map((exhibit, index) => {
          const respectCount = respectsMap[exhibit.id] ?? exhibit.initialRespects;
          const isJustRespected = recentRespectId === exhibit.id;

          return (
            <article
              key={exhibit.id}
              ref={(el) => {
                chapterRefs.current[index] = el;
              }}
              className="min-h-screen w-full border-b border-[#F4F1EA]/12 flex items-center"
            >
              <div className="max-w-[1440px] mx-auto w-full px-6 sm:px-12 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                {/* Left 6 Columns: Monumental Kinetic Art Deco SVG Plate */}
                <div className="lg:col-span-6 flex items-center justify-center">
                  <div className="w-full max-w-[500px]">
                    <ArtDecoPlate
                      geometry={exhibit.geometry}
                      catalogNo={exhibit.catalogNo}
                      roman={exhibit.roman}
                      mode="cinema"
                    />
                  </div>
                </div>

                {/* Right 6 Columns: Stripped-Down Humble A24 Archival Spec */}
                <div className="lg:col-span-6 space-y-10">
                  {/* Top Archival Classification Line */}
                  <div className="space-y-3 border-b border-[#F4F1EA]/15 pb-6">
                    <div className="flex items-center justify-between font-mono-archival text-[11px] tracking-[0.28em] uppercase text-[#C5A059]">
                      <span>
                        {exhibit.catalogNo} // PLATE {exhibit.roman}
                      </span>
                      <span className="text-[#F4F1EA]/50">{exhibit.year}</span>
                    </div>

                    <div className="font-mono-archival text-[10px] tracking-[0.24em] uppercase text-[#F4F1EA]/45">
                      WING: {exhibit.wingName}
                    </div>
                  </div>

                  {/* Monumental Title & Quiet Subtitle */}
                  <div className="space-y-3">
                    <h3 className="font-serif-editorial text-4xl sm:text-6xl font-light tracking-tight leading-[1.04] text-[#F4F1EA]">
                      {exhibit.title}
                    </h3>
                    <p className="font-serif-editorial italic text-xl sm:text-2xl text-[#C5A059] font-light">
                      {exhibit.subtitle}
                    </p>
                  </div>

                  {/* Quiet 2-Line Archival Note */}
                  <p className="font-serif-editorial text-lg sm:text-xl text-[#F4F1EA]/75 font-light leading-relaxed max-w-xl">
                    {exhibit.reflection}
                  </p>

                  {/* 3 Clean Spec Figures in Exposed Hairline Grid */}
                  <div className="grid grid-cols-3 border-y border-[#F4F1EA]/20 divide-x divide-[#F4F1EA]/20 py-5 font-mono-archival">
                    <div className="pr-4">
                      <div className="text-[10px] tracking-[0.24em] text-[#F4F1EA]/45 uppercase">
                        DURATION
                      </div>
                      <div className="text-base sm:text-xl text-[#F4F1EA] mt-1.5">
                        {exhibit.specs.duration}
                      </div>
                    </div>

                    <div className="px-4">
                      <div className="text-[10px] tracking-[0.24em] text-[#F4F1EA]/45 uppercase">
                        EXPENDITURE
                      </div>
                      <div className="text-base sm:text-xl text-[#C5A059] mt-1.5">
                        {exhibit.specs.expenditure}
                      </div>
                    </div>

                    <div className="pl-4">
                      <div className="text-[10px] tracking-[0.24em] text-[#F4F1EA]/45 uppercase">
                        OUTCOME
                      </div>
                      <div className="text-base sm:text-xl text-[#C83E2B] mt-1.5">
                        {exhibit.specs.outcome}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Bar: Subtle Monochrome Respects Mark & Chapter Stepper */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4 font-mono-archival text-[11px] tracking-[0.22em] uppercase">
                    <button
                      onClick={() => handlePayRespect(exhibit.id)}
                      className={`cursor-pointer px-5 py-3 border transition-all flex items-center gap-4 ${
                        isJustRespected
                          ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#F4F1EA]'
                          : 'border-[#F4F1EA]/25 text-[#F4F1EA]/80 hover:border-[#C5A059] hover:text-[#F4F1EA]'
                      }`}
                    >
                      <span>PAY RESPECTS [F]</span>
                      <span className="text-[#C5A059]">{respectCount}</span>
                    </button>

                    <div className="flex items-center gap-4 text-[#F4F1EA]/55">
                      {index > 0 && (
                        <button
                          onClick={() => scrollToChapter(index - 1)}
                          className="cursor-pointer hover:text-[#C5A059] transition-colors"
                        >
                          [↑ PREV]
                        </button>
                      )}
                      {index < filteredExhibits.length - 1 ? (
                        <button
                          onClick={() => scrollToChapter(index + 1)}
                          className="cursor-pointer hover:text-[#C5A059] transition-colors"
                        >
                          [NEXT PLATE ↓]
                        </button>
                      ) : (
                        <button
                          onClick={scrollToIndexTop}
                          className="cursor-pointer hover:text-[#C5A059] transition-colors"
                        >
                          [RETURN TO INDEX ↑]
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        {/* ===================================================================
            MINIMALIST ARCHIVAL COLOPHON & SUBMISSION NOTE
           =================================================================== */}
        <footer className="max-w-[1440px] mx-auto px-6 sm:px-12 py-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8 font-mono-archival text-[11px] tracking-[0.22em] uppercase text-[#F4F1EA]/50">
          <div className="space-y-2">
            <div className="text-[#F4F1EA]">MUSEUM OF FAILURE // ARCHIVAL REGISTRY</div>
            <div>ALL WORKS CATALOGUED IN GOOD FAITH.</div>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="mailto:archive@museumoffailure.org?subject=Archival%20Submission"
              className="px-5 py-3 border border-[#F4F1EA]/25 text-[#F4F1EA] hover:border-[#C5A059] hover:text-[#C5A059] transition-colors"
            >
              SUBMIT AN ATTEMPT [MAILTO]
            </a>
            <button
              onClick={scrollToIndexTop}
              className="cursor-pointer hover:text-[#C5A059] transition-colors"
            >
              TOP [↑]
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
