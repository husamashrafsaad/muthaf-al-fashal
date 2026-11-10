'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { WINGS, EXHIBITS, Exhibit } from '@/data/museumData';
import { museumAudio } from '@/lib/audioEngine';

type TakeoverChapter = 'vision' | 'collapse' | 'postmortem';

export default function MuseumShadowArchive() {
  const [selectedWingId, setSelectedWingId] = useState<string | null>(null);
  const [activeExhibitId, setActiveExhibitId] = useState<string | null>(null);
  const [activeChapter, setActiveChapter] = useState<TakeoverChapter>('vision');
  const [floodlightOn, setFloodlightOn] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({
    x: 640,
    y: 420,
  });
  const [viewport, setViewport] = useState<{ w: number; h: number }>({
    w: 1440,
    h: 900,
  });
  const [respectsMap, setRespectsMap] = useState<Record<string, number>>({});
  const [justRespected, setJustRespected] = useState<boolean>(false);

  const visibleExhibits: Exhibit[] = selectedWingId
    ? EXHIBITS.filter((e) => e.wingId === selectedWingId)
    : EXHIBITS;

  const activeIndex = activeExhibitId
    ? visibleExhibits.findIndex((e) => e.id === activeExhibitId)
    : -1;
  const activeExhibit: Exhibit | null =
    activeIndex >= 0 ? visibleExhibits[activeIndex] : null;

  const prevExhibit: Exhibit | null =
    activeIndex >= 0
      ? visibleExhibits[
          (activeIndex - 1 + visibleExhibits.length) % visibleExhibits.length
        ]
      : null;
  const nextExhibit: Exhibit | null =
    activeIndex >= 0
      ? visibleExhibits[(activeIndex + 1) % visibleExhibits.length]
      : null;

  // Initialize viewport & saved respects
  useEffect(() => {
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    setMousePos({ x: window.innerWidth * 0.5, y: window.innerHeight * 0.48 });

    const handleResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);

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

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleOpenExhibit = useCallback((id: string) => {
    museumAudio.playTick();
    setActiveExhibitId(id);
    setActiveChapter('vision');
  }, []);

  const handleCloseTakeover = useCallback(() => {
    museumAudio.playTick();
    setActiveExhibitId(null);
  }, []);

  const handleStepExhibit = useCallback(
    (target: Exhibit | null) => {
      if (!target) return;
      museumAudio.playTick();
      setActiveExhibitId(target.id);
      setActiveChapter('vision');
    },
    []
  );

  const handlePayRespect = useCallback((id: string) => {
    museumAudio.playRespectNote();
    setRespectsMap((prev) => {
      const nextVal = (prev[id] ?? 100) + 1;
      try {
        localStorage.setItem(`mof-respect-${id}`, String(nextVal));
      } catch {}
      return { ...prev, [id]: nextVal };
    });
    setJustRespected(true);
    setTimeout(() => setJustRespected(false), 600);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName))
        return;

      if (activeExhibit) {
        if (e.key === 'Escape') {
          handleCloseTakeover();
        } else if (e.key === 'ArrowRight') {
          handleStepExhibit(nextExhibit);
        } else if (e.key === 'ArrowLeft') {
          handleStepExhibit(prevExhibit);
        } else if (e.key === '1') {
          museumAudio.playTick();
          setActiveChapter('vision');
        } else if (e.key === '2') {
          museumAudio.playTick();
          setActiveChapter('collapse');
        } else if (e.key === '3') {
          museumAudio.playTick();
          setActiveChapter('postmortem');
        } else if (e.key === 'f' || e.key === 'F') {
          handlePayRespect(activeExhibit.id);
        }
      } else {
        if (e.key === ' ') {
          e.preventDefault();
          museumAudio.playTick();
          setFloodlightOn((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeExhibit,
    nextExhibit,
    prevExhibit,
    handleCloseTakeover,
    handleStepExhibit,
    handlePayRespect,
  ]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative w-screen h-screen bg-black text-white overflow-hidden select-none"
    >
      {/* Subtle 35mm A24 Film Grain Overlay */}
      <svg
        className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.04]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="a24-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#a24-film-grain)" />
      </svg>

      {/* =====================================================================
          MODE 1: INTERACTIVE FLASHLIGHT / SHADOW CANVAS (DISCOVERY STAGE)
         ===================================================================== */}
      <div
        className={`relative w-full h-full flex flex-col justify-between transition-all duration-700 ${
          activeExhibit
            ? 'scale-105 opacity-0 pointer-events-none blur-md'
            : 'scale-100 opacity-100'
        }`}
      >
        {/* Top Minimalist High-Contrast Masthead */}
        <header className="relative z-30 px-6 sm:px-12 pt-7 pb-4 flex flex-wrap items-start justify-between gap-4 pointer-events-auto">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono-code text-[11px] tracking-[0.3em] uppercase text-white/60">
                A24 ARCHIVAL EXHIBITION
              </span>
              <span className="h-[1px] w-8 bg-white/30" />
              <span className="font-mono-code text-[11px] tracking-[0.25em] uppercase text-white">
                08 ARTIFACTS
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-white uppercase mt-1 leading-none">
              MUSEUM OF FAILURE
            </h1>
          </div>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-3 font-mono-code text-[11px] tracking-[0.2em] uppercase">
            <button
              onClick={() => {
                museumAudio.playTick();
                setFloodlightOn((prev) => !prev);
              }}
              className={`cursor-pointer px-4 py-2.5 border transition-all ${
                floodlightOn
                  ? 'bg-white text-black border-white font-semibold'
                  : 'bg-black/80 text-white border-white/30 hover:border-white'
              }`}
            >
              {floodlightOn ? 'FLOODLIGHT: ON [SPACE]' : 'FLASHLIGHT MODE [SPACE]'}
            </button>

            <button
              onClick={() => {
                const next = museumAudio.toggleSound();
                setSoundEnabled(next);
              }}
              className={`cursor-pointer px-4 py-2.5 border transition-all ${
                soundEnabled
                  ? 'bg-white text-black border-white font-semibold'
                  : 'bg-black/80 text-white/80 border-white/30 hover:border-white hover:text-white'
              }`}
            >
              SOUND [{soundEnabled ? 'ON' : 'OFF'}]
            </button>
          </div>
        </header>

        {/* THE SHADOW FLOOR: 8 Spotlighted Still-Lifes Emerging from Darkness */}
        <main className="relative z-10 flex-1 w-full max-w-[1640px] mx-auto px-6 sm:px-12 py-2 flex items-center">
          <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
            {visibleExhibits.map((ex) => {
              // Calculate distance from mouse cursor to exhibit card center for dynamic shadow falloff
              const cardX = (ex.canvasPos.x / 100) * viewport.w;
              const cardY = (ex.canvasPos.y / 100) * viewport.h;
              const dist = Math.hypot(mousePos.x - cardX, mousePos.y - cardY);
              const proximity = Math.max(0, 1 - dist / 560);
              const illumination = floodlightOn
                ? 1
                : Math.min(1, 0.32 + proximity * 0.85);

              return (
                <div
                  key={ex.id}
                  onClick={() => handleOpenExhibit(ex.id)}
                  style={{
                    opacity: illumination,
                  }}
                  className="group relative cursor-pointer flex flex-col justify-end h-[32vh] sm:h-[36vh] overflow-hidden bg-black transition-transform duration-500 hover:scale-[1.03] hover:!opacity-100"
                >
                  {/* Stark A24 Still-Life Photograph */}
                  <img
                    src={ex.image}
                    alt={ex.title}
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
                  />

                  {/* Deep Radial & Linear Dark Gradient Shades Merging Edges into Pitch Black */}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 42%, rgba(0,0,0,0) 18%, rgba(0,0,0,0.68) 64%, #000000 95%), linear-gradient(180deg, #000000 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0.4) 58%, #000000 96%)',
                    }}
                  />

                  {/* Top Number & Year Stamp */}
                  <div className="absolute top-3 left-4 right-4 flex items-center justify-between font-mono-code text-[11px] tracking-[0.25em] uppercase text-white/75 z-10">
                    <span className="text-white font-semibold">NO. {ex.number}</span>
                    <span>{ex.year}</span>
                  </div>

                  {/* Bottom High-Contrast Exhibit Label */}
                  <div className="relative z-10 p-4 pt-12 space-y-1.5">
                    <div className="font-mono-code text-[10px] tracking-[0.22em] uppercase text-white/60">
                      {ex.wingTitle}
                    </div>
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-tight tracking-tight group-hover:underline decoration-1 underline-offset-4">
                      {ex.title}
                    </h2>
                    <div className="pt-1 flex items-center justify-between font-mono-code text-[11px] tracking-[0.14em] text-white/85">
                      <span>{ex.metrics.capital}</span>
                      <span className="text-white/50 group-hover:text-white transition-colors">
                        INSPECT →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>

        {/* Global Interactive Flashlight Shadow Veil (Follows Cursor in Flashlight Mode) */}
        {!floodlightOn && (
          <div
            className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-300"
            style={{
              background: `radial-gradient(540px circle at ${mousePos.x}px ${mousePos.y}px, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 48%, rgba(0,0,0,0.88) 100%)`,
            }}
          />
        )}

        {/* Bottom Spatial Wing Radar & Navigation Dock */}
        <footer className="relative z-30 px-6 sm:px-12 pb-6 pt-3 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 bg-black/90 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-mono-code text-[11px] tracking-[0.2em] uppercase">
            <span className="text-white/45 mr-2 hidden xl:inline">FILTER WING:</span>
            <button
              onClick={() => {
                museumAudio.playTick();
                setSelectedWingId(null);
              }}
              className={`cursor-pointer px-3.5 py-2 border transition-all ${
                selectedWingId === null
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-black text-white/70 border-white/20 hover:border-white hover:text-white'
              }`}
            >
              ALL [08]
            </button>
            {WINGS.map((w) => {
              const isSelected = selectedWingId === w.id;
              return (
                <button
                  key={w.id}
                  onClick={() => {
                    museumAudio.playTick();
                    setSelectedWingId(isSelected ? null : w.id);
                  }}
                  className={`cursor-pointer px-3.5 py-2 border transition-all ${
                    isSelected
                      ? 'bg-white text-black border-white font-bold'
                      : 'bg-black text-white/70 border-white/20 hover:border-white hover:text-white'
                  }`}
                >
                  {w.code}. {w.title}
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-4 font-mono-code text-[11px] tracking-[0.2em] text-white/60 uppercase">
            <span>SELECT ANY ARTIFACT FOR FULL-SCREEN SHADE TAKEOVER</span>
          </div>
        </footer>
      </div>

      {/* =====================================================================
          MODE 2: FULL-SCREEN SHADE TAKEOVER (100vw × 100vh)
          Occupies the entire screen while everything around it dissolves into
          deep dark gradient shades.
         ===================================================================== */}
      {activeExhibit && (
        <div className="fixed inset-0 z-40 w-screen h-screen bg-black overflow-hidden flex flex-col justify-between animate-fadeIn">
          {/* FULL-SCREEN SPOTLIGHT ARTWORK EMERGING FROM PITCH DARKNESS */}
          <div className="absolute inset-0 w-full h-full pointer-events-none">
            <div className="relative w-full lg:w-[60%] h-full">
              <img
                key={activeExhibit.image}
                src={activeExhibit.image}
                alt={activeExhibit.title}
                className="w-full h-full object-cover object-center scale-105 transition-all duration-700"
              />
              {/* Heavy Directional & Radial Dark Gradient Shades swallowing the edges */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 44% 48%, rgba(0,0,0,0) 15%, rgba(0,0,0,0.65) 55%, #000000 84%), linear-gradient(90deg, #000000 0%, rgba(0,0,0,0.15) 18%, rgba(0,0,0,0.15) 55%, rgba(0,0,0,0.92) 82%, #000000 100%), linear-gradient(180deg, #000000 0%, rgba(0,0,0,0.1) 18%, rgba(0,0,0,0.15) 78%, #000000 100%)',
                }}
              />
            </div>
          </div>

          {/* PERIPHERAL LEFT SHADOW STEPPER (Previous Failure Lurking in the Dark) */}
          {prevExhibit && (
            <button
              onClick={() => handleStepExhibit(prevExhibit)}
              title={`Previous: ${prevExhibit.title}`}
              className="hidden xl:flex fixed left-0 top-1/2 -translate-y-1/2 z-50 h-64 w-20 items-center justify-start pl-4 bg-gradient-to-r from-black via-black/70 to-transparent opacity-50 hover:opacity-100 hover:w-56 transition-all duration-300 group cursor-pointer text-left"
            >
              <div className="space-y-1">
                <div className="font-mono-code text-[10px] tracking-[0.25em] text-white/60 uppercase">
                  ← PREV [{prevExhibit.number}]
                </div>
                <div className="hidden group-hover:block font-display text-sm font-bold text-white leading-snug pr-4">
                  {prevExhibit.title}
                </div>
              </div>
            </button>
          )}

          {/* PERIPHERAL RIGHT SHADOW STEPPER (Next Failure Lurking in the Dark) */}
          {nextExhibit && (
            <button
              onClick={() => handleStepExhibit(nextExhibit)}
              title={`Next: ${nextExhibit.title}`}
              className="hidden xl:flex fixed right-0 top-1/2 -translate-y-1/2 z-50 h-64 w-20 items-center justify-end pr-4 bg-gradient-to-l from-black via-black/70 to-transparent opacity-50 hover:opacity-100 hover:w-56 transition-all duration-300 group cursor-pointer text-right"
            >
              <div className="space-y-1">
                <div className="font-mono-code text-[10px] tracking-[0.25em] text-white/60 uppercase">
                  NEXT [{nextExhibit.number}] →
                </div>
                <div className="hidden group-hover:block font-display text-sm font-bold text-white leading-snug pl-4">
                  {nextExhibit.title}
                </div>
              </div>
            </button>
          )}

          {/* TOP FULL-SCREEN HUD BAR */}
          <div className="relative z-30 w-full px-6 sm:px-14 pt-7 pb-4 flex items-center justify-between bg-gradient-to-b from-black via-black/80 to-transparent">
            <div className="flex items-center gap-4 font-mono-code text-xs tracking-[0.26em] uppercase">
              <span className="px-2.5 py-1 bg-white text-black font-bold">
                ARTIFACT {activeExhibit.number} / 0{visibleExhibits.length}
              </span>
              <span className="text-white/75 hidden sm:inline">
                {activeExhibit.wingTitle}
              </span>
              <span className="text-white/40">// {activeExhibit.year}</span>
            </div>

            <button
              onClick={handleCloseTakeover}
              className="cursor-pointer px-5 py-2.5 bg-white text-black font-mono-code text-xs font-bold tracking-[0.22em] uppercase hover:bg-white/85 transition-colors"
            >
              RETURN TO SHADOW MAP [ESC]
            </button>
          </div>

          {/* CENTER FULL-SCREEN DOSSIER CONTENT */}
          <div className="relative z-30 flex-1 w-full max-w-[1560px] mx-auto px-6 sm:px-14 grid grid-cols-1 lg:grid-cols-12 items-center overflow-y-auto custom-scroll">
            {/* Left 5 Columns: Clear Spotlight Viewport over the Photograph */}
            <div className="hidden lg:flex lg:col-span-5 h-full items-end pb-12 pointer-events-none">
              <div className="bg-black/80 backdrop-blur-md border-l-2 border-white pl-4 py-2">
                <div className="font-mono-code text-[10px] tracking-[0.25em] uppercase text-white/60">
                  STILL-LIFE ARCHIVE // NO. {activeExhibit.number}
                </div>
                <div className="font-serif-editorial italic text-lg text-white">
                  &ldquo;{activeExhibit.subtitle}&rdquo;
                </div>
              </div>
            </div>

            {/* Right 7 Columns: High-Contrast Multi-Chapter Dossier Emerging from Dark Shade */}
            <div className="lg:col-span-7 py-6 lg:pl-10 space-y-7">
              {/* Monumental High-Contrast Title & Subtitle */}
              <div className="space-y-2">
                <h2 className="font-display text-4xl sm:text-6xl xl:text-[4.25rem] font-extrabold text-white tracking-[-0.03em] leading-[0.95] uppercase">
                  {activeExhibit.title}
                </h2>
                <p className="font-serif-editorial italic text-xl sm:text-2xl text-white/85 font-normal">
                  {activeExhibit.subtitle}
                </p>
              </div>

              {/* 4 High-Contrast Hard Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-white/25 py-4 gap-4 font-mono-code">
                <div>
                  <div className="text-[10px] tracking-[0.22em] text-white/55 uppercase">
                    CAPITAL BURNT
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-white mt-0.5">
                    {activeExhibit.metrics.capital}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.22em] text-white/55 uppercase">
                    DURATION
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-white mt-0.5">
                    {activeExhibit.metrics.duration}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.22em] text-white/55 uppercase">
                    PEAK SCALE
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-white mt-0.5">
                    {activeExhibit.metrics.scale}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.22em] text-white/55 uppercase">
                    FINAL OUTCOME
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-red-400 mt-0.5">
                    {activeExhibit.metrics.outcome}
                  </div>
                </div>
              </div>

              {/* 3-CHAPTER INTERACTIVE LAYER SWITCHER */}
              <div className="flex flex-wrap items-center gap-2 font-mono-code text-xs tracking-[0.2em] uppercase">
                <button
                  onClick={() => {
                    museumAudio.playTick();
                    setActiveChapter('vision');
                  }}
                  className={`cursor-pointer px-4 py-2.5 border transition-all ${
                    activeChapter === 'vision'
                      ? 'bg-white text-black border-white font-bold'
                      : 'bg-black/70 text-white/70 border-white/25 hover:border-white hover:text-white'
                  }`}
                >
                  01 // THE VISION
                </button>
                <button
                  onClick={() => {
                    museumAudio.playTick();
                    setActiveChapter('collapse');
                  }}
                  className={`cursor-pointer px-4 py-2.5 border transition-all ${
                    activeChapter === 'collapse'
                      ? 'bg-white text-black border-white font-bold'
                      : 'bg-black/70 text-white/70 border-white/25 hover:border-white hover:text-white'
                  }`}
                >
                  02 // THE COLLAPSE
                </button>
                <button
                  onClick={() => {
                    museumAudio.playTick();
                    setActiveChapter('postmortem');
                  }}
                  className={`cursor-pointer px-4 py-2.5 border transition-all ${
                    activeChapter === 'postmortem'
                      ? 'bg-white text-black border-white font-bold'
                      : 'bg-black/70 text-white/70 border-white/25 hover:border-white hover:text-white'
                  }`}
                >
                  03 // POST-MORTEM & ARTIFACT
                </button>
              </div>

              {/* ===============================================================
                  CHAPTER 01: THE VISION (Thesis, Architecture, Ambition)
                 =============================================================== */}
              {activeChapter === 'vision' && (
                <div className="space-y-6 bg-black/75 backdrop-blur-md p-6 border border-white/20">
                  <div>
                    <div className="font-mono-code text-[10px] tracking-[0.25em] text-white/55 uppercase mb-2">
                      THE ORIGINAL HYPOTHESIS
                    </div>
                    <p className="font-sans-clean text-base sm:text-lg text-white leading-relaxed">
                      {activeExhibit.vision.thesis}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/15">
                    <div>
                      <div className="font-mono-code text-[10px] tracking-[0.25em] text-white/55 uppercase mb-1.5">
                        ENGINEERED ARCHITECTURE
                      </div>
                      <p className="font-sans-clean text-sm text-white/85 leading-relaxed">
                        {activeExhibit.vision.architecture}
                      </p>
                    </div>
                    <div>
                      <div className="font-mono-code text-[10px] tracking-[0.25em] text-white/55 uppercase mb-1.5">
                        INTENDED AMBITION
                      </div>
                      <p className="font-sans-clean text-sm text-white/85 leading-relaxed">
                        {activeExhibit.vision.ambition}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ===============================================================
                  CHAPTER 02: THE COLLAPSE (Point of Failure & Incident Timeline)
                 =============================================================== */}
              {activeChapter === 'collapse' && (
                <div className="space-y-5 bg-black/75 backdrop-blur-md p-6 border border-white/20">
                  <div className="border-l-4 border-red-500 pl-4 py-1">
                    <div className="font-mono-code text-[10px] tracking-[0.25em] text-red-400 uppercase">
                      PRIMARY POINT OF FAILURE
                    </div>
                    <p className="font-sans-clean text-base font-medium text-white mt-1 leading-relaxed">
                      {activeExhibit.collapse.pointOfFailure}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/15">
                    {activeExhibit.collapse.timeline.map((step, i) => (
                      <div
                        key={i}
                        className="p-3.5 border border-white/15 bg-white/[0.03] space-y-1"
                      >
                        <div className="flex items-center justify-between font-mono-code text-[11px] tracking-[0.18em]">
                          <span className="text-white font-bold">{step.event}</span>
                          <span className="text-white/55">{step.time}</span>
                        </div>
                        <p className="font-sans-clean text-xs sm:text-sm text-white/80 leading-relaxed">
                          {step.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ===============================================================
                  CHAPTER 03: POST-MORTEM & SURVIVING ARTIFACT
                 =============================================================== */}
              {activeChapter === 'postmortem' && (
                <div className="space-y-5 bg-black/75 backdrop-blur-md p-6 border border-white/20">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <div className="font-mono-code text-[10px] tracking-[0.25em] text-white/55 uppercase mb-1">
                        WHAT REMAINS TODAY
                      </div>
                      <p className="font-sans-clean text-sm text-white/90 leading-relaxed">
                        {activeExhibit.postMortem.whatRemains}
                      </p>
                    </div>
                    <div>
                      <div className="font-mono-code text-[10px] tracking-[0.25em] text-white/55 uppercase mb-1">
                        ENDURING TAKEAWAY
                      </div>
                      <p className="font-serif-editorial italic text-base sm:text-lg text-white leading-relaxed">
                        &ldquo;{activeExhibit.postMortem.lesson}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/15">
                    <div className="font-mono-code text-[10px] tracking-[0.22em] text-white/60 uppercase mb-2">
                      ARCHIVAL EVIDENCE // {activeExhibit.postMortem.artifactTitle}
                    </div>
                    <pre className="p-4 bg-black border border-white/25 font-mono-code text-xs text-white/90 overflow-x-auto leading-relaxed">
                      {activeExhibit.postMortem.artifactLog}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* BOTTOM FULL-SCREEN NAVIGATION & RESPECTS BAR */}
          <div className="relative z-30 w-full px-6 sm:px-14 py-5 border-t border-white/15 bg-black/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-4 font-mono-code text-xs tracking-[0.2em] uppercase">
            <div className="flex items-center gap-4">
              <button
                onClick={() => handlePayRespect(activeExhibit.id)}
                className={`cursor-pointer px-5 py-2.5 border transition-all flex items-center gap-3 ${
                  justRespected
                    ? 'bg-white text-black border-white font-bold'
                    : 'bg-black text-white border-white/40 hover:border-white'
                }`}
              >
                <span>PAY RESPECTS [F]</span>
                <span className="px-2 py-0.5 bg-white/15 text-white font-bold">
                  {respectsMap[activeExhibit.id] ?? activeExhibit.initialRespects}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => handleStepExhibit(prevExhibit)}
                className="cursor-pointer px-4 py-2.5 border border-white/25 text-white/80 hover:border-white hover:text-white transition-colors"
              >
                ← PREV [{prevExhibit?.number}]
              </button>
              <button
                onClick={() => handleStepExhibit(nextExhibit)}
                className="cursor-pointer px-4 py-2.5 bg-white text-black font-bold hover:bg-white/85 transition-colors"
              >
                NEXT ARTIFACT [{nextExhibit?.number}] →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
