'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Exhibit, Wing, EXHIBITS, WINGS } from '@/data/museumData';
import { ExhibitArtwork } from './ExhibitArtwork';
import { ExhibitPlaque } from './ExhibitPlaque';
import { museumAudio } from '@/lib/audioEngine';
import { 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause, 
  Grid, 
  Sparkles, 
  Compass,
  ArrowRight
} from 'lucide-react';

interface CinematicWalkthroughProps {
  initialWingId?: string;
  initialExhibitId?: string;
  onReturnToFoyer: () => void;
}

export const CinematicWalkthrough: React.FC<CinematicWalkthroughProps> = ({
  initialWingId,
  initialExhibitId,
  onReturnToFoyer,
}) => {
  const [selectedWingId, setSelectedWingId] = useState<string | null>(initialWingId || null);
  
  // Filter exhibits based on selected wing, or show all if none selected
  const activeExhibits = selectedWingId 
    ? EXHIBITS.filter(e => e.wingId === selectedWingId)
    : EXHIBITS;

  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    if (initialExhibitId) {
      const idx = activeExhibits.findIndex(e => e.id === initialExhibitId);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  const [isAutoTouring, setIsAutoTouring] = useState<boolean>(false);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);

  const currentExhibit: Exhibit = activeExhibits[currentIndex] || EXHIBITS[0];
  const currentWing: Wing | undefined = WINGS.find(w => w.id === currentExhibit.wingId);

  // Transition to next or prev exhibit with footstep sound
  const navigateTo = useCallback((newIndex: number) => {
    if (newIndex < 0 || newIndex >= activeExhibits.length) return;
    setIsTransitioning(true);
    museumAudio.playFootstep();
    museumAudio.playSpotlightClick();

    setTimeout(() => {
      setCurrentIndex(newIndex);
      setIsTransitioning(false);
    }, 280);
  }, [activeExhibits.length]);

  const handleNext = useCallback(() => {
    if (currentIndex < activeExhibits.length - 1) {
      navigateTo(currentIndex + 1);
    } else {
      // Loop back to start if auto touring
      navigateTo(0);
    }
  }, [currentIndex, activeExhibits.length, navigateTo]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      navigateTo(currentIndex - 1);
    }
  }, [currentIndex, navigateTo]);

  // Keyboard navigation: Left/Right arrows
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsAutoTouring(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev]);

  // Autoplay Tour timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isAutoTouring) {
      timer = setInterval(() => {
        handleNext();
      }, 14000);
    }
    return () => clearInterval(timer);
  }, [isAutoTouring, handleNext]);

  return (
    <div className="relative min-h-[calc(100vh-68px)] flex flex-col justify-between py-6 px-4 sm:px-8 overflow-hidden">
      {/* Dynamic Dramatic Gallery Spotlight Cone */}
      <div className="museum-spotlight absolute inset-0 pointer-events-none transition-all duration-700" />
      
      {/* Floor Marble Glow & Reflection */}
      <div className="marble-surface absolute bottom-0 inset-x-0 h-64 pointer-events-none opacity-40" />

      {/* Top Gallery Information Bar */}
      <div className="relative z-20 max-w-4xl mx-auto w-full flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-amber-500/15">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-amber-400/90 flex items-center gap-2">
            <span>{currentWing?.roomNumber || 'Grand Tour'}</span>
            <span>•</span>
            <span className="italic">{currentWing?.latinMotto || 'In Memoria Hubris'}</span>
          </div>
          <h1 className="font-serif text-xl sm:text-2xl text-stone-100 font-light tracking-wide">
            {currentWing?.name || 'All Curated Wings'}
          </h1>
        </div>

        {/* Wing Filter Dropdown & Tour Progress */}
        <div className="flex items-center gap-3">
          <select
            value={selectedWingId || 'all'}
            onChange={(e) => {
              const val = e.target.value === 'all' ? null : e.target.value;
              setSelectedWingId(val);
              setCurrentIndex(0);
              museumAudio.playFootstep();
            }}
            className="text-xs font-mono bg-stone-900 border border-amber-500/30 text-amber-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-amber-400"
          >
            <option value="all">Complete Museum Collection (8 Exhibits)</option>
            {WINGS.map(w => (
              <option key={w.id} value={w.id}>
                {w.roomNumber}: {w.name}
              </option>
            ))}
          </select>

          <div className="text-xs font-mono text-stone-400 bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-800">
            <span className="text-amber-300 font-bold">{currentIndex + 1}</span> / {activeExhibits.length}
          </div>
        </div>
      </div>

      {/* Main Pedestal & Plaque Exhibition Stage */}
      <main className="relative z-10 max-w-5xl mx-auto w-full flex flex-col items-center">
        {/* The Spotlighted Vitrine Pedestal */}
        <div 
          className={`w-full transition-all duration-300 transform ${
            isTransitioning ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'
          }`}
        >
          <ExhibitArtwork exhibit={currentExhibit} />
        </div>

        {/* Velvet Rope Stanchions (Simulated Gallery Barrier) */}
        <div className="relative w-full max-w-xl my-4 flex items-center justify-between px-6 pointer-events-none">
          {/* Left Brass Post */}
          <div className="flex flex-col items-center">
            <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-amber-600 via-amber-300 to-amber-700 shadow-md" />
            <div className="w-1.5 h-10 bg-gradient-to-b from-amber-400 to-amber-800 rounded-full" />
            <div className="w-5 h-1.5 bg-amber-600 rounded-full" />
          </div>

          {/* Velvet Braided Rope */}
          <div className="flex-1 h-1.5 velvet-rope rounded-full mx-1 opacity-80" />

          {/* Right Brass Post */}
          <div className="flex flex-col items-center">
            <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-amber-600 via-amber-300 to-amber-700 shadow-md" />
            <div className="w-1.5 h-10 bg-gradient-to-b from-amber-400 to-amber-800 rounded-full" />
            <div className="w-5 h-1.5 bg-amber-600 rounded-full" />
          </div>
        </div>

        {/* The Formal Plaque Component */}
        <div 
          className={`w-full transition-all duration-300 ${
            isTransitioning ? 'opacity-20 translate-y-2' : 'opacity-100 translate-y-0'
          }`}
        >
          <ExhibitPlaque exhibit={currentExhibit} />
        </div>
      </main>

      {/* Bottom Floating Navigation Controls */}
      <footer className="sticky bottom-4 z-40 max-w-2xl mx-auto w-full mt-8 bg-stone-950/90 backdrop-blur-md border border-amber-500/30 rounded-full px-5 py-2.5 flex items-center justify-between shadow-2xl">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider px-3 py-1.5 rounded-full transition-all ${
            currentIndex === 0 
              ? 'opacity-30 cursor-not-allowed text-stone-600' 
              : 'text-stone-300 hover:text-amber-200 hover:bg-stone-900 border border-transparent hover:border-amber-500/30'
          }`}
        >
          <ChevronLeft className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline">Previous Exhibit</span>
        </button>

        {/* Autoplay Tour Toggle */}
        <button
          onClick={() => setIsAutoTouring(!isAutoTouring)}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all border ${
            isAutoTouring
              ? 'border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_15px_rgba(212,175,55,0.3)]'
              : 'border-stone-800 bg-stone-900/60 text-stone-400 hover:text-stone-200'
          }`}
        >
          {isAutoTouring ? (
            <>
              <Pause className="w-3.5 h-3.5 text-amber-300" />
              <span>Auto-Tour Active</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-stone-400" />
              <span className="hidden sm:inline">Auto-Guided Tour</span>
              <span className="sm:hidden">Auto</span>
            </>
          )}
        </button>

        <button
          onClick={handleNext}
          className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider px-3 py-1.5 rounded-full text-stone-300 hover:text-amber-200 hover:bg-stone-900 border border-transparent hover:border-amber-500/30 transition-all"
        >
          <span className="hidden sm:inline">
            {currentIndex === activeExhibits.length - 1 ? 'Start Over' : 'Next Exhibit'}
          </span>
          <ChevronRight className="w-4 h-4 text-amber-400" />
        </button>
      </footer>
    </div>
  );
};
