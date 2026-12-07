// src/components/layout/TelemetryHud.jsx
import React from 'react';
import { Compass, Flame, Gauge, Volume2, VolumeX, Gamepad2, ScrollText } from 'lucide-react';
import { retroAudio } from '../../utils/audio';

export default function TelemetryHud({
  activeStratum,
  telemetry,
  viewMode,
  onToggleViewMode,
  isMuted,
  onToggleMute,
}) {
  const handleModeSwitch = () => {
    retroAudio.playBlip(640, 0.06);
    onToggleViewMode(viewMode === 'rpg' ? 'scroll' : 'rpg');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b-4 border-slate-800 bg-[#090a0f]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        {/* Left: Brand & Active Stratum Indicator */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center border-2 border-slate-700 bg-slate-900"
            style={{ boxShadow: `0 0 12px ${activeStratum.palette.glow}` }}
          >
            <Compass className="h-5 w-5" style={{ color: activeStratum.palette.accent }} />
          </div>
          <div>
            {/* Right Controls: Download CV, Audio Toggle & View Mode Switch */}
            <div className="flex items-center gap-2">
            <a
                href={`${import.meta.env.BASE_URL}c0ugarclaw_CV.pdf`}
                download="c0ugarclaw_CV.pdf"
                onClick={() => retroAudio.playChime()}
                className="pixel-btn border-2 border-emerald-400 bg-emerald-950/90 px-2.5 py-1.5 text-[10px] font-bold text-emerald-300 hover:bg-emerald-900"
            >
                [↓] CV
            </a>

            {/* Existing Audio Mute/Unmute Button */}
            <button
                type="button"
                onClick={onToggleMute}
                className="..."
            >
                {/* ... */}
            </button>

            {/* Existing RPG / Seamless Page Toggle Button */}
            <button
                type="button"
                onClick={() => onToggleViewMode(viewMode === 'rpg' ? 'scroll' : 'rpg')}
                className="..."
            >
                {/* ... */}
            </button>
            </div>
            <p className="hidden text-[11px] text-slate-400 sm:block">
              {activeStratum.subtitle}
            </p>
          </div>
        </div>

        {/* Center: Live Geothermal Telemetry Readouts */}
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-1.5 border-2 border-slate-800 bg-slate-900/90 px-2.5 py-1">
            <span className="text-[10px] uppercase text-slate-400">Depth</span>
            <span className="text-xs font-bold text-amber-300 sm:text-sm">
              {telemetry.depthKm.toLocaleString()} km
            </span>
          </div>

          <div className="flex items-center gap-1.5 border-2 border-slate-800 bg-slate-900/90 px-2.5 py-1">
            <Flame className="h-3.5 w-3.5 text-orange-400" />
            <span className="hidden text-[10px] uppercase text-slate-400 md:inline">Temp</span>
            <span className="text-xs font-bold text-orange-300 sm:text-sm">
              {telemetry.tempK.toLocaleString()} K
            </span>
          </div>

          <div className="hidden items-center gap-1.5 border-2 border-slate-800 bg-slate-900/90 px-2.5 py-1 sm:flex">
            <Gauge className="h-3.5 w-3.5 text-sky-400" />
            <span className="text-[10px] uppercase text-slate-400">Press</span>
            <span className="text-xs font-bold text-sky-300 sm:text-sm">
              {telemetry.pressureGpa} GPa
            </span>
          </div>
        </div>

        {/* Right: 8-bit Audio Toggle & RPG / Seamless Page Mode Switch */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? 'Enable 8-Bit Audio' : 'Mute 8-Bit Audio'}
            className="flex h-9 w-9 items-center justify-center border-2 border-slate-700 bg-slate-900 text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-slate-500" /> : <Volume2 className="h-4 w-4 text-amber-400" />}
          </button>

          <button
            type="button"
            onClick={handleModeSwitch}
            className="pixel-btn flex items-center gap-2 border-2 border-amber-400 bg-amber-500/15 px-3 py-2 text-[10px] text-amber-300"
          >
            {viewMode === 'rpg' ? (
              <>
                <ScrollText className="h-3.5 w-3.5" />
                <span>SEAMLESS PAGE</span>
              </>
            ) : (
              <>
                <Gamepad2 className="h-3.5 w-3.5" />
                <span>RPG MODE</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}