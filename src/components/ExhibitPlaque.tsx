'use client';

import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Exhibit } from '@/data/museumData';
import { museumAudio } from '@/lib/audioEngine';
import { 
  Volume2, 
  Square, 
  Heart, 
  Skull, 
  DollarSign, 
  Clock, 
  Users, 
  Coffee, 
  BookOpen, 
  ExternalLink,
  Flame,
  Sparkles
} from 'lucide-react';

interface ExhibitPlaqueProps {
  exhibit: Exhibit;
}

export const ExhibitPlaque: React.FC<ExhibitPlaqueProps> = ({ exhibit }) => {
  const [tributes, setTributes] = useState<number>(exhibit.initialTributes);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [hasTributed, setHasTributed] = useState<boolean>(false);
  const [showDossier, setShowDossier] = useState<boolean>(false);

  // Load persistent tribute count from localStorage if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`mof-tributes-${exhibit.id}`);
      if (saved) {
        setTributes(parseInt(saved, 10));
      } else {
        setTributes(exhibit.initialTributes);
      }
    } catch {}
    setIsSpeaking(false);
    museumAudio.stopSpeaking();
  }, [exhibit.id, exhibit.initialTributes]);

  // Handle Floral Tribute ('Press F')
  const handlePayRespects = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newCount = tributes + 1;
    setTributes(newCount);
    setHasTributed(true);
    try {
      localStorage.setItem(`mof-tributes-${exhibit.id}`, newCount.toString());
    } catch {}

    // Play shimmering harp audio
    museumAudio.playFloralTribute();

    // Spawn falling rose petals and gold foil confetti
    confetti({
      particleCount: 38,
      spread: 70,
      origin: { y: 0.75 },
      colors: ['#e11d48', '#be123c', '#fb7185', '#d4af37', '#fef08a'],
      shapes: ['circle'],
      scalar: 1.1,
    });

    setTimeout(() => setHasTributed(false), 800);
  };

  // Keyboard shortcut: Press F to pay respects
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'f' || e.key === 'F') {
        // Prevent trigger if focused in input/textarea
        if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
        handlePayRespects();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tributes, exhibit.id]);

  // Curator Audio Guide
  const handleToggleCuratorSpeech = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpeaking) {
      museumAudio.stopSpeaking();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      const textToSpeak = `${exhibit.title}. ${exhibit.subtitle}. Curator's critique: ${exhibit.curatorCritique} Cause of demise: ${exhibit.causeOfDeath}`;
      museumAudio.speakCurator(
        textToSpeak,
        () => setIsSpeaking(false),
        () => setIsSpeaking(true)
      );
    }
  };

  // Play bell when clicking on cause of demise
  const handleBellChime = () => {
    museumAudio.playDeathBell();
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Formal Brass Museum Plaque */}
      <div className="gold-plaque rounded-2xl p-6 sm:p-8 text-stone-200 relative shadow-2xl">
        {/* Ornate corner screws */}
        <div className="absolute top-3 left-3 w-2 h-2 rounded-full border border-amber-500/50 bg-stone-900 shadow-inner" />
        <div className="absolute top-3 right-3 w-2 h-2 rounded-full border border-amber-500/50 bg-stone-900 shadow-inner" />
        <div className="absolute bottom-3 left-3 w-2 h-2 rounded-full border border-amber-500/50 bg-stone-900 shadow-inner" />
        <div className="absolute bottom-3 right-3 w-2 h-2 rounded-full border border-amber-500/50 bg-stone-900 shadow-inner" />

        {/* Header: Title, Artist, Medium */}
        <div className="border-b border-amber-500/20 pb-5 mb-5 space-y-1.5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl text-amber-100 tracking-wide font-normal">
                {exhibit.title}
              </h2>
              <p className="font-serif italic text-amber-300/80 text-sm sm:text-base mt-0.5">
                {exhibit.subtitle}
              </p>
            </div>
            
            {/* Audio Guide Play Button */}
            <button
              onClick={handleToggleCuratorSpeech}
              title={isSpeaking ? "Pause Curator's Narration" : "Listen to Curator's Spoken Critique"}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono tracking-wider transition-all border shrink-0 ${
                isSpeaking 
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                  : 'border-amber-500/30 bg-stone-900/80 text-amber-300/90 hover:border-amber-400 hover:text-amber-200'
              }`}
            >
              {isSpeaking ? (
                <>
                  <Square className="w-3.5 h-3.5 text-amber-300 fill-current animate-pulse" />
                  <span>Curator Speaking</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Audio Guide</span>
                </>
              )}
            </button>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-400 font-serif">
            <span>{exhibit.artist}</span>
            <span>•</span>
            <span className="text-amber-200/90 italic">{exhibit.medium}</span>
            <span>•</span>
            <span className="font-mono text-[11px] text-amber-400/80">{exhibit.year}</span>
          </div>
        </div>

        {/* Curator's Critique Essay */}
        <div className="space-y-4 mb-6">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-400/80 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" /> Curator&apos;s Official Critique
          </div>
          <p className="font-serif text-base sm:text-lg leading-relaxed text-stone-300 italic border-l-2 border-amber-500/40 pl-4 py-1">
            &ldquo;{exhibit.curatorCritique}&rdquo;
          </p>

          <div className="text-xs text-stone-400 flex items-start gap-2 bg-stone-900/60 p-3 rounded-lg border border-amber-500/15">
            <span className="font-mono text-amber-400/90 font-bold shrink-0">Historical Precedent:</span>
            <span className="italic">{exhibit.historicalPrecedent}</span>
          </div>
        </div>

        {/* Cause of Death (Click for tolling death bell) */}
        <div 
          onClick={handleBellChime}
          className="cursor-pointer group mb-6 p-4 rounded-xl border border-red-500/30 bg-red-950/20 hover:border-red-500/60 transition-all flex items-start gap-3"
        >
          <div className="p-2 rounded-lg bg-red-900/40 border border-red-500/40 text-red-400 group-hover:scale-110 transition-transform">
            <Skull className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-mono uppercase tracking-widest text-red-400/90 font-bold flex items-center gap-2">
              <span>Cause of Demise</span>
              <span className="text-[9px] text-stone-500 group-hover:text-red-300 underline">(Click to Toll Cathedral Bell 🔔)</span>
            </div>
            <p className="text-sm font-serif text-stone-200">
              {exhibit.causeOfDeath}
            </p>
          </div>
        </div>

        {/* Capital Squandered Ledger */}
        <div className="space-y-2 mb-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-amber-400/80">
            Capital Squandered Ledger
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-lg bg-stone-900/80 border border-amber-500/15">
              <div className="text-[10px] font-mono text-stone-400 flex items-center gap-1 mb-1">
                <DollarSign className="w-3 h-3 text-amber-400" /> Funds Burnt
              </div>
              <div className="font-mono text-xs sm:text-sm font-bold text-amber-300">
                {exhibit.squandered.funds}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-stone-900/80 border border-amber-500/15">
              <div className="text-[10px] font-mono text-stone-400 flex items-center gap-1 mb-1">
                <Clock className="w-3 h-3 text-amber-400" /> Time Lost
              </div>
              <div className="font-mono text-xs sm:text-sm font-bold text-stone-200">
                {exhibit.squandered.hours}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-stone-900/80 border border-amber-500/15">
              <div className="text-[10px] font-mono text-stone-400 flex items-center gap-1 mb-1">
                <Users className="w-3 h-3 text-amber-400" /> Peak DAU
              </div>
              <div className="font-mono text-xs sm:text-sm font-bold text-red-300">
                {exhibit.squandered.dau}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-stone-900/80 border border-amber-500/15">
              <div className="text-[10px] font-mono text-stone-400 flex items-center gap-1 mb-1">
                <Coffee className="w-3 h-3 text-amber-400" /> Cold Coffees
              </div>
              <div className="font-mono text-xs sm:text-sm font-bold text-stone-200">
                {exhibit.squandered.coffeeCups}
              </div>
            </div>
          </div>
        </div>

        {/* Crime Scene Dossier Reveal */}
        <div className="mb-6">
          <button
            onClick={() => setShowDossier(!showDossier)}
            className="text-xs font-mono text-stone-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span>{showDossier ? 'Hide Crime Scene Dossier' : `Inspect ${exhibit.crimeSceneLabel}`}</span>
          </button>
          
          {showDossier && (
            <div className="mt-3 p-3.5 rounded-lg bg-black/90 border border-amber-500/30 font-mono text-xs text-amber-200/90 space-y-1">
              <div className="text-[9px] uppercase tracking-wider text-stone-500">Exhibit Evidence File</div>
              <div className="text-stone-300 select-all font-mono leading-relaxed bg-stone-950 p-2.5 rounded border border-stone-800">
                {exhibit.crimeSceneSnippet}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Floral Tribute / Press F Button */}
        <div className="pt-4 border-t border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-stone-400 font-serif italic text-center sm:text-left">
            <span>&ldquo;He who attempts the impossible shall be remembered forever in marble.&rdquo;</span>
          </div>

          <button
            onClick={handlePayRespects}
            className={`group relative flex items-center gap-2.5 px-5 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider font-bold transition-all border shadow-lg ${
              hasTributed
                ? 'scale-105 border-rose-400 bg-rose-950 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.5)]'
                : 'border-amber-500/40 bg-stone-900/90 text-amber-300 hover:bg-amber-950/40 hover:border-amber-400 hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]'
            }`}
          >
            <Heart className={`w-4 h-4 text-rose-400 ${hasTributed ? 'scale-125 fill-rose-500' : 'group-hover:scale-110'} transition-transform`} />
            <span>Lay Floral Wreath</span>
            <span className="px-2 py-0.5 rounded-full bg-black/60 border border-amber-500/30 text-amber-200 text-[11px]">
              {tributes.toLocaleString()}
            </span>
            <span className="hidden md:inline-block text-[9px] text-stone-400 font-normal lowercase">
              (or press F)
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
