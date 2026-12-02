import { describe, expect, it } from 'vitest';
import { HACKATHON_CONFIG } from '../config/hackathon.config';
import {
  computeCountdownSnapshot,
  formatDurationHMS,
  getEnvironmentPhase,
} from './time';

describe('formatDurationHMS', () => {
  it('formats zero and negative values as 00:00:00', () => {
    expect(formatDurationHMS(0).formatted).toBe('00:00:00');
    expect(formatDurationHMS(-5000).formatted).toBe('00:00:00');
  });

  it('formats 23:59:59 correctly', () => {
    const ms = (23 * 3600 + 59 * 60 + 59) * 1000;
    expect(formatDurationHMS(ms).formatted).toBe('23:59:59');
  });
});

describe('computeCountdownSnapshot', () => {
  const startMs = Date.parse(HACKATHON_CONFIG.schedule.startTimeISO);
  const endMs = Date.parse(HACKATHON_CONFIG.schedule.endTimeISO);

  it('returns BEFORE state before Dec 3, 2026 10:30 AM IST', () => {
    const oneHourBefore = startMs - 3600 * 1000;
    const snap = computeCountdownSnapshot(oneHourBefore);
    expect(snap.state).toBe('before');
    expect(snap.hours).toBe('01');
    expect(snap.minutes).toBe('00');
    expect(snap.seconds).toBe('00');
    expect(snap.progressPercent).toBe(0);
    expect(snap.warningLevel).toBe('normal');
  });

  it('returns LIVE state with 24h duration and accurate progress', () => {
    const halfway = startMs + 12 * 3600 * 1000;
    const snap = computeCountdownSnapshot(halfway);
    expect(snap.state).toBe('live');
    expect(snap.hours).toBe('12');
    expect(snap.minutes).toBe('00');
    expect(snap.seconds).toBe('00');
    expect(snap.progressPercent).toBeCloseTo(50, 4);
    expect(snap.warningLevel).toBe('normal');
  });

  it('transitions through all warning levels accurately', () => {
    expect(computeCountdownSnapshot(endMs - 7 * 3600 * 1000).warningLevel).toBe('normal');
    expect(computeCountdownSnapshot(endMs - 5 * 3600 * 1000).warningLevel).toBe('yellow');
    expect(computeCountdownSnapshot(endMs - 45 * 60 * 1000).warningLevel).toBe('orange');
    expect(computeCountdownSnapshot(endMs - 5 * 60 * 1000).warningLevel).toBe('red');
    expect(computeCountdownSnapshot(endMs - 30 * 1000).warningLevel).toBe('critical');
    expect(computeCountdownSnapshot(endMs - 8 * 1000).warningLevel).toBe('final');
  });

  it('returns ENDED state at and after Dec 4, 2026 10:30 AM IST', () => {
    const afterEnd = endMs + 10_000;
    const snap = computeCountdownSnapshot(afterEnd);
    expect(snap.state).toBe('ended');
    expect(snap.hours).toBe('00');
    expect(snap.minutes).toBe('00');
    expect(snap.seconds).toBe('00');
    expect(snap.progressPercent).toBe(100);
  });
});

describe('getEnvironmentPhase', () => {
  it('maps IST hours to the 5 dynamic environment phases', () => {
    expect(getEnvironmentPhase(Date.parse('2026-12-03T06:00:00+05:30'))).toBe('early_morning');
    expect(getEnvironmentPhase(Date.parse('2026-12-03T10:30:00+05:30'))).toBe('morning');
    expect(getEnvironmentPhase(Date.parse('2026-12-03T14:00:00+05:30'))).toBe('afternoon');
    expect(getEnvironmentPhase(Date.parse('2026-12-03T17:30:00+05:30'))).toBe('evening');
    expect(getEnvironmentPhase(Date.parse('2026-12-03T22:00:00+05:30'))).toBe('night');
  });
});
