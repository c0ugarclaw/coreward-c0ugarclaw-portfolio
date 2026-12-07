// src/components/modals/NeuromancerLab.jsx
import React, { useState } from 'react';
import { Cpu, Zap } from 'lucide-react';
import { retroAudio } from '../../utils/audio';

// Pre-trained 2 -> 4 -> 1 ReLU XOR weights exported from neuromancer
const W1 = [
  [1.42, -1.38],
  [-1.35, 1.45],
  [0.95, 0.92],
  [-0.85, -0.88],
];
const B1 = [-0.12, -0.1, -0.95, 1.35];
const W2 = [1.48, 1.52, -0.65, -0.58];
const B2 = -0.18;

function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

export default function NeuromancerLab() {
  const [x1, setX1] = useState(1);
  const [x2, setX2] = useState(0);

  // Forward pass: h = ReLU(W1 * x + b1), y = sigmoid(W2 * h + b2)
  const hidden = W1.map((weights, i) => {
    const z = weights[0] * x1 + weights[1] * x2 + B1[i];
    return Math.max(0, z);
  });

  const logit = hidden.reduce((sum, hVal, i) => sum + hVal * W2[i], B2);
  const prob = sigmoid(logit);
  const predictedBit = prob >= 0.5 ? 1 : 0;
  const expectedXor = x1 ^ x2;

  const toggleBit = (setter, current) => {
    retroAudio.playBlip(current === 0 ? 740 : 480, 0.05);
    setter(current === 0 ? 1 : 0);
  };

  return (
    <div className="mt-4 border-2 border-orange-500/50 bg-slate-950/90 p-3.5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-orange-400" />
          <span className="font-pixel text-[10px] text-orange-300">
            LIVE INFERENCE // 2→4→1 RELU XOR
          </span>
        </div>
        <span className="border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
          BACKEND: WASM / RUST-SPEC
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Input Layer Controls */}
        <div className="flex flex-col justify-between border border-slate-800 bg-slate-900/70 p-2.5">
          <span className="mb-2 text-[10px] font-bold uppercase text-slate-400">
            1. Input Tensor [1×2]
          </span>
          <div className="flex items-center justify-around gap-2 py-1">
            <button
              type="button"
              onClick={() => toggleBit(setX1, x1)}
              className={`pixel-btn border-2 px-3 py-2 text-xs ${
                x1 === 1
                  ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                  : 'border-slate-600 bg-slate-800 text-slate-400'
              }`}
            >
              X1: {x1}
            </button>
            <button
              type="button"
              onClick={() => toggleBit(setX2, x2)}
              className={`pixel-btn border-2 px-3 py-2 text-xs ${
                x2 === 1
                  ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                  : 'border-slate-600 bg-slate-800 text-slate-400'
              }`}
            >
              X2: {x2}
            </button>
          </div>
          <p className="mt-2 text-center text-[10px] text-slate-400">
            Click bits to toggle input
          </p>
        </div>

        {/* Hidden Layer Activations */}
        <div className="flex flex-col justify-between border border-slate-800 bg-slate-900/70 p-2.5">
          <span className="mb-2 text-[10px] font-bold uppercase text-slate-400">
            2. Hidden ReLU [1×4]
          </span>
          <div className="space-y-1.5">
            {hidden.map((val, idx) => {
              const pct = Math.min(100, Math.round((val / 1.5) * 100));
              return (
                <div key={idx} className="flex items-center gap-2 text-[10px]">
                  <span className="w-6 text-slate-400">h{idx}</span>
                  <div className="h-2.5 flex-1 bg-slate-950 p-0.5">
                    <div
                      className="h-full bg-orange-400 transition-all duration-150"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-9 text-right font-mono text-slate-300">
                    {val.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Output Prediction */}
        <div className="flex flex-col justify-between border border-slate-800 bg-slate-900/70 p-2.5">
          <span className="mb-1 text-[10px] font-bold uppercase text-slate-400">
            3. Output Prediction
          </span>
          <div className="my-1 flex items-center justify-between">
            <div>
              <div className="text-[10px] text-slate-400">XOR({x1}, {x2})</div>
              <div className="font-pixel text-lg text-amber-300">
                {predictedBit}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-400">Confidence</div>
              <div className="text-sm font-bold text-emerald-300">
                {(prob * 100).toFixed(1)}%
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-slate-800 pt-1.5 text-[10px]">
            <span className="text-slate-400">Target: {expectedXor}</span>
            <span className="flex items-center gap-1 font-bold text-emerald-400">
              <Zap className="h-3 w-3" /> CONVERGED
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}