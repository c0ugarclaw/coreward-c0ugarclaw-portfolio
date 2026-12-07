// src/components/layout/DepthGauge.jsx
import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { STRATA } from '../../data/strata';
import { retroAudio } from '../../utils/audio';

export default function DepthGauge({ activeIndex, onSelectStratum }) {
  const handleSelect = (idx) => {
    if (idx === activeIndex) return;
    retroAudio.playElevator(idx > activeIndex);
    onSelectStratum(idx);
  };

  return (
    <aside
      aria-label="Geological Depth Elevator"
      className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 border-2 border-slate-700 bg-[#090a0f]/95 px-2.5 py-1.5 shadow-xl lg:bottom-auto lg:left-auto lg:right-4 lg:top-1/2 lg:translate-x-0-0 lg:-translate-y-1/2 lg:flex-col lg:items-stretch lg:p-2.5"
    >
      {/* Ascend Button */}
      <button
        type="button"
        disabled={activeIndex === 0}
        onClick={() => handleSelect(Math.max(0, activeIndex - 1))}
        title="Ascend 1 Layer"
        className="flex items-center justify-center border border-slate-700 bg-slate-900 p-1.5 text-slate-300 transition hover:border-amber-400 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-30"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>

      {/* 7 Strata Nodes */}
      <div className="flex items-center gap-1.5 lg:my-1 lg:flex-col">
        {STRATA.map((stratum, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={stratum.id}
              type="button"
              onClick={() => handleSelect(idx)}
              className={`group relative flex items-center justify-between gap-2 border px-2 py-1.5 text-left transition ${
                isActive
                  ? 'border-amber-400 bg-slate-800/95 text-amber-200'
                  : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              {/* Color swatch indicator */}
              <span
                className="h-2.5 w-2.5 shrink-0 border border-black/60"
                style={{ backgroundColor: stratum.palette.accent }}
              />

              {/* Layer label (visible on desktop) */}
              <span className="hidden truncate text-[10px] font-bold tracking-tight lg:inline lg:w-24">
                {stratum.name}
              </span>

              {/* Depth km badge (visible on desktop) */}
              <span className="hidden text-[9px] text-slate-400 xl:inline">
                {stratum.depthKm}k
              </span>

              {/* Mobile tooltip */}
              <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 opacity-0 transition group-hover:opacity-100 lg:hidden">
                {stratum.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Descend Button */}
      <button
        type="button"
        disabled={activeIndex === STRATA.length - 1}
        onClick={() => handleSelect(Math.min(STRATA.length - 1, activeIndex + 1))}
        title="Descend 1 Layer"
        className="flex items-center justify-center border border-slate-700 bg-slate-900 p-1.5 text-slate-300 transition hover:border-amber-400 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-30"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
    </aside>
  );
}