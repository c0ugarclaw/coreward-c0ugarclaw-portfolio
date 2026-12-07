// src/App.jsx
import React, { useCallback, useState } from 'react';
import { STRATA, interpolateTelemetry } from './data/strata';
import { retroAudio } from './utils/audio';
import TelemetryHud from './components/layout/TelemetryHud';
import DepthGauge from './components/layout/DepthGauge';
import RpgCanvas from './components/rpg/RpgCanvas';
import SeamlessPage from './components/scroll/SeamlessPage';
import InspectionModal from './components/modals/InspectionModal';

export default function App() {
  const [viewMode, setViewMode] = useState('rpg'); // 'rpg' | 'scroll'
  const [activeStratumIndex, setActiveStratumIndex] = useState(0);
  const [telemetry, setTelemetry] = useState(() => interpolateTelemetry(0, 0));
  const [inspectedLandmark, setInspectedLandmark] = useState(null);
  const [isMuted, setIsMuted] = useState(false);

  const activeStratum = STRATA[activeStratumIndex] || STRATA[0];

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    retroAudio.setMuted(nextMuted);
  };

  const handleSelectStratum = useCallback(
    (idx) => {
      const clamped = Math.max(0, Math.min(STRATA.length - 1, idx));
      setActiveStratumIndex(clamped);
      setTelemetry(interpolateTelemetry(clamped, 0));

      if (viewMode === 'scroll') {
        const targetEl = document.getElementById(STRATA[clamped].id);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      }
    },
    [viewMode]
  );

  const handleToggleViewMode = (nextMode) => {
    setInspectedLandmark(null);
    setViewMode(nextMode);
    if (nextMode === 'rpg') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      setTelemetry(interpolateTelemetry(activeStratumIndex, 0));
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100">
      <TelemetryHud
        activeStratum={activeStratum}
        telemetry={telemetry}
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      <DepthGauge
        activeIndex={activeStratumIndex}
        onSelectStratum={handleSelectStratum}
      />

      {viewMode === 'rpg' ? (
        <div className="flex min-h-[calc(100vh-64px)] w-full flex-col items-center justify-center px-3 pb-20 lg:pb-6 lg:pl-6 lg:pr-52">
          <RpgCanvas
            activeStratumIndex={activeStratumIndex}
            onStratumChange={setActiveStratumIndex}
            onTelemetryUpdate={setTelemetry}
            onInspectLandmark={setInspectedLandmark}
            isModalOpen={Boolean(inspectedLandmark)}
          />
        </div>
      ) : (
        <SeamlessPage
          onStratumChange={setActiveStratumIndex}
          onTelemetryUpdate={setTelemetry}
        />
      )}

      <InspectionModal
        landmark={inspectedLandmark}
        stratum={activeStratum}
        onClose={() => setInspectedLandmark(null)}
      />
    </div>
  );
}