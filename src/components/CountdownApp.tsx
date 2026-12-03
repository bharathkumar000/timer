'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CountdownTimer } from '@/components/CountdownTimer';
import { EventItinerary } from '@/components/EventItinerary';
import { InaugurationScreen } from '@/components/InaugurationScreen';
import { OrganiserPanel } from '@/components/OrganiserPanel';
import { PixelConfetti } from '@/components/PixelConfetti';
import {
  PixelCalendar,
  PixelHourglass,
  PixelMapPin,
} from '@/components/PixelIcons';
import { VoxelEnvironment } from '@/components/VoxelEnvironment';
import { XpProgressBar } from '@/components/XpProgressBar';
import { HACKATHON_CONFIG } from '@/config/hackathon.config';
import {
  ADMIN_BROADCAST_CHANNEL,
  ADMIN_LOCAL_STORAGE_KEY,
  type AdminSettings,
  type AdminStatePayload,
  CEREMONY_LOCAL_STORAGE_KEY,
  type CeremonyStage,
  DEFAULT_ADMIN_SETTINGS,
  type LocalCeremonyState,
} from '@/utils/adminState';
import { pixelSound } from '@/utils/sound';
import { computeCountdownSnapshot } from '@/utils/time';

const DURATION_MS = HACKATHON_CONFIG.schedule.totalDurationMs; // 86,400,000 ms (24 hours)

function readLocalCeremony(): LocalCeremonyState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CEREMONY_LOCAL_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LocalCeremonyState;
  } catch {
    return null;
  }
}

function writeLocalCeremony(next: LocalCeremonyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CEREMONY_LOCAL_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function CountdownApp() {
  const [nowMs, setNowMs] = useState<number>(() =>
    Date.parse(HACKATHON_CONFIG.schedule.startTimeISO)
  );
  const [mounted, setMounted] = useState<boolean>(false);

  const [ceremony, setCeremony] = useState<LocalCeremonyState>({
    stage: 'READY',
    launchClickedAtMs: null,
    startTimestampMs: null,
    endTimestampMs: null,
  });

  // Rehearsal state never overwrites official ceremony timestamps
  const [rehearsalClickedAtMs, setRehearsalClickedAtMs] = useState<number | null>(null);

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [organiserOpen, setOrganiserOpen] = useState<boolean>(false);
  const [ceremonySoundEnabled, setCeremonySoundEnabled] = useState<boolean>(true);

  const [adminState, setAdminState] = useState<AdminStatePayload>({
    ...DEFAULT_ADMIN_SETTINGS,
    uploadedImages: [],
  });
  const [rotateIndex, setRotateIndex] = useState<number>(0);

  const lastBeepSecondRef = useRef<number | null>(null);
  const prevStateRef = useRef<string | null>(null);

  // Preload official logo and default background for offline smoothness
  useEffect(() => {
    const preload = (src: string) => {
      const img = new Image();
      img.src = src;
    };
    preload('/images/sustainiq-logo.png');
    preload('/images/timer-bg.png');
    if (adminState.selectedBackground) {
      preload(adminState.selectedBackground);
    }
  }, [adminState.selectedBackground]);

  // Restore persisted ceremony & admin settings from localStorage on mount
  useEffect(() => {
    let adminExplicitlyReady = false;
    try {
      const rawAdmin = window.localStorage.getItem(ADMIN_LOCAL_STORAGE_KEY);
      if (rawAdmin) {
        const parsed = JSON.parse(rawAdmin) as Partial<AdminSettings>;
        setAdminState((prev) => ({ ...prev, ...parsed }));
        if (parsed.ceremonyStage === 'READY') {
          adminExplicitlyReady = true;
        }
      }
    } catch {
      // Ignore storage errors
    }

    if (adminExplicitlyReady) {
      const ready: LocalCeremonyState = {
        stage: 'READY',
        launchClickedAtMs: null,
        startTimestampMs: null,
        endTimestampMs: null,
      };
      writeLocalCeremony(ready);
      setCeremony(ready);
      return;
    }

    const local = readLocalCeremony();
    if (local) {
      if (
        local.stage === 'LAUNCHING' &&
        local.launchClickedAtMs !== null &&
        Date.now() - local.launchClickedAtMs >= 7500
      ) {
        const startAt = local.launchClickedAtMs + 7500;
        const upgraded: LocalCeremonyState = {
          stage: Date.now() >= startAt + DURATION_MS ? 'COMPLETED' : 'RUNNING',
          launchClickedAtMs: local.launchClickedAtMs,
          startTimestampMs: startAt,
          endTimestampMs: startAt + DURATION_MS,
        };
        writeLocalCeremony(upgraded);
        setCeremony(upgraded);
      } else {
        setCeremony(local);
      }
    }
  }, []);

  // Real-time 1-second tick + tab visibility recalculation
  useEffect(() => {
    const syncClock = () => {
      setMounted(true);
      setNowMs(Date.now());
    };

    syncClock();
    const intervalId = window.setInterval(syncClock, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncClock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', syncClock);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', syncClock);
    };
  }, []);

  // Sync with backend /api/admin & cross-tab BroadcastChannel
  useEffect(() => {
    const applyServerState = (data: AdminStatePayload, fromBroadcast = false) => {
      setAdminState((prev) => ({
        ...prev,
        ...data,
        // Keep locally persisted background if server returned default on cold start
        selectedBackground:
          fromBroadcast || data.selectedBackground !== DEFAULT_ADMIN_SETTINGS.selectedBackground
            ? data.selectedBackground
            : prev.selectedBackground,
      }));
      if (data.ceremonyStage === 'RUNNING' && data.customStartISO && data.customEndISO) {
        const startAt = Date.parse(data.customStartISO);
        const endAt = Date.parse(data.customEndISO);
        const nextStage: CeremonyStage = Date.now() >= endAt ? 'COMPLETED' : 'RUNNING';
        const synced: LocalCeremonyState = {
          stage: nextStage,
          launchClickedAtMs: data.launchClickedAtMs ?? startAt - 7500,
          startTimestampMs: startAt,
          endTimestampMs: endAt,
        };
        writeLocalCeremony(synced);
        setCeremony(synced);
      } else if (
        data.ceremonyStage === 'LAUNCHING' &&
        data.launchClickedAtMs !== null
      ) {
        const synced: LocalCeremonyState = {
          stage: 'LAUNCHING',
          launchClickedAtMs: data.launchClickedAtMs,
          startTimestampMs: data.launchClickedAtMs + 7500,
          endTimestampMs: data.launchClickedAtMs + 7500 + DURATION_MS,
        };
        writeLocalCeremony(synced);
        setCeremony(synced);
      } else if (fromBroadcast && data.ceremonyStage === 'READY') {
        const reset: LocalCeremonyState = {
          stage: 'READY',
          launchClickedAtMs: null,
          startTimestampMs: null,
          endTimestampMs: null,
        };
        writeLocalCeremony(reset);
        setCeremony(reset);
      }
    };

    const fetchAdmin = async (fromBroadcast = false) => {
      try {
        const res = await fetch('/api/admin', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as AdminStatePayload;
        applyServerState(data, fromBroadcast);
      } catch {
        // Offline fallback: rely on localStorage
      }
    };

    void fetchAdmin(false);
    const pollId = window.setInterval(() => {
      void fetchAdmin(false);
    }, 5000);

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(ADMIN_BROADCAST_CHANNEL);
      channel.onmessage = (event: MessageEvent<AdminSettings>) => {
        setAdminState((prev) => ({ ...prev, ...event.data }));
        if (event.data.ceremonyStage === 'READY') {
          const reset: LocalCeremonyState = {
            stage: 'READY',
            launchClickedAtMs: null,
            startTimestampMs: null,
            endTimestampMs: null,
          };
          writeLocalCeremony(reset);
          setCeremony(reset);
        } else if (
          event.data.ceremonyStage === 'RUNNING' &&
          event.data.customStartISO &&
          event.data.customEndISO
        ) {
          const startAt = Date.parse(event.data.customStartISO);
          const endAt = Date.parse(event.data.customEndISO);
          const synced: LocalCeremonyState = {
            stage: Date.now() >= endAt ? 'COMPLETED' : 'RUNNING',
            launchClickedAtMs: event.data.launchClickedAtMs ?? startAt - 7500,
            startTimestampMs: startAt,
            endTimestampMs: endAt,
          };
          writeLocalCeremony(synced);
          setCeremony(synced);
        }
      };
    } catch {
      // BroadcastChannel unsupported
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === ADMIN_LOCAL_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as AdminSettings;
          setAdminState((prev) => ({ ...prev, ...parsed }));
        } catch {
          // Ignore malformed JSON
        }
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.clearInterval(pollId);
      channel?.close();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Auto-rotate background images when enabled in /admin
  useEffect(() => {
    if (!adminState.autoRotate || adminState.uploadedImages.length <= 1) {
      return;
    }
    const intervalMs = Math.max(5, adminState.rotateIntervalSec) * 1000;
    const id = window.setInterval(() => {
      setRotateIndex((prev) => prev + 1);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [
    adminState.autoRotate,
    adminState.rotateIntervalSec,
    adminState.uploadedImages.length,
  ]);

  // Principal clicks "LET'S MINE!"
  const handleLaunchClick = useCallback(() => {
    if (ceremony.stage !== 'READY') return; // Prevent duplicate launches

    if (ceremonySoundEnabled) {
      pixelSound.unlock();
    }

    const clickedAt = Date.now();
    const startAt = clickedAt + 7500;
    const endAt = startAt + DURATION_MS;

    const launchingState: LocalCeremonyState = {
      stage: 'LAUNCHING',
      launchClickedAtMs: clickedAt,
      startTimestampMs: startAt,
      endTimestampMs: endAt,
    };

    writeLocalCeremony(launchingState);
    setCeremony(launchingState);

    void fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'ceremony_launch',
        launchClickedAtMs: clickedAt,
      }),
    }).catch(() => {});
  }, [ceremony.stage, ceremonySoundEnabled]);

  // Sequence completes at 7.5 seconds -> transition to RUNNING (or end rehearsal)
  const handleSequenceComplete = useCallback(() => {
    if (rehearsalClickedAtMs !== null) {
      setRehearsalClickedAtMs(null);
      return;
    }

    setCeremony((prev) => {
      const startAt = prev.startTimestampMs ?? Date.now();
      const endAt = prev.endTimestampMs ?? startAt + DURATION_MS;
      const runningState: LocalCeremonyState = {
        stage: Date.now() >= endAt ? 'COMPLETED' : 'RUNNING',
        launchClickedAtMs: prev.launchClickedAtMs,
        startTimestampMs: startAt,
        endTimestampMs: endAt,
      };
      writeLocalCeremony(runningState);
      return runningState;
    });

    void fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'ceremony_running' }),
    }).catch(() => {});
  }, [rehearsalClickedAtMs]);

  // Transition RUNNING -> COMPLETED when endTimestampMs is reached
  useEffect(() => {
    if (
      ceremony.stage === 'RUNNING' &&
      ceremony.endTimestampMs !== null &&
      nowMs >= ceremony.endTimestampMs
    ) {
      const completed: LocalCeremonyState = {
        ...ceremony,
        stage: 'COMPLETED',
      };
      writeLocalCeremony(completed);
      setCeremony(completed);
    }
  }, [ceremony, nowMs]);

  const effectiveConfig = useMemo(() => {
    if (ceremony.startTimestampMs && ceremony.endTimestampMs) {
      return {
        ...HACKATHON_CONFIG,
        schedule: {
          ...HACKATHON_CONFIG.schedule,
          startTimeISO: new Date(ceremony.startTimestampMs).toISOString(),
          endTimeISO: new Date(ceremony.endTimestampMs).toISOString(),
        },
      };
    }
    return HACKATHON_CONFIG;
  }, [ceremony.startTimestampMs, ceremony.endTimestampMs]);

  const snapshot = useMemo(
    () => computeCountdownSnapshot(nowMs, effectiveConfig),
    [nowMs, effectiveConfig]
  );

  // Final 10-second audio ticks during RUNNING
  useEffect(() => {
    if (!mounted || !ceremonySoundEnabled || ceremony.stage !== 'RUNNING') {
      prevStateRef.current = snapshot.state;
      return;
    }

    if (
      snapshot.state === 'live' &&
      snapshot.totalRemainingSeconds <= 10 &&
      snapshot.totalRemainingSeconds > 0
    ) {
      if (lastBeepSecondRef.current !== snapshot.totalRemainingSeconds) {
        lastBeepSecondRef.current = snapshot.totalRemainingSeconds;
        pixelSound.playTick(snapshot.totalRemainingSeconds);
      }
    }

    if (prevStateRef.current === 'live' && snapshot.state === 'ended') {
      pixelSound.playEndFanfare();
    }

    prevStateRef.current = snapshot.state;
  }, [
    mounted,
    ceremonySoundEnabled,
    ceremony.stage,
    snapshot.state,
    snapshot.totalRemainingSeconds,
  ]);

  // Fullscreen sync
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {});
    } else {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  // Keyboard shortcuts: F (Fullscreen), H or O (Organiser Panel)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'h' || e.key === 'H' || e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        setOrganiserOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleFullscreen]);

  const handleStartRehearsal = useCallback(() => {
    setOrganiserOpen(false);
    if (ceremonySoundEnabled) {
      pixelSound.unlock();
    }
    setRehearsalClickedAtMs(Date.now());
  }, [ceremonySoundEnabled]);

  const handleConfirmResetCeremony = useCallback(() => {
    const resetState: LocalCeremonyState = {
      stage: 'READY',
      launchClickedAtMs: null,
      startTimestampMs: null,
      endTimestampMs: null,
    };
    writeLocalCeremony(resetState);
    setCeremony(resetState);
    setRehearsalClickedAtMs(null);
    setOrganiserOpen(false);

    void fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'ceremony_reset' }),
    }).catch(() => {});
  }, []);

  const handleApplyManualStartMs = useCallback((startMs: number) => {
    const endMs = startMs + DURATION_MS;
    const updated: LocalCeremonyState = {
      stage: Date.now() >= endMs ? 'COMPLETED' : 'RUNNING',
      launchClickedAtMs: startMs - 7500,
      startTimestampMs: startMs,
      endTimestampMs: endMs,
    };
    writeLocalCeremony(updated);
    setCeremony(updated);

    void fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update',
        ceremonyStage: updated.stage,
        launchClickedAtMs: updated.launchClickedAtMs,
        customStartISO: new Date(startMs).toISOString(),
        customEndISO: new Date(endMs).toISOString(),
      }),
    }).catch(() => {});
  }, []);

  const activeBackgroundUrl = useMemo(() => {
    if (adminState.autoRotate && adminState.uploadedImages.length > 0) {
      return adminState.uploadedImages[
        rotateIndex % adminState.uploadedImages.length
      ];
    }
    return adminState.selectedBackground;
  }, [
    adminState.autoRotate,
    adminState.selectedBackground,
    adminState.uploadedImages,
    rotateIndex,
  ]);

  const heading =
    snapshot.state === 'before'
      ? HACKATHON_CONFIG.copy.beforeHeading
      : snapshot.state === 'live'
        ? HACKATHON_CONFIG.copy.liveHeading
        : HACKATHON_CONFIG.copy.endedHeading;

  const isRehearsalActive = rehearsalClickedAtMs !== null;
  const showInauguration =
    mounted &&
    (isRehearsalActive ||
      ceremony.stage === 'READY' ||
      ceremony.stage === 'LAUNCHING');

  const showDashboard =
    mounted &&
    !isRehearsalActive &&
    (ceremony.stage === 'RUNNING' || ceremony.stage === 'COMPLETED');

  // Use /images/timer-bg.png (with partner logos & hero) on READY inauguration screen,
  // and clean landscape (activeBackgroundUrl) during LAUNCHING & RUNNING dashboard.
  const resolvedBackgroundUrl =
    ceremony.stage === 'READY' && !isRehearsalActive
      ? '/images/timer-bg.png'
      : activeBackgroundUrl;

  return (
    <div className="relative w-screen h-screen min-h-screen flex flex-col overflow-hidden bg-[#0b1610]">
      {/* High-Quality Voxel Landscape Background */}
      {mounted && resolvedBackgroundUrl ? (
        <div className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden">
          {ceremony.stage === 'READY' && !isRehearsalActive ? (
            <>
              {/* Soft blurred fill so 16:10 screens have no black bars */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolvedBackgroundUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover scale-105 blur-md opacity-70"
              />
              {/* Crisp uncropped 16:9 artwork so VVCE & inunity logos are never cut off */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolvedBackgroundUrl}
                alt="Sustain-IQ 2026 inauguration"
                className="relative w-full h-full object-contain transition-opacity duration-700"
              />
            </>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={resolvedBackgroundUrl}
              alt="Sustain-IQ 2026 voxel landscape"
              className="w-full h-full object-cover transition-opacity duration-700"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 38% 36%, rgba(6, 14, 10, 0.34) 0%, rgba(6, 14, 10, 0.12) 55%, rgba(6, 14, 10, 0.26) 100%)',
            }}
          />
        </div>
      ) : (
        <VoxelEnvironment phase={snapshot.environmentPhase} />
      )}

      {/* Initial Inauguration & Launch Ceremony Sequence */}
      {showInauguration && (
        <InaugurationScreen
          stage={isRehearsalActive ? 'LAUNCHING' : ceremony.stage}
          launchClickedAtMs={
            isRehearsalActive ? rehearsalClickedAtMs : ceremony.launchClickedAtMs
          }
          ceremonySoundEnabled={ceremonySoundEnabled}
          isRehearsal={isRehearsalActive}
          onLaunchClick={handleLaunchClick}
          onSequenceComplete={handleSequenceComplete}
        />
      )}

      {/* Pixelated Confetti when Hackathon Ends */}
      {showDashboard && snapshot.state === 'ended' && <PixelConfetti />}

      {/* Discreet Hidden Organiser Control Panel (Toggle via H or O) */}
      <OrganiserPanel
        visible={organiserOpen}
        ceremonyStage={ceremony.stage}
        isFullscreen={isFullscreen}
        soundEnabled={ceremonySoundEnabled}
        startTimestampMs={ceremony.startTimestampMs}
        onClose={() => setOrganiserOpen(false)}
        onToggleFullscreen={toggleFullscreen}
        onToggleSound={() => setCeremonySoundEnabled((prev) => !prev)}
        onStartRehearsal={handleStartRehearsal}
        onConfirmResetCeremony={handleConfirmResetCeremony}
        onApplyManualStartMs={handleApplyManualStartMs}
      />

      {/* Live Countdown Dashboard (Shown after ceremony completes) */}
      {showDashboard && (
        <main className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-[73fr_27fr] gap-4 lg:gap-5 px-4 sm:px-6 lg:px-8 py-4 lg:py-5 max-w-[3840px] w-full mx-auto min-h-0 animate-ceremony-line">
          {/* LEFT MAIN SECTION (73%) */}
          <div className="flex flex-col items-center justify-between pt-2 lg:pt-4 pb-1 lg:pb-2 gap-3 min-h-0">
            {/* Official Sustain-IQ 2026 Logo + Subtitle */}
            <header className="text-center flex flex-col items-center my-auto pt-4 sm:pt-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/sustainiq-logo.png"
                alt="SUSTAIN-IQ 2026 — Mine Ideas, Craft the Future."
                className="w-[clamp(240px,30vw,460px)] h-auto drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)] select-none pointer-events-none"
              />

              <p className="mt-1.5 font-heading font-bold text-[clamp(0.8rem,1.25vw,1.35rem)] tracking-[0.2em] text-white uppercase text-shadow-poster">
                {HACKATHON_CONFIG.event.subtitle}
              </p>
            </header>

            {/* Lower Group: Massive Live Countdown + XP Bar + Event Info */}
            <div className="w-full flex flex-col items-center gap-3 sm:gap-3.5 mt-auto">
              <div className="w-full">
                <CountdownTimer
                  hours={snapshot.hours}
                  minutes={snapshot.minutes}
                  seconds={snapshot.seconds}
                  state={snapshot.state}
                  warningLevel={snapshot.warningLevel}
                  heading={heading}
                  liveBadgeText={HACKATHON_CONFIG.copy.liveBadge}
                  endedSubheading={HACKATHON_CONFIG.copy.endedSubheading}
                />
              </div>

              <div className="w-full">
                <XpProgressBar
                  progressPercent={snapshot.progressPercent}
                  elapsedFormatted={snapshot.elapsedFormatted}
                  remainingFormatted={snapshot.remainingFormatted}
                  totalFormatted={snapshot.totalFormatted}
                />
              </div>

              <footer className="w-full max-w-[780px] mx-auto">
                <div className="voxel-stone-panel px-3.5 py-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs sm:text-sm font-medium text-amber-50">
                  <div className="inline-flex items-center gap-2">
                    <PixelCalendar className="w-4 h-4 shrink-0" />
                    <span>{HACKATHON_CONFIG.event.dates}</span>
                  </div>

                  <span className="hidden sm:inline text-white/30">|</span>

                  <div className="inline-flex items-center gap-2">
                    <PixelMapPin className="w-4 h-4 shrink-0" />
                    <span>{HACKATHON_CONFIG.event.venue}</span>
                  </div>

                  <span className="hidden sm:inline text-white/30">|</span>

                  <div className="inline-flex items-center gap-2">
                    <PixelHourglass className="w-4 h-4 shrink-0" />
                    <span>{HACKATHON_CONFIG.event.category}</span>
                  </div>
                </div>
              </footer>
            </div>
          </div>

          {/* RIGHT ITINERARY SECTION (27%) */}
          <div className="min-h-0 flex flex-col">
            <EventItinerary nowMs={nowMs} />
          </div>
        </main>
      )}
    </div>
  );
}
