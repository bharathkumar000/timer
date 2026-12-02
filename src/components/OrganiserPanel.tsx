'use client';

import React, { useState } from 'react';
import { type CeremonyStage } from '@/utils/adminState';

interface OrganiserPanelProps {
  visible: boolean;
  ceremonyStage: CeremonyStage;
  isFullscreen: boolean;
  soundEnabled: boolean;
  startTimestampMs: number | null;
  onClose: () => void;
  onToggleFullscreen: () => void;
  onToggleSound: () => void;
  onStartRehearsal: () => void;
  onConfirmResetCeremony: () => void;
  onApplyManualStartMs: (startMs: number) => void;
}

export const OrganiserPanel: React.FC<OrganiserPanelProps> = ({
  visible,
  ceremonyStage,
  isFullscreen,
  soundEnabled,
  startTimestampMs,
  onClose,
  onToggleFullscreen,
  onToggleSound,
  onStartRehearsal,
  onConfirmResetCeremony,
  onApplyManualStartMs,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [manualInput, setManualInput] = useState('');

  if (!visible) return null;

  const handleApplyTimestamp = () => {
    if (!manualInput) return;
    const parsed = Date.parse(manualInput);
    if (!Number.isNaN(parsed)) {
      onApplyManualStartMs(parsed);
      setManualInput('');
    }
  };

  return (
    <div
      className="fixed top-4 right-4 z-50 w-80 voxel-stone-panel p-4 text-slate-100 shadow-2xl"
      role="dialog"
      aria-label="Organiser Controls"
    >
      <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-3">
        <span className="font-heading font-bold text-xs tracking-wider text-[#84f538]">
          ORGANISER CONTROLS [H]
        </span>
        <button
          type="button"
          onClick={onClose}
          className="px-2 py-0.5 text-xs bg-white/10 hover:bg-white/20 rounded cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="flex flex-col gap-2.5 text-xs">
        <div className="flex items-center justify-between text-[11px] text-slate-300">
          <span>Ceremony Stage:</span>
          <strong className="text-[#ffd83d]">{ceremonyStage}</strong>
        </div>

        {startTimestampMs && (
          <div className="text-[11px] text-slate-300">
            Official Start:{' '}
            <span className="text-emerald-300">
              {new Date(startTimestampMs).toLocaleTimeString('en-IN', {
                timeZone: 'Asia/Kolkata',
              })}{' '}
              IST
            </span>
          </div>
        )}

        {/* Fullscreen & Sound */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="px-2.5 py-2 rounded bg-[#6b4226] hover:bg-[#825231] text-amber-100 font-semibold border border-black cursor-pointer"
          >
            {isFullscreen ? 'Exit FS [F]' : 'Fullscreen [F]'}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`px-2.5 py-2 rounded font-semibold border border-black cursor-pointer ${
              soundEnabled
                ? 'bg-[#2f7d24] text-white'
                : 'bg-slate-700 text-slate-200'
            }`}
          >
            Sound: {soundEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Rehearsal Mode */}
        <button
          type="button"
          onClick={onStartRehearsal}
          className="w-full px-3 py-2 rounded bg-amber-500 hover:bg-amber-400 text-black font-bold border border-black cursor-pointer"
        >
          ▶ Rehearse Launch Animation
        </button>

        {/* Manual Timestamp Correction */}
        <div className="pt-2 border-t border-white/15 flex flex-col gap-1.5">
          <label
            htmlFor="manual-start-ts"
            className="text-[11px] font-medium text-slate-300"
          >
            Emergency Start Time Override:
          </label>
          <div className="flex gap-1.5">
            <input
              id="manual-start-ts"
              type="datetime-local"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              className="flex-1 min-w-0 px-2 py-1 rounded bg-black/50 border border-white/20 text-[11px] text-white"
            />
            <button
              type="button"
              onClick={handleApplyTimestamp}
              className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold text-[11px] cursor-pointer"
            >
              Set
            </button>
          </div>
        </div>

        {/* Reset Ceremony (Protected by Explicit Confirmation) */}
        <div className="pt-2 border-t border-white/15">
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="w-full px-3 py-2 rounded bg-red-900/70 hover:bg-red-800 text-red-100 font-semibold border border-red-500/40 cursor-pointer"
            >
              Reset Ceremony…
            </button>
          ) : (
            <div className="flex flex-col gap-1.5 p-2 rounded bg-red-950/90 border border-red-500">
              <p className="text-[11px] text-red-200 font-semibold">
                Confirm reset? This clears the live timer!
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingReset(false);
                    onConfirmResetCeremony();
                  }}
                  className="px-2 py-1.5 rounded bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer"
                >
                  CONFIRM
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="px-2 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
