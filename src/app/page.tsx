'use client';

import React, { useState } from 'react';
import { MuseumNavigation } from '@/components/MuseumNavigation';
import { GrandFoyer } from '@/components/GrandFoyer';
import { CinematicWalkthrough } from '@/components/CinematicWalkthrough';
import { WINGS } from '@/data/museumData';

export default function MuseumPage() {
  const [view, setView] = useState<'foyer' | 'walkthrough'>('foyer');
  const [activeWingId, setActiveWingId] = useState<string | undefined>(undefined);
  const [activeExhibitId, setActiveExhibitId] = useState<string | undefined>(undefined);

  const handleStartWalkthrough = (wingId?: string, exhibitId?: string) => {
    setActiveWingId(wingId);
    setActiveExhibitId(exhibitId);
    setView('walkthrough');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnToFoyer = () => {
    setView('foyer');
    setActiveWingId(undefined);
    setActiveExhibitId(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeWing = WINGS.find(w => w.id === activeWingId);

  return (
    <div className="min-h-screen bg-[#08080a] text-stone-200 flex flex-col justify-between selection:bg-amber-950 selection:text-amber-200">
      <MuseumNavigation
        currentView={view}
        onNavigate={(newView, wingId) => {
          if (newView === 'foyer') {
            handleReturnToFoyer();
          } else {
            handleStartWalkthrough(wingId);
          }
        }}
        activeWingName={activeWing?.name}
      />

      <main className="flex-1">
        {view === 'foyer' ? (
          <GrandFoyer onStartWalkthrough={handleStartWalkthrough} />
        ) : (
          <CinematicWalkthrough
            initialWingId={activeWingId}
            initialExhibitId={activeExhibitId}
            onReturnToFoyer={handleReturnToFoyer}
          />
        )}
      </main>

      <footer className="w-full border-t border-amber-500/10 bg-stone-950 py-8 px-4 text-center font-serif text-xs text-stone-500 space-y-2">
        <div className="font-mono text-[10px] uppercase tracking-widest text-amber-500/60">
          Le Musée de l&apos;Échec • The Museum of Failure
        </div>
        <p className="italic">
          &ldquo;Errare humanum est, perseverare autem diabolicum, sed hoc est magnum art.&rdquo;
        </p>
        <div className="text-[10px] text-stone-600 font-sans">
          Built with solemn respect for every lost weekend and unindexed SQL query.
        </div>
      </footer>
    </div>
  );
}
