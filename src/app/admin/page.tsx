'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { PixelPickaxe } from '@/components/PixelIcons';
import { HACKATHON_CONFIG } from '@/config/hackathon.config';
import {
  ADMIN_LOCAL_STORAGE_KEY,
  type AdminSettings,
  type AdminStatePayload,
  broadcastAdminUpdate,
  CEREMONY_LOCAL_STORAGE_KEY,
  DEFAULT_ADMIN_SETTINGS,
} from '@/utils/adminState';
import { computeCountdownSnapshot } from '@/utils/time';

const ROTATE_OPTIONS = [
  { label: 'Every 10 sec', value: 10 },
  { label: 'Every 30 sec', value: 30 },
  { label: 'Every 1 min', value: 60 },
  { label: 'Every 5 min', value: 300 },
  { label: 'Every 15 min', value: 900 },
  { label: 'Every 30 min', value: 1800 },
  { label: 'Every 1 hour', value: 3600 },
];

export default function AdminPage() {
  const [state, setState] = useState<AdminStatePayload>({
    ...DEFAULT_ADMIN_SETTINGS,
    uploadedImages: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [uploading, setUploading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmingCeremonyReset, setConfirmingCeremonyReset] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);
  const [nowMs, setNowMs] = useState<number>(() =>
    Date.parse(HACKATHON_CONFIG.schedule.startTimeISO)
  );

  const fetchAdminState = useCallback(async () => {
    try {
      const res = await fetch('/api/admin', { cache: 'no-store' });
      let nextState: AdminStatePayload = {
        ...DEFAULT_ADMIN_SETTINGS,
        uploadedImages: [],
      };
      if (res.ok) {
        nextState = (await res.json()) as AdminStatePayload;
      }
      // Merge persisted localStorage settings so serverless cold starts don't lose changes
      try {
        const raw = window.localStorage.getItem(ADMIN_LOCAL_STORAGE_KEY);
        if (raw) {
          const local = JSON.parse(raw) as Partial<AdminSettings>;
          nextState = {
            ...nextState,
            ...local,
            uploadedImages:
              local.selectedBackground &&
              !nextState.uploadedImages.includes(local.selectedBackground)
                ? [local.selectedBackground, ...nextState.uploadedImages]
                : nextState.uploadedImages,
          };
        }
      } catch {
        // Ignore storage errors
      }
      setState(nextState);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAdminState();
    setMounted(true);
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [fetchAdminState]);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const updateAdmin = async (payload: Record<string, unknown>, toast: string) => {
    // Apply optimistically to localStorage + BroadcastChannel so it always works on serverless
    const action = payload.action as string | undefined;
    let optimistic: AdminStatePayload = { ...state };

    if (action === 'start_now') {
      const now = Date.now();
      optimistic = {
        ...state,
        ceremonyStage: 'RUNNING',
        launchClickedAtMs: now - 7500,
        customStartISO: new Date(now).toISOString(),
        customEndISO: new Date(now + HACKATHON_CONFIG.schedule.totalDurationMs).toISOString(),
      };
    } else if (action === 'ceremony_reset' || action === 'reset_schedule') {
      optimistic = {
        ...state,
        ceremonyStage: 'READY',
        launchClickedAtMs: null,
        customStartISO: null,
        customEndISO: null,
      };
    } else {
      optimistic = {
        ...state,
        ...(payload.selectedBackground !== undefined && {
          selectedBackground: payload.selectedBackground as string | null,
        }),
        ...(payload.autoRotate !== undefined && {
          autoRotate: Boolean(payload.autoRotate),
        }),
        ...(payload.rotateIntervalSec !== undefined && {
          rotateIntervalSec: Number(payload.rotateIntervalSec) || 30,
        }),
      };
    }

    setState(optimistic);
    broadcastAdminUpdate({
      selectedBackground: optimistic.selectedBackground,
      autoRotate: optimistic.autoRotate,
      rotateIntervalSec: optimistic.rotateIntervalSec,
      customStartISO: optimistic.customStartISO,
      customEndISO: optimistic.customEndISO,
      ceremonyStage: optimistic.ceremonyStage,
      launchClickedAtMs: optimistic.launchClickedAtMs,
    });
    showToast(toast);

    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = (await res.json()) as AdminStatePayload;
        setState((prev) => ({
          ...data,
          uploadedImages: Array.from(
            new Set([...prev.uploadedImages, ...data.uploadedImages])
          ),
        }));
      }
    } catch {
      // Optimistic localStorage state already applied
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/backgrounds', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        showToast('Upload failed. Use PNG, JPG, WEBP, or GIF.');
        return;
      }
      const data = (await res.json()) as AdminStatePayload;
      setState(data);
      broadcastAdminUpdate({
        selectedBackground: data.selectedBackground,
        autoRotate: data.autoRotate,
        rotateIntervalSec: data.rotateIntervalSec,
        customStartISO: data.customStartISO,
        customEndISO: data.customEndISO,
        ceremonyStage: data.ceremonyStage,
        launchClickedAtMs: data.launchClickedAtMs,
      });
      showToast('Background uploaded & activated!');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteImage = async (url: string) => {
    const res = await fetch(
      `/api/backgrounds?url=${encodeURIComponent(url)}`,
      { method: 'DELETE' }
    );
    if (res.ok) {
      const data = (await res.json()) as AdminStatePayload;
      setState(data);
      broadcastAdminUpdate({
        selectedBackground: data.selectedBackground,
        autoRotate: data.autoRotate,
        rotateIntervalSec: data.rotateIntervalSec,
        customStartISO: data.customStartISO,
        customEndISO: data.customEndISO,
        ceremonyStage: data.ceremonyStage,
        launchClickedAtMs: data.launchClickedAtMs,
      });
      showToast('Background removed.');
    }
  };

  const effectiveConfig =
    state.customStartISO && state.customEndISO
      ? {
          ...HACKATHON_CONFIG,
          schedule: {
            ...HACKATHON_CONFIG.schedule,
            startTimeISO: state.customStartISO,
            endTimeISO: state.customEndISO,
          },
        }
      : HACKATHON_CONFIG;

  const snapshot = computeCountdownSnapshot(nowMs, effectiveConfig);

  return (
    <div className="min-h-screen w-full bg-[#132a17] text-[#2b1708] p-4 sm:p-6 lg:p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        {/* Top Admin Header */}
        <header className="voxel-wood-frame voxel-grass-cap p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/sustainiq-logo.png"
              alt="SUSTAIN-IQ 2026"
              className="w-20 sm:w-24 h-auto shrink-0 drop-shadow-md"
            />
            <div>
              <h1 className="text-sm sm:text-lg text-[#ffd93d] pixel-outline-sm">
                SUSTAIN-IQ 2026 — ADMIN
              </h1>
              <p className="text-[8px] sm:text-[10px] text-amber-100 mt-1">
                BACKGROUND &amp; HACKATHON TIMER CONTROL
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="px-4 py-2.5 text-[10px] sm:text-xs bg-[#5ee64d] hover:bg-[#75f266] text-[#0c2609] border-2 border-black shadow-[0_4px_0_#1b4d16] active:translate-y-0.5"
          >
            OPEN LIVE TIMER →
          </Link>
        </header>

        {/* Status Toast */}
        {statusMessage && (
          <div className="px-4 py-2.5 bg-[#5ee64d] border-4 border-black text-[10px] sm:text-xs text-[#0c2609] shadow-[4px_4px_0_#000]">
            {statusMessage}
          </div>
        )}

        {/* Section 1: Hackathon Start / Schedule Controls */}
        <section className="voxel-wood-frame p-3 sm:p-4">
          <div className="voxel-parchment p-4 sm:p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#c9b589] pb-3">
              <div className="flex items-center gap-2.5">
                <PixelPickaxe className="w-6 h-6" />
                <h2 className="text-xs sm:text-sm text-[#2b1708]">
                  TIMER CONTROL &amp; START TRIGGER
                </h2>
              </div>

              <div className="px-3 py-1 bg-[#1e120a] text-[#5ee64d] text-[9px] sm:text-[10px] border-2 border-black">
                {mounted
                  ? `STATE: ${snapshot.state.toUpperCase()} (${snapshot.hours}:${snapshot.minutes}:${snapshot.seconds})`
                  : 'STATE: -- (--:--:--)'}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  void updateAdmin(
                    { action: 'start_now' },
                    'Hackathon STARTED! 24-hour countdown is now LIVE.'
                  )
                }
                className="px-5 py-3 text-[10px] sm:text-xs bg-[#38b832] hover:bg-[#49cf42] text-white border-4 border-black shadow-[0_4px_0_#143d11] cursor-pointer active:translate-y-0.5 pixel-outline-sm"
              >
                ▶ START HACKATHON NOW (24H)
              </button>

              {!confirmingCeremonyReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingCeremonyReset(true)}
                  className="px-4 py-3 text-[10px] sm:text-xs bg-[#b91c1c] hover:bg-[#dc2626] text-white border-4 border-black shadow-[0_4px_0_#450a0a] cursor-pointer active:translate-y-0.5"
                >
                  ↺ RESET 3-2-1 CEREMONY
                </button>
              ) : (
                <div className="flex items-center gap-2 p-1.5 bg-red-950 border-2 border-red-500 rounded">
                  <span className="text-[10px] text-red-100 font-semibold px-1">
                    Reset to LET&apos;S MINE! screen?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingCeremonyReset(false);
                      try {
                        window.localStorage.removeItem(CEREMONY_LOCAL_STORAGE_KEY);
                      } catch {
                        // Ignore storage errors
                      }
                      void updateAdmin(
                        { action: 'ceremony_reset' },
                        'Ceremony reset! Main screen is back to LET’S MINE! (3-2-1 ready).'
                      );
                    }}
                    className="px-3 py-1.5 text-[10px] bg-red-600 hover:bg-red-500 text-white font-bold border border-black cursor-pointer"
                  >
                    CONFIRM RESET
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingCeremonyReset(false)}
                    className="px-2.5 py-1.5 text-[10px] bg-slate-700 hover:bg-slate-600 text-white border border-black cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <p className="text-[8px] sm:text-[9px] text-[#5c3a1b] leading-relaxed">
              {state.customStartISO
                ? `Active Override: Started at ${new Date(state.customStartISO).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`
                : `Official Schedule: ${HACKATHON_CONFIG.schedule.startTimeISO} → ${HACKATHON_CONFIG.schedule.endTimeISO}`}
            </p>
          </div>
        </section>

        {/* Section 2: Background Upload + Auto-Rotate + Gallery */}
        <section className="voxel-wood-frame p-3 sm:p-4">
          <div className="voxel-parchment p-4 sm:p-5 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#c9b589] pb-3">
              <h2 className="text-xs sm:text-sm text-[#2b1708]">
                BACKGROUND IMAGE &amp; AUTO-ROTATION
              </h2>
              <span className="text-[8px] sm:text-[9px] text-[#5c3a1b]">
                {state.uploadedImages.length} UPLOADED IMAGE(S)
              </span>
            </div>

            {/* Upload + Auto-Rotate Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Upload Box */}
              <label className="flex flex-col items-center justify-center gap-2 p-4 bg-[#ebe0c5] hover:bg-[#f5ebd1] border-4 border-dashed border-[#6b4226] cursor-pointer text-center transition-colors">
                <span className="text-[10px] sm:text-xs text-[#2b1708]">
                  {uploading ? 'UPLOADING...' : '+ UPLOAD NEW BACKGROUND'}
                </span>
                <span className="text-[8px] text-[#5c3a1b]">
                  PNG, JPG, WEBP, GIF (16:9 recommended)
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => void handleFileUpload(e)}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              {/* Auto-Rotate ("Change Every Time") */}
              <div className="flex flex-col justify-between gap-3 p-4 bg-[#ebe0c5] border-4 border-[#6b4226]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] sm:text-[10px] text-[#2b1708]">
                    CHANGE EVERY TIME (AUTO-ROTATE)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void updateAdmin(
                        { action: 'update', autoRotate: !state.autoRotate },
                        !state.autoRotate
                          ? 'Auto-rotate enabled!'
                          : 'Auto-rotate disabled.'
                      )
                    }
                    className={`px-3 py-1.5 text-[9px] border-2 border-black cursor-pointer ${
                      state.autoRotate
                        ? 'bg-[#38b832] text-white'
                        : 'bg-[#4a5159] text-slate-200'
                    }`}
                  >
                    {state.autoRotate ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="rotate-interval"
                    className="text-[8px] sm:text-[9px] text-[#5c3a1b]"
                  >
                    ROTATE INTERVAL:
                  </label>
                  <select
                    id="rotate-interval"
                    value={state.rotateIntervalSec}
                    onChange={(e) =>
                      void updateAdmin(
                        {
                          action: 'update',
                          rotateIntervalSec: Number(e.target.value),
                        },
                        `Rotation interval set to ${e.target.options[e.target.selectedIndex].text}.`
                      )
                    }
                    className="px-2.5 py-1.5 text-[9px] bg-[#14181c] text-[#5ee64d] border-2 border-black cursor-pointer"
                  >
                    {ROTATE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Uploaded Gallery + Default Voxel Option */}
            {loading ? (
              <p className="text-[10px] text-[#5c3a1b]">Loading backgrounds...</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Default Dynamic Voxel World Card */}
                <div
                  className={`flex flex-col justify-between p-2.5 border-4 ${
                    state.selectedBackground === null && !state.autoRotate
                      ? 'bg-[#8ef052] border-[#1f5c2e]'
                      : 'bg-[#f8f0dc] border-[#6b4226]'
                  }`}
                >
                  <div className="h-32 w-full bg-gradient-to-b from-[#1e88e5] via-[#6ec3f7] to-[#4eb83b] border-2 border-black flex items-center justify-center p-2 text-center">
                    <span className="text-[9px] text-white pixel-outline-sm">
                      DEFAULT DYNAMIC VOXEL WORLD
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-[8px] text-[#2b1708]">
                      Dynamic IST Sky
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void updateAdmin(
                          {
                            action: 'update',
                            selectedBackground: null,
                            autoRotate: false,
                          },
                          'Switched to Default Dynamic Voxel World.'
                        )
                      }
                      className="px-2.5 py-1 text-[8px] bg-[#2f7d24] text-white border-2 border-black cursor-pointer"
                    >
                      {state.selectedBackground === null && !state.autoRotate
                        ? 'ACTIVE'
                        : 'USE DEFAULT'}
                    </button>
                  </div>
                </div>

                {/* Uploaded Image Cards */}
                {state.uploadedImages.map((url) => {
                  const isActive =
                    state.selectedBackground === url && !state.autoRotate;
                  const fileName = url.split('/').pop() ?? url;
                  return (
                    <div
                      key={url}
                      className={`flex flex-col justify-between p-2.5 border-4 ${
                        isActive
                          ? 'bg-[#8ef052] border-[#1f5c2e]'
                          : 'bg-[#f8f0dc] border-[#6b4226]'
                      }`}
                    >
                      <div className="h-32 w-full bg-black border-2 border-black overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={fileName}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span
                          className="text-[8px] text-[#2b1708] truncate max-w-[120px]"
                          title={fileName}
                        >
                          {fileName}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void updateAdmin(
                                {
                                  action: 'update',
                                  selectedBackground: url,
                                  autoRotate: false,
                                },
                                'Background selected!'
                              )
                            }
                            className="px-2 py-1 text-[8px] bg-[#2f7d24] text-white border-2 border-black cursor-pointer"
                          >
                            {isActive ? 'ACTIVE' : 'SELECT'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteImage(url)}
                            className="px-2 py-1 text-[8px] bg-[#b91c1c] text-white border-2 border-black cursor-pointer"
                            title="Delete image"
                          >
                            DEL
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
