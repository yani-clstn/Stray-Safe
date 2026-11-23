"use client";

import { useState } from "react";
import { LocateFixed, MapPin, Minus, Plus } from "lucide-react";

export default function LocationMap() {
  const [zoom, setZoom] = useState(1);
  const [showStation, setShowStation] = useState(true);

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[#756BAA]/15 bg-[#FFFFEA] shadow-inner dark:border-white/10 dark:bg-[#1a1a2e]">
      <div
        className="relative min-h-[360px] overflow-hidden transition-transform duration-300 sm:min-h-[470px]"
        style={{ transform: `scale(${zoom})` }}
      >
        <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(30deg,transparent_47%,#fff_48%,#fff_51%,transparent_52%),linear-gradient(145deg,transparent_46%,#fff_47%,#fff_50%,transparent_51%)] [background-size:230px_190px]" />
        <div className="absolute left-[8%] top-[12%] h-[26%] w-[28%] rounded-[30%_18%_35%_18%] bg-[#C2D198]/40" />
        <div className="absolute bottom-[10%] right-[8%] h-[28%] w-[34%] rounded-[18%_32%_16%_28%] bg-[#C2D198]/50" />
        <div className="absolute left-[40%] top-[10%] h-[24%] w-[23%] rotate-6 rounded-xl border border-[#C0AAEA]/40 bg-[#FFFFEA] shadow-sm">
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-[#4F5E4F]">Academic buildings</span>
        </div>
        <div className="absolute bottom-[17%] left-[12%] h-[22%] w-[25%] -rotate-3 rounded-xl border border-[#C0AAEA]/40 bg-[#FFFFEA] shadow-sm">
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-[#4F5E4F]">Campus grounds</span>
        </div>
        <div className="absolute left-[-10%] top-[53%] h-10 w-[120%] -rotate-[12deg] border-y-[6px] border-white/90 bg-[#C0AAEA]/30 shadow-sm sm:h-12" />
        <div className="absolute left-[56%] top-[-10%] h-[125%] w-9 rotate-[13deg] border-x-[6px] border-white/90 bg-[#C0AAEA]/30 shadow-sm sm:w-12" />
        <div className="absolute left-[25%] top-[26%] h-[38%] w-[37%] rounded-2xl border border-white/75 bg-white/75 p-4 shadow-lg backdrop-blur-sm dark:border-white/10 dark:bg-[#1a1a2e]/65">
          <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#608460]">Cavite State University</p>
          <p className="mt-2 text-lg font-black text-[#243024] dark:text-[#C2D198] sm:text-2xl">Imus Campus</p>
          <p className="mt-1 text-xs text-[#4F5E4F] dark:text-stone-300">Main campus grounds</p>
        </div>
        {showStation && (
          <button
            type="button"
            onClick={() => setShowStation(false)}
            aria-label="Hide the Stray Safe station marker"
            className="absolute left-[68%] top-[63%] flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-[#756BAA] px-3 py-2 text-[10px] font-extrabold text-white shadow-xl shadow-[#756BAA]/30 transition hover:scale-105"
          >
            <MapPin className="h-4 w-4 fill-white/20" /> STRAY SAFE
          </button>
        )}
      </div>
      {!showStation && (
        <button
          type="button"
          onClick={() => setShowStation(true)}
          className="absolute left-[68%] top-[63%] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#756BAA] p-3 text-white shadow-xl"
          aria-label="Show the Stray Safe station marker"
        >
          <MapPin className="h-5 w-5" />
        </button>
      )}
      <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-xl border border-white/70 bg-white/90 shadow-lg backdrop-blur dark:border-white/10 dark:bg-[#1a1a2e]/90">
        <button type="button" aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(1.15, value + 0.05))} className="p-2.5 text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-white/10">
          <Plus className="h-4 w-4" />
        </button>
        <span className="mx-2 border-t border-stone-200 dark:border-white/10" />
        <button type="button" aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(0.9, value - 0.05))} className="p-2.5 text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-white/10">
          <Minus className="h-4 w-4" />
        </button>
        <span className="mx-2 border-t border-stone-200 dark:border-white/10" />
        <button type="button" aria-label="Reset map view" onClick={() => { setZoom(1); setShowStation(true); }} className="p-2.5 text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-white/10">
          <LocateFixed className="h-4 w-4" />
        </button>
      </div>
      <div className="absolute bottom-3 left-3 rounded-lg border border-white/60 bg-white/85 px-3 py-2 text-[10px] font-semibold text-[#4F5E4F] shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#1a1a2e]/85 dark:text-stone-300">
        Map illustration · Station marker is interactive
      </div>
    </div>
  );
}
