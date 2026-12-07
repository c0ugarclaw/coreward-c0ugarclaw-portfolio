// src/components/modals/InspectionModal.jsx
import React, { useEffect } from 'react';
import { ExternalLink, Shield, Sparkles, X } from 'lucide-react';
import NeuromancerLab from './NeuromancerLab';
import CommsTerminal from './CommsTerminal';
import { retroAudio } from '../../utils/audio';

export default function InspectionModal({ landmark, stratum, onClose }) {
  useEffect(() => {
    if (!landmark) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        retroAudio.playBlip(360, 0.05);
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [landmark, onClose]);

  if (!landmark) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="pixel-panel-amber relative max-h-[88vh] w-full max-w-2xl overflow-y-auto p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-slate-800 pb-3.5">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span
                className="border px-2 py-0.5 text-[10px] font-bold uppercase"
                style={{
                  borderColor: stratum.palette.accent,
                  color: stratum.palette.accent,
                }}
              >
                {landmark.badge}
              </span>
              <span className="text-[11px] text-slate-400">
                {stratum.name} ({stratum.depthKm.toLocaleString()} km)
              </span>
            </div>
            <h2 className="font-pixel text-xs leading-relaxed text-amber-200 sm:text-sm">
              {landmark.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              retroAudio.playBlip(360, 0.05);
              onClose();
            }}
            aria-label="Close dialogue"
            className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-slate-700 bg-slate-900 text-slate-300 transition hover:border-amber-400 hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary */}
        <p className="mt-4 text-xs leading-relaxed text-slate-200 sm:text-sm">
          {landmark.summary}
        </p>

        {/* Bullet Details */}
        {landmark.details && (
          <ul className="mt-4 space-y-2 border-l-2 border-amber-400/60 pl-3.5">
            {landmark.details.map((item, idx) => (
              <li key={idx} className="text-xs leading-relaxed text-slate-300">
                {item}
              </li>
            ))}
          </ul>
        )}

        {/* Equipped Tech Relics Grid (Lower Crust) */}
        {landmark.relics && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {landmark.relics.map((relic) => (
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
                <p className="mt-1 text-[11px] text-slate-400">{relic.note}</p>
              </div>
            ))}
          </div>
        )}

        {/* Geodynamo Milestones (Outer Core) */}
        {landmark.milestones && (
          <div className="mt-4 space-y-2.5">
            {landmark.milestones.map((ms, idx) => (
              <div
                key={idx}
                className="border border-amber-500/30 bg-slate-900/80 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300">
                    {ms.title}
                  </span>
                  <span className="shrink-0 border border-amber-400/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                    {ms.era}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">{ms.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* Interactive Embedded Modules */}
        {landmark.interactiveType === 'neuromancer-lab' && <NeuromancerLab />}
        {landmark.interactiveType === 'comms-terminal' && (
          <CommsTerminal contact={landmark.contact} />
        )}

        {/* External Repository Links */}
        {landmark.links && (
          <div className="mt-4 flex flex-wrap gap-2.5">
            {landmark.links.github && (
              <a
                href={landmark.links.github}
                target="_blank"
                rel="noreferrer"
                className="pixel-btn flex items-center gap-1.5 border-2 border-slate-500 bg-slate-800 px-3 py-2 text-[10px] text-slate-100"
              >
                <span>GITHUB REPO</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {landmark.links.crates && (
              <a
                href={landmark.links.crates}
                target="_blank"
                rel="noreferrer"
                className="pixel-btn flex items-center gap-1.5 border-2 border-orange-400 bg-orange-500/20 px-3 py-2 text-[10px] text-orange-300"
              >
                <span>CRATES.IO</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {landmark.links?.cv && (
            <a
                href={`${import.meta.env.BASE_URL}${landmark.links.cv.replace(/^\//, '')}`}
                download="c0ugarclaw_CV.pdf"
                onClick={() => retroAudio.playChime()}
                className="pixel-btn inline-flex items-center gap-2 border-2 border-emerald-400 bg-emerald-950/90 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-900"
            >
                [↓] DOWNLOAD CV (PDF)
            </a>
            )}
          </div>
        )}

        {/* Footer Tags & Close Hint */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {landmark.tags?.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-400"
              >
                <Sparkles className="h-2.5 w-2.5 text-amber-400" />
                {tag}
              </span>
            ))}
          </div>
          <span className="text-[10px] text-slate-500">[ESC] to close</span>
        </div>
      </div>
    </div>
  );
}