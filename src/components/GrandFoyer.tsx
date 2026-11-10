'use client';

import React from 'react';
import { Wing, Exhibit, WINGS, EXHIBITS } from '@/data/museumData';
import { museumAudio } from '@/lib/audioEngine';
import { 
  Sparkles, 
  ArrowRight, 
  Compass, 
  Award, 
  Flame, 
  ShieldAlert, 
  Mail, 
  Heart,
  ChevronRight,
  TrendingDown
} from 'lucide-react';

interface GrandFoyerProps {
  onStartWalkthrough: (wingId?: string, exhibitId?: string) => void;
}

export const GrandFoyer: React.FC<GrandFoyerProps> = ({ onStartWalkthrough }) => {
  // Calculate aggregated stats
  const totalExhibits = EXHIBITS.length;
  const totalTributes = EXHIBITS.reduce((acc, curr) => acc + curr.initialTributes, 0);

  const handleEnterWing = (wingId: string) => {
    museumAudio.playFootstep();
    museumAudio.playSpotlightClick();
    onStartWalkthrough(wingId);
  };

  const handleStartGrandTour = () => {
    museumAudio.playFootstep();
    museumAudio.playSpotlightClick();
    onStartWalkthrough();
  };

  return (
    <div className="relative min-h-screen py-12 px-4 sm:px-8 space-y-20">
      {/* Background Architectural Ambient Lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-amber-500/10 via-amber-700/5 to-transparent blur-3xl pointer-events-none" />

      {/* Hero: Majestic Monument Entrance */}
      <section className="relative z-10 max-w-4xl mx-auto text-center space-y-6 pt-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-500/30 bg-amber-950/20 text-amber-300 font-mono text-xs uppercase tracking-widest shadow-md">
          <Award className="w-4 h-4 text-amber-400" />
          <span>Sanctuary of Audacious Hubris</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-stone-100 leading-tight">
          The Museum of <span className="gold-text-gradient font-serif italic">Failure</span>
        </h1>

        <p className="font-serif text-lg sm:text-2xl text-stone-300 italic max-w-2xl mx-auto font-light leading-relaxed">
          &ldquo;Anyone can succeed with enough pragmatism. It takes true, unbridled vision to fail this spectacularly.&rdquo;
        </p>

        <p className="text-sm sm:text-base text-stone-400 max-w-xl mx-auto leading-relaxed">
          Welcome to the world&apos;s premier permanent collection of abandoned side projects, 
          runaway cloud bills, over-engineered microservices, and heroic miscalculations—immortalized 
          in unapologetic grandeur.
        </p>

        {/* Primary CTA: Start Grand Tour */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={handleStartGrandTour}
            className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-full font-mono text-sm uppercase tracking-widest font-bold bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-stone-950 hover:brightness-110 shadow-[0_0_30px_rgba(212,175,55,0.4)] transition-all transform hover:scale-105"
          >
            <Sparkles className="w-4 h-4 text-stone-950" />
            <span>Begin Grand Walkthrough</span>
            <ArrowRight className="w-4 h-4 text-stone-950" />
          </button>
        </div>

        {/* Grand Curatorial Ledger (Aggregated Catastrophes) */}
        <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
          <div className="p-4 rounded-xl border border-amber-500/20 bg-stone-900/60 backdrop-blur-sm">
            <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400">Curated Wings</div>
            <div className="font-serif text-2xl font-bold text-amber-300 mt-1">5 Galleries</div>
          </div>

          <div className="p-4 rounded-xl border border-amber-500/20 bg-stone-900/60 backdrop-blur-sm">
            <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400">Capital Squandered</div>
            <div className="font-serif text-2xl font-bold text-amber-300 mt-1">$56.4M+</div>
          </div>

          <div className="p-4 rounded-xl border border-amber-500/20 bg-stone-900/60 backdrop-blur-sm">
            <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400">Total DAU</div>
            <div className="font-serif text-2xl font-bold text-red-400 mt-1">0.00</div>
          </div>

          <div className="p-4 rounded-xl border border-amber-500/20 bg-stone-900/60 backdrop-blur-sm">
            <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400">Floral Tributes Paid</div>
            <div className="font-serif text-2xl font-bold text-rose-300 mt-1">
              {totalTributes.toLocaleString()} 🌹
            </div>
          </div>
        </div>
      </section>

      {/* The Curated Wings Directory (Museum Floor Plan) */}
      <section className="relative z-10 max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-400/80 flex items-center justify-center gap-2">
            <Compass className="w-4 h-4 text-amber-400" />
            <span>Museum Floor Plan</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-stone-100 font-normal">
            The Curated Galleries
          </h2>
          <p className="font-serif italic text-stone-400 text-sm max-w-md mx-auto">
            Select a wing to step directly into its dedicated exhibition hall.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {WINGS.map((wing) => {
            const wingExhibits = EXHIBITS.filter(e => e.wingId === wing.id);

            return (
              <div
                key={wing.id}
                onClick={() => handleEnterWing(wing.id)}
                className="group cursor-pointer rounded-2xl border border-amber-500/20 bg-gradient-to-b from-stone-900/80 to-stone-950/90 p-6 flex flex-col justify-between hover:border-amber-400/60 hover:shadow-[0_0_30px_rgba(212,175,55,0.2)] transition-all transform hover:-translate-y-1"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-amber-400/80 px-2.5 py-0.5 rounded border border-amber-500/30 bg-amber-950/30">
                      {wing.roomNumber}
                    </span>
                    <span className="text-xs font-mono text-stone-500">
                      {wingExhibits.length} {wingExhibits.length === 1 ? 'Exhibit' : 'Exhibits'}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif text-xl sm:text-2xl text-stone-100 group-hover:text-amber-200 transition-colors">
                      {wing.name}
                    </h3>
                    <p className="font-serif italic text-xs text-amber-400/70 mt-0.5">
                      {wing.latinMotto}
                    </p>
                  </div>

                  <p className="text-xs text-stone-400 leading-relaxed">
                    {wing.description}
                  </p>

                  {/* Exhibits preview list */}
                  <div className="pt-2 border-t border-stone-800/80 space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-stone-500">
                      Current Installations:
                    </div>
                    {wingExhibits.map(ex => (
                      <div key={ex.id} className="text-xs font-serif text-stone-300 flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-amber-400/60" />
                        <span className="truncate">{ex.title}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 flex items-center justify-between text-xs font-mono text-amber-400/90 group-hover:text-amber-300">
                  <span>Enter Gallery</span>
                  <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Masterpieces (Direct Spotlight Grid) */}
      <section className="relative z-10 max-w-6xl mx-auto space-y-8 pt-8">
        <div className="text-center space-y-2">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-400/80 flex items-center justify-center gap-2">
            <Flame className="w-4 h-4 text-orange-400" />
            <span>Curatorial Spotlights</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-stone-100 font-normal">
            Masterpieces of the Collection
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {EXHIBITS.slice(0, 3).map((ex) => (
            <div
              key={ex.id}
              onClick={() => {
                museumAudio.playFootstep();
                museumAudio.playSpotlightClick();
                onStartWalkthrough(undefined, ex.id);
              }}
              className="cursor-pointer group gold-plaque rounded-xl p-5 flex flex-col justify-between hover:border-amber-400 transition-all hover:scale-[1.02]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10px] font-mono text-amber-400/80">
                  <span>{ex.year}</span>
                  <span className="text-rose-400 flex items-center gap-1">
                    <Heart className="w-3 h-3 fill-rose-500" /> {ex.initialTributes}
                  </span>
                </div>
                <h4 className="font-serif text-lg text-stone-100 group-hover:text-amber-200 transition-colors">
                  {ex.title}
                </h4>
                <p className="font-serif italic text-xs text-stone-300 line-clamp-3 leading-relaxed">
                  &ldquo;{ex.curatorCritique}&rdquo;
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-amber-500/20 flex items-center justify-between text-xs font-mono text-amber-300/80 group-hover:text-amber-200">
                <span>View Vitrine & Plaque</span>
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sarcastic Curatorial Acquisition Offering Notice */}
      <section className="relative z-10 max-w-3xl mx-auto pt-10 pb-16">
        <div className="rounded-2xl border border-amber-500/30 bg-stone-950/90 p-8 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-full border border-amber-500/40 bg-amber-950/30 flex items-center justify-center mx-auto text-amber-300">
            <Mail className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-2xl text-stone-100">
            Offer an Artifact to the Permanent Collection
          </h3>
          <p className="text-sm font-serif italic text-stone-300 max-w-lg mx-auto leading-relaxed">
            Have you birthed a catastrophic side project, blown a college tuition on OpenAI credits, 
            or dropped a production table during peak hours? We celebrate all noble blunders.
          </p>
          <div className="pt-2">
            <a
              href="mailto:curators@museumoffailure.org?subject=Submission%20to%20the%20Permanent%20Collection%20of%20Hubris&body=Artifact%20Name%3A%0AEstimated%20Capital%20%2F%20Hours%20Squandered%3A%0ACause%20of%20Demise%3A%0ADegree%20of%20Initial%20Unwarranted%20Optimism%20(1-10)%3A%0ADead%20Repo%20or%20Broken%20Demo%20URL%3A"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-amber-500/50 bg-stone-900 text-amber-300 font-mono text-xs uppercase tracking-wider hover:bg-amber-950/40 hover:border-amber-400 transition-all shadow-md"
            >
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              <span>Submit via Curatorial Mailto</span>
            </a>
          </div>
          <div className="text-[10px] font-mono text-stone-500">
            All offerings are judged by our snobbish Curatorial Committee. Zero shame, 100% admiration.
          </div>
        </div>
      </section>
    </div>
  );
};
