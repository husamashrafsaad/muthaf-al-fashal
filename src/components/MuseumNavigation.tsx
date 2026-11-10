'use client';

import React, { useState, useEffect } from 'react';
import { museumAudio } from '@/lib/audioEngine';
import { Volume2, VolumeX, Sparkles, Compass, ShieldAlert, Award } from 'lucide-react';

interface MuseumNavigationProps {
  currentView: 'foyer' | 'walkthrough';
  onNavigate: (view: 'foyer' | 'walkthrough', wingId?: string) => void;
  activeWingName?: string;
}

export const MuseumNavigation: React.FC<MuseumNavigationProps> = ({
  currentView,
  onNavigate,
  activeWingName,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isAudioStarted, setIsAudioStarted] = useState(false);

  useEffect(() => {
    // Start ambient background classical music on first user interaction if not started
    const handleFirstInteraction = () => {
      if (!isAudioStarted) {
        museumAudio.startAmbience();
        setIsAudioStarted(true);
      }
    };

    window.addEventListener('click', handleFirstInteraction, { once: true });
    return () => {
      window.removeEventListener('click', handleFirstInteraction);
    };
  }, [isAudioStarted]);

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAudioStarted) {
      museumAudio.startAmbience();
      setIsAudioStarted(true);
      setIsMuted(false);
      museumAudio.setMuted(false);
    } else {
      const nextMuted = museumAudio.toggleMute();
      setIsMuted(nextMuted);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-amber-500/20 bg-stone-950/85 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-2xl transition-all">
      {/* Museum Seal & Crest */}
      <div 
        onClick={() => onNavigate('foyer')}
        className="flex items-center gap-3 cursor-pointer group"
      >
        <div className="w-10 h-10 rounded-full border border-amber-400/40 bg-gradient-to-br from-amber-950/50 to-stone-900 flex items-center justify-center shadow-lg group-hover:border-amber-400 transition-colors">
          <Award className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <div className="font-serif text-lg tracking-wide text-stone-100 flex items-center gap-2">
            <span>THE MUSEUM OF FAILURE</span>
            <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-widest text-amber-400/80 px-2 py-0.5 rounded border border-amber-500/30 bg-amber-950/30">
              Est. Hubris 2024
            </span>
          </div>
          <div className="text-[11px] font-serif italic text-stone-400 tracking-wider">
            {activeWingName ? (
              <span className="text-amber-300 font-sans tracking-normal font-medium">Currently in {activeWingName}</span>
            ) : (
              "Le Sanctuaire des Mésaventures Glorieuses"
            )}
          </div>
        </div>
      </div>

      {/* Navigation Controls & Audio Atmosphere Toggle */}
      <div className="flex items-center gap-2 sm:gap-4">
        {currentView === 'walkthrough' ? (
          <button
            onClick={() => onNavigate('foyer')}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono tracking-wider uppercase border border-stone-700 bg-stone-900/80 text-stone-300 hover:text-white hover:border-amber-500/50 transition-all shadow-md"
          >
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Return to</span> Floor Plan
          </button>
        ) : (
          <button
            onClick={() => onNavigate('walkthrough')}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono tracking-wider uppercase border border-amber-500/40 bg-amber-950/30 text-amber-300 hover:bg-amber-900/40 hover:border-amber-400 transition-all shadow-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Grand Walkthrough
          </button>
        )}

        {/* Continuous Classical Ambience Audio Button */}
        <button
          onClick={handleToggleMute}
          title={isMuted ? "Unmute Classical Orchestra & Audio Guide" : "Mute Soundscape"}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono transition-all ${
            isMuted 
              ? 'border-stone-800 bg-stone-900/50 text-stone-500' 
              : 'border-amber-500/50 bg-stone-900 text-amber-300 shadow-[0_0_15px_rgba(212,175,55,0.2)]'
          }`}
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-stone-500" />
              <span className="hidden md:inline">Audio Muted</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-amber-400 animate-pulse" />
              <div className="hidden md:flex items-center gap-0.5 h-3">
                <span className="w-0.5 h-2 bg-amber-400 animate-pulse" />
                <span className="w-0.5 h-3 bg-amber-400 animate-pulse delay-75" />
                <span className="w-0.5 h-1.5 bg-amber-400 animate-pulse delay-150" />
              </div>
              <span className="hidden md:inline text-[11px]">Baroque Suite</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
