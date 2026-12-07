// src/components/scroll/SeamlessPage.jsx
import React, { useEffect } from 'react';
import { ArrowDown, ExternalLink, Layers, Shield, Sparkles } from 'lucide-react';
import { STRATA, interpolateTelemetry } from '../../data/strata';
import NeuromancerLab from '../modals/NeuromancerLab';
import CommsTerminal from '../modals/CommsTerminal';

export default function SeamlessPage({ onStratumChange, onTelemetryUpdate }) {
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const scrollFraction = Math.max(0, Math.min(1, scrollTop / maxScroll));

      // Map 0..1 scroll progress across the 7 geological strata
      const scaled = scrollFraction * (STRATA.length - 1);
      const baseIdx = Math.min(STRATA.length - 1, Math.floor(scaled));
      const localProgress = scaled - baseIdx;

      onStratumChange(baseIdx);
      onTelemetryUpdate(interpolateTelemetry(baseIdx, localProgress));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [onStratumChange, onTelemetryUpdate]);

  return (
    <main className="w-full">
      {STRATA.map((stratum, idx) => {
        const nextStratum = STRATA[Math.min(STRATA.length - 1, idx + 1)];

        return (
          <section
            key={stratum.id}
            id={stratum.id}
            style={{
              background: `linear-gradient(180deg, ${stratum.palette.bgBottom} 0%, #090a0f 45%, ${nextStratum.palette.bgTop} 100%)`,
            }}
            className="relative border-b border-slate-800/70 px-4 py-16 sm:px-8 sm:py-24"
          >
            <div className="mx-auto max-w-4xl">
              {/* Stratum Header Banner */}
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-slate-800 pb-4">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <Layers
                      className="h-4 w-4"
                      style={{ color: stratum.palette.accent }}
                    />
                    <span
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{ color: stratum.palette.accent }}
                    >
                      STRATUM 0{idx + 1} // {stratum.depthKm.toLocaleString()} –{' '}
                      {stratum.endDepthKm.toLocaleString()} KM
                    </span>
                  </div>
                  <h2 className="font-pixel text-base text-slate-100 sm:text-xl">
                    {stratum.name}
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-300 sm:text-sm">
                    {stratum.subtitle} —{' '}
                    <span className="text-slate-400">{stratum.composition}</span>
                  </p>
                </div>

                {/* Stratum Environmental Metrics Pill */}
                <div className="flex items-center gap-3 border border-slate-700/80 bg-slate-950/85 px-3 py-2 text-[11px]">
                  <div>
                    <span className="text-slate-400">TEMP: </span>
                    <span className="font-bold text-orange-300">
                      {stratum.tempK.toLocaleString()} K
                    </span>
                  </div>
                  <span className="text-slate-700">|</span>
                  <div>
                    <span className="text-slate-400">PRESS: </span>
                    <span className="font-bold text-sky-300">
                      {stratum.pressureGpa} GPa
                    </span>
                  </div>
                </div>
              </div>

              {/* Landmarks Cards Grid */}
              <div className="space-y-6">
                {stratum.landmarks.map((lm) => (
                  <article key={lm.id} className="pixel-panel p-5 sm:p-6">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="border px-2 py-0.5 text-[10px] font-bold uppercase"
                        style={{
                          borderColor: stratum.palette.accent,
                          color: stratum.palette.accent,
                        }}
                      >
                        {lm.badge}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        SECTOR [{lm.x}, {lm.y}]
                      </span>
                    </div>

                    <h3 className="font-pixel text-xs leading-relaxed text-amber-200 sm:text-sm">
                      {lm.title}
                    </h3>

                    <p className="mt-3 text-xs leading-relaxed text-slate-200 sm:text-sm">
                      {lm.summary}
                    </p>

                    {lm.details && (
                      <ul className="mt-4 space-y-2 border-l-2 border-amber-400/50 pl-3.5">
                        {lm.details.map((line, i) => (
                          <li
                            key={i}
                            className="text-xs leading-relaxed text-slate-300"
                          >
                            {line}
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Tech Relics Grid */}
                    {lm.relics && (
                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {lm.relics.map((relic) => (
                          <div
                            key={relic.name}
                            className="border border-slate-800 bg-slate-900/90 p-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                                <Shield className="h-3.5 w-3.5" />
                                {relic.name}
                              </span>
                              <span className="bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                                {relic.level}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-400">
                              {relic.note}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Milestones Log */}
                    {lm.milestones && (
                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {lm.milestones.map((ms, i) => (
                          <div
                            key={i}
                            className="border border-amber-500/30 bg-slate-900/85 p-3"
                          >
                            <span className="inline-block border border-amber-400/40 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                              {ms.era}
                            </span>
                            <h4 className="mt-2 text-xs font-bold text-amber-300">
                              {ms.title}
                            </h4>
                            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                              {ms.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Inline Interactive Demos */}
                    {lm.interactiveType === 'neuromancer-lab' && (
                      <NeuromancerLab />
                    )}
                    {lm.interactiveType === 'comms-terminal' && (
                      <CommsTerminal contact={lm.contact} />
                    )}

                    {/* Links & Tags */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/90 pt-3">
                      <div className="flex flex-wrap gap-1.5">
                        {lm.tags?.map((tag) => (
                          <span
                            key={tag}
                            className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-400"
                          >
                            <Sparkles className="h-2.5 w-2.5 text-amber-400" />
                            {tag}
                          </span>
                        ))}
                      </div>

                      {lm.links && (
                        <div className="flex items-center gap-2">
                          {lm.links.github && (
                            <a
                              href={lm.links.github}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 border border-slate-700 bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-slate-200 hover:border-amber-400 hover:text-amber-300"
                            >
                              <span>GITHUB</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          {lm.links.crates && (
                            <a
                              href={lm.links.crates}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 border border-orange-500/50 bg-orange-500/10 px-2.5 py-1 text-[10px] font-bold text-orange-300 hover:border-orange-400"
                            >
                              <span>CRATES.IO</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>

              {/* Scroll Prompt on Surface */}
              {idx === 0 && (
                <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <ArrowDown className="h-4 w-4 animate-bounce text-amber-400" />
                  <span>Scroll down to descend through Earth’s interior</span>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </main>
  );
}