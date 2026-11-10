'use client';

import React from 'react';
import { Exhibit } from '@/data/museumData';
import { 
  CloudLightning, 
  Server, 
  Flame, 
  WifiOff, 
  Sparkles, 
  Compass, 
  Database, 
  Coins, 
  Cpu, 
  AlertTriangle,
  RotateCcw
} from 'lucide-react';

interface ExhibitArtworkProps {
  exhibit: Exhibit;
}

export const ExhibitArtwork: React.FC<ExhibitArtworkProps> = ({ exhibit }) => {
  const { visualType, accentColor } = exhibit;

  return (
    <div className="relative w-full aspect-square max-w-[420px] mx-auto flex items-center justify-center p-6">
      {/* Vitrine / Glass Display Case Box */}
      <div className="absolute inset-0 rounded-2xl border border-amber-500/20 bg-gradient-to-b from-stone-900/60 to-black/80 backdrop-blur-md shadow-2xl overflow-hidden">
        {/* Subtle glass reflection highlight */}
        <div className="absolute -inset-full bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent rotate-45 pointer-events-none" />
        
        {/* Pedestal internal ambient spotlight */}
        <div 
          className="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{ backgroundColor: accentColor }}
        />
        
        {/* Velvet pedestal floor */}
        <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-stone-950 via-stone-900 to-transparent border-t border-white/5" />
      </div>

      {/* Exhibit Content on Display */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center animate-float">
        {visualType === 'cloud-loop' && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative">
              <div className="w-32 h-32 rounded-full border border-orange-500/40 bg-orange-950/30 flex items-center justify-center relative shadow-[0_0_40px_rgba(249,115,22,0.3)]">
                <CloudLightning className="w-16 h-16 text-orange-400 animate-pulse" />
                <div className="absolute -inset-2 rounded-full border border-dashed border-orange-500/50 animate-spin" style={{ animationDuration: '8s' }} />
              </div>
              <div className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-red-600 text-[10px] font-mono tracking-widest uppercase text-white font-bold flex items-center gap-1 shadow-lg">
                <Flame className="w-3 h-3 animate-bounce" /> RECURSION
              </div>
            </div>
            
            <div className="bg-black/70 border border-orange-500/40 rounded-lg px-4 py-2 font-mono text-center">
              <div className="text-[10px] uppercase tracking-widest text-stone-400">AWS Live Invoice Meter</div>
              <div className="text-xl font-bold text-orange-400 tracking-wider animate-pulse">$12,410.88 💸</div>
              <div className="text-[9px] text-stone-500">48,290,112 invocations / sec</div>
            </div>
          </div>
        )}

        {visualType === 'todo-k8s' && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative p-5 rounded-2xl border border-amber-500/30 bg-stone-950/80 shadow-[0_0_35px_rgba(234,179,8,0.25)]">
              {/* Microservices Cluster Visualization */}
              <div className="grid grid-cols-3 gap-2 mb-3">
                {['Ingress', 'Kafka-1', 'Kafka-2', 'Mesh', 'Raft-Core', 'Auth-V4'].map((node, i) => (
                  <div key={i} className="px-2 py-1 rounded bg-stone-900 border border-stone-800 flex items-center gap-1 text-[9px] font-mono text-amber-300">
                    <Server className="w-2.5 h-2.5 text-amber-400" />
                    <span>{node}</span>
                  </div>
                ))}
              </div>

              {/* The Lone Todo Item */}
              <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-500/40 flex items-center gap-3">
                <div className="w-4 h-4 rounded border-2 border-amber-400/80 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-amber-400 rounded-sm" />
                </div>
                <div className="text-xs font-mono text-stone-200">
                  <span className="line-through text-stone-500 mr-1.5">1.</span>
                  Buy Oat Milk
                </div>
              </div>
            </div>
            <div className="text-[11px] font-mono text-stone-400">
              Cluster: <span className="text-amber-400">8 EKS Nodes</span> • Active Users: <span className="text-red-400">1</span>
            </div>
          </div>
        )}

        {visualType === 'smart-toaster' && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative w-36 h-28 rounded-2xl bg-gradient-to-b from-stone-300 via-stone-400 to-stone-500 border-2 border-stone-200 p-2 shadow-2xl flex flex-col justify-between">
              {/* Toast Slots */}
              <div className="flex gap-2 justify-center pt-1">
                <div className="w-10 h-1.5 bg-stone-900 rounded-full" />
                <div className="w-10 h-1.5 bg-stone-900 rounded-full" />
              </div>

              {/* Touchscreen with Failure Dialog */}
              <div className="mx-auto w-28 p-1.5 rounded-lg bg-black border border-red-500 text-left font-mono text-[8px] text-red-400 shadow-inner">
                <div className="flex items-center gap-1 text-[7px] text-red-300 font-bold mb-0.5">
                  <AlertTriangle className="w-2.5 h-2.5" /> ERROR 0xDEAD
                </div>
                <div>Toasting Locked:</div>
                <div className="text-[7px] text-stone-400 truncate">Accept ToS in App</div>
              </div>

              <div className="flex justify-between items-center px-2 pb-1">
                <WifiOff className="w-3.5 h-3.5 text-stone-800 animate-pulse" />
                <span className="text-[8px] font-mono text-stone-800 font-bold">BRICKED</span>
              </div>
            </div>
            <div className="text-[11px] font-mono text-stone-400">
              Status: <span className="text-red-400">Cold bread forever</span>
            </div>
          </div>
        )}

        {visualType === 'ai-wrapper' && (
          <div className="flex flex-col items-center text-center space-y-4">
            {/* Ornate Gilded Miniature Frame */}
            <div className="relative p-6 rounded-xl border-4 border-amber-500/70 bg-gradient-to-b from-amber-950/20 to-black shadow-[0_0_45px_rgba(56,189,248,0.25)] max-w-[280px]">
              <div className="absolute top-1 right-2 text-[8px] font-mono text-amber-400/80 uppercase tracking-widest">
                Valuation: $50M
              </div>
              <div className="font-mono text-xs text-sky-300 bg-stone-950/90 p-4 rounded border border-sky-500/30 text-left space-y-2">
                <div className="text-[9px] text-stone-500">// Proprietary Secret Sauce</div>
                <div className="text-stone-300">
                  <span className="text-purple-400">system:</span> &quot;You are a cheerful pirate assisting enterprise sales teams.&quot;
                </div>
              </div>
            </div>
            <div className="text-[11px] font-mono text-stone-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>Moat: 1 prompt engineering prompt</span>
            </div>
          </div>
        )}

        {visualType === 'island-uber' && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative w-36 h-36 rounded-full bg-gradient-to-b from-teal-950/60 to-purple-950/60 border border-purple-500/40 flex items-center justify-center shadow-[0_0_40px_rgba(168,85,247,0.3)]">
              <div className="text-4xl filter drop-shadow-md">🏝️</div>
              <div className="absolute bottom-2 px-2.5 py-1 rounded bg-black/80 border border-purple-500/40 text-[9px] font-mono text-purple-300 flex items-center gap-1">
                <Compass className="w-2.5 h-2.5" /> 45 min rental: $0
              </div>
            </div>
            <div className="text-[11px] font-mono text-stone-400">
              Total Bookings: <span className="text-purple-400">0</span> • Champagne Burnt: <span className="text-amber-400">140 bottles</span>
            </div>
          </div>
        )}

        {visualType === 'friday-deploy' && (
          <div className="flex flex-col items-center text-center space-y-4 w-full px-4">
            <div className="w-full rounded-xl bg-black border border-emerald-500/50 p-4 font-mono text-left shadow-[0_0_40px_rgba(16,185,129,0.25)]">
              <div className="flex items-center gap-1.5 mb-2 pb-1.5 border-b border-stone-800">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-[9px] text-stone-500 ml-2">prod-db-01 (READ-WRITE)</span>
              </div>
              <div className="text-xs text-stone-400">
                $ <span className="text-emerald-400">DELETE FROM users;</span>
              </div>
              <div className="text-xs text-red-400 mt-2 font-bold animate-pulse">
                DELETE 2,841,920 (0.04s)
              </div>
              <div className="text-[9px] text-stone-500 mt-1">
                Time: Friday 16:59:12 UTC
              </div>
            </div>
            <div className="text-[11px] font-mono text-stone-400">
              SLA Penalty: <span className="text-emerald-400">$88,000</span>
            </div>
          </div>
        )}

        {visualType === 'pet-blockchain' && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative p-5 rounded-2xl border border-amber-500/40 bg-stone-950/80 shadow-[0_0_35px_rgba(245,158,11,0.25)] flex flex-col items-center">
              <div className="text-4xl mb-2">🐕</div>
              <div className="p-2 rounded bg-black/80 border border-amber-500/30 font-mono text-[9px] text-amber-300 text-left space-y-1">
                <div className="flex items-center gap-1">
                  <Coins className="w-2.5 h-2.5 text-amber-400" />
                  <span>Gas Fee: $42.10</span>
                </div>
                <div className="text-stone-400 text-[8px]">Kibble Dispensed: 0g</div>
              </div>
            </div>
            <div className="text-[11px] font-mono text-stone-400">
              Hungry Dog Status: <span className="text-amber-400">Staring at router</span>
            </div>
          </div>
        )}

        {visualType === 'neural-fork' && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative w-32 h-32 rounded-full border border-cyan-500/40 bg-stone-950/80 flex items-center justify-center shadow-[0_0_35px_rgba(6,182,212,0.25)]">
              <div className="text-4xl transform -rotate-45">🍴</div>
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400/40 animate-spin" style={{ animationDuration: '12s' }} />
              <div className="absolute -bottom-2 px-2 py-0.5 rounded bg-cyan-950 border border-cyan-400 text-[8px] font-mono text-cyan-200">
                AI Chew Velocity
              </div>
            </div>
            <div className="text-[11px] font-mono text-stone-400">
              State: <span className="text-cyan-400">Short-circuited in sink</span>
            </div>
          </div>
        )}
      </div>

      {/* Ornate Gold Plaque Base / Plinth Accent */}
      <div className="absolute -bottom-4 inset-x-8 h-4 rounded-b-xl bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 opacity-70 blur-[1px]" />
    </div>
  );
};
