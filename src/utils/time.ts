import {
  type EnvironmentPhase,
  type EventState,
  HACKATHON_CONFIG,
  type HackathonConfig,
  type WarningLevel,
} from '../config/hackathon.config';

export interface CountdownSnapshot {
  state: EventState;
  warningLevel: WarningLevel;
  hours: string;
  minutes: string;
  seconds: string;
  totalRemainingSeconds: number;
  remainingMs: number;
  elapsedMs: number;
  totalDurationMs: number;
  progressPercent: number;
  elapsedFormatted: string;
  remainingFormatted: string;
  totalFormatted: string;
  istTimeFormatted: string;
  environmentPhase: EnvironmentPhase;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Formats milliseconds into HH:MM:SS (clamped at 0, zero-padded).
 * Supports durations >= 100 hours cleanly if reused for longer events.
 */
export function formatDurationHMS(ms: number): {
  hours: string;
  minutes: string;
  seconds: string;
  formatted: string;
  totalSeconds: number;
} {
  const safeMs = Math.max(0, ms);
  const totalSeconds = Math.floor(safeMs / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  const hours = String(h).padStart(2, '0');
  const minutes = String(m).padStart(2, '0');
  const seconds = String(s).padStart(2, '0');

  return {
    hours,
    minutes,
    seconds,
    formatted: `${hours}:${minutes}:${seconds}`,
    totalSeconds,
  };
}

/**
 * Computes the current IST (UTC+05:30) hours and minutes deterministically
 * from a UTC epoch timestamp, without relying on the host OS timezone.
 */
export function getISTClock(nowMs: number): {
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
} {
  const istDate = new Date(nowMs + IST_OFFSET_MS);
  const hours = istDate.getUTCHours();
  const minutes = istDate.getUTCMinutes();
  const seconds = istDate.getUTCSeconds();

  const formatted = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} IST`;

  return { hours, minutes, seconds, formatted };
}

/**
 * Maps IST time-of-day to the dynamic voxel environment phase.
 */
export function getEnvironmentPhase(nowMs: number): EnvironmentPhase {
  const { hours, minutes } = getISTClock(nowMs);
  const totalMinutes = hours * 60 + minutes;

  if (totalMinutes >= 5 * 60 && totalMinutes < 7 * 60 + 30) {
    return 'early_morning'; // 05:00 - 07:29 IST
  }
  if (totalMinutes >= 7 * 60 + 30 && totalMinutes < 12 * 60) {
    return 'morning'; // 07:30 - 11:59 IST
  }
  if (totalMinutes >= 12 * 60 && totalMinutes < 16 * 60 + 30) {
    return 'afternoon'; // 12:00 - 16:29 IST
  }
  if (totalMinutes >= 16 * 60 + 30 && totalMinutes < 19 * 60) {
    return 'evening'; // 16:30 - 18:59 IST
  }
  return 'night'; // 19:00 - 04:59 IST
}

/**
 * Determines the warning level from remaining milliseconds.
 */
export function getWarningLevel(
  state: EventState,
  remainingMs: number,
  config: HackathonConfig = HACKATHON_CONFIG
): WarningLevel {
  if (state === 'ended') {
    return 'red';
  }
  if (state === 'before') {
    return 'normal';
  }

  const {
    finalThresholdMs,
    criticalThresholdMs,
    redThresholdMs,
    orangeThresholdMs,
    yellowThresholdMs,
  } = config.warnings;

  if (remainingMs <= finalThresholdMs) return 'final';
  if (remainingMs <= criticalThresholdMs) return 'critical';
  if (remainingMs <= redThresholdMs) return 'red';
  if (remainingMs <= orangeThresholdMs) return 'orange';
  if (remainingMs <= yellowThresholdMs) return 'yellow';
  return 'normal';
}

/**
 * Computes a complete, deterministic countdown snapshot from `nowMs` (`Date.now()`).
 * Prevents negative values and supports tab-resume recalculation.
 */
export function computeCountdownSnapshot(
  nowMs: number,
  config: HackathonConfig = HACKATHON_CONFIG,
  overridePhase?: EnvironmentPhase
): CountdownSnapshot {
  const startMs = Date.parse(config.schedule.startTimeISO);
  const endMs = Date.parse(config.schedule.endTimeISO);
  const totalDurationMs = Math.max(1, endMs - startMs);

  let state: EventState;
  let targetRemainingMs: number;
  let elapsedMs: number;
  let hackathonRemainingMs: number;

  if (nowMs < startMs) {
    state = 'before';
    targetRemainingMs = Math.max(0, startMs - nowMs);
    elapsedMs = 0;
    hackathonRemainingMs = totalDurationMs;
  } else if (nowMs < endMs) {
    state = 'live';
    targetRemainingMs = Math.max(0, endMs - nowMs);
    elapsedMs = Math.min(totalDurationMs, Math.max(0, nowMs - startMs));
    hackathonRemainingMs = targetRemainingMs;
  } else {
    state = 'ended';
    targetRemainingMs = 0;
    elapsedMs = totalDurationMs;
    hackathonRemainingMs = 0;
  }

  const displayHMS = formatDurationHMS(targetRemainingMs);
  const elapsedHMS = formatDurationHMS(elapsedMs);
  const remainingHMS = formatDurationHMS(hackathonRemainingMs);
  const totalHMS = formatDurationHMS(totalDurationMs);

  const rawProgress = (elapsedMs / totalDurationMs) * 100;
  const progressPercent = Math.min(100, Math.max(0, rawProgress));

  const istClock = getISTClock(nowMs);
  const environmentPhase = overridePhase ?? getEnvironmentPhase(nowMs);
  const warningLevel = getWarningLevel(state, targetRemainingMs, config);

  return {
    state,
    warningLevel,
    hours: displayHMS.hours,
    minutes: displayHMS.minutes,
    seconds: displayHMS.seconds,
    totalRemainingSeconds: displayHMS.totalSeconds,
    remainingMs: targetRemainingMs,
    elapsedMs,
    totalDurationMs,
    progressPercent,
    elapsedFormatted: elapsedHMS.formatted,
    remainingFormatted: remainingHMS.formatted,
    totalFormatted: totalHMS.formatted,
    istTimeFormatted: istClock.formatted,
    environmentPhase,
  };
}
