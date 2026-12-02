'use client';

import React from 'react';
import { type EventState, type WarningLevel } from '@/config/hackathon.config';
import { PixelPickaxe } from './PixelIcons';

interface CountdownTimerProps {
  hours: string;
  minutes: string;
  seconds: string;
  state: EventState;
  warningLevel: WarningLevel;
  heading: string;
  liveBadgeText: string;
  endedSubheading: string;
}

const WARNING_ACCENTS: Record<
  WarningLevel,
  {
    corner: string;
    headingColor: string;
    separatorColor: string;
    borderGlow: string;
  }
> = {
  normal: {
    corner: '#ffd83d',
    headingColor: '#fdf4dc',
    separatorColor: '#ffd83d',
    borderGlow: '',
  },
  yellow: {
    corner: '#facc15',
    headingColor: '#fef08a',
    separatorColor: '#facc15',
    borderGlow: 'ring-2 ring-yellow-400/70',
  },
  orange: {
    corner: '#fb923c',
    headingColor: '#fed7aa',
    separatorColor: '#fb923c',
    borderGlow: 'ring-2 ring-orange-400/80',
  },
  red: {
    corner: '#ef4444',
    headingColor: '#fecaca',
    separatorColor: '#ef4444',
    borderGlow: 'ring-4 ring-red-500/80',
  },
  critical: {
    corner: '#ef4444',
    headingColor: '#fecaca',
    separatorColor: '#ef4444',
    borderGlow: 'animate-critical-border',
  },
  final: {
    corner: '#ef4444',
    headingColor: '#fecaca',
    separatorColor: '#ef4444',
    borderGlow: 'animate-critical-border',
  },
};

const DigitCard: React.FC<{
  value: string;
  label: string;
  cornerColor: string;
  enlarged: boolean;
}> = ({ value, label, cornerColor, enlarged }) => {
  const [d1, d2] = value.split('');

  return (
    <div className="relative flex-1 min-w-0 voxel-parchment px-2.5 py-2.5 sm:py-3.5 lg:py-4 xl:py-5 flex flex-col items-center justify-center">
      {/* Subtle Golden Corner Rivets */}
      <span
        className="absolute top-1.5 left-1.5 w-2 h-2 rounded-xs border border-[#3a2312]"
        style={{ backgroundColor: cornerColor }}
      />
      <span
        className="absolute top-1.5 right-1.5 w-2 h-2 rounded-xs border border-[#3a2312]"
        style={{ backgroundColor: cornerColor }}
      />
      <span
        className="absolute bottom-1.5 left-1.5 w-2 h-2 rounded-xs border border-[#3a2312]"
        style={{ backgroundColor: cornerColor }}
      />
      <span
        className="absolute bottom-1.5 right-1.5 w-2 h-2 rounded-xs border border-[#3a2312]"
        style={{ backgroundColor: cornerColor }}
      />

      {/* Massive Bold Oxanium ExtraBold Digits */}
      <div
        className={`font-display font-extrabold flex items-center justify-center text-[#19120c] leading-none tabular-nums select-none transition-transform duration-200 ${
          enlarged
            ? 'text-[clamp(3rem,5.3vw,5.8rem)] scale-105'
            : 'text-[clamp(2.6rem,4.7vw,5.2rem)]'
        }`}
        style={{
          textShadow: '0 3px 0 rgba(120, 82, 42, 0.22)',
        }}
      >
        <span
          key={`d1-${d1}`}
          className="inline-block w-[0.68em] text-center animate-digit-pop"
        >
          {d1}
        </span>
        <span
          key={`d2-${d2}`}
          className="inline-block w-[0.68em] text-center animate-digit-pop"
        >
          {d2}
        </span>
      </div>

      <span className="mt-1.5 font-heading font-bold text-xs sm:text-sm tracking-[0.2em] text-[#5c3a1b]">
        {label}
      </span>
    </div>
  );
};

const TimerSeparator: React.FC<{ color: string }> = ({ color }) => (
  <div
    className="flex flex-col items-center justify-center gap-3 sm:gap-4 px-1 sm:px-2 shrink-0 select-none"
    aria-hidden="true"
  >
    <span
      className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-sm border-2 border-[#231308] shadow-md"
      style={{ backgroundColor: color }}
    />
    <span
      className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-sm border-2 border-[#231308] shadow-md"
      style={{ backgroundColor: color }}
    />
  </div>
);

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  hours,
  minutes,
  seconds,
  state,
  warningLevel,
  heading,
  liveBadgeText,
  endedSubheading,
}) => {
  const accent = WARNING_ACCENTS[warningLevel];
  const isFinal10s = state === 'live' && warningLevel === 'final';

  return (
    <section
      className={`relative w-full max-w-[780px] mx-auto voxel-wood-frame p-2.5 sm:p-3 lg:p-3.5 ${accent.borderGlow}`}
      aria-label="Hackathon Countdown Timer"
    >
      {/* Top Heading Banner with Pixel Pickaxes */}
      <div className="flex items-center justify-center gap-3 sm:gap-4 mb-3">
        <PixelPickaxe className="w-6 h-6 sm:w-8 sm:h-8 shrink-0" />

        <div className="flex items-center gap-3">
          {state === 'live' && (
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#123315] border border-[#5ee64d]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5ee64d] animate-live-dot" />
              <span className="font-heading font-bold text-xs text-[#5ee64d] tracking-wider">
                {liveBadgeText}
              </span>
            </div>
          )}

          <h2
            className="font-heading font-bold text-center text-sm sm:text-lg lg:text-xl tracking-[0.14em] uppercase text-shadow-poster"
            style={{ color: state === 'ended' ? '#ffd83d' : accent.headingColor }}
          >
            {heading}
          </h2>
        </div>

        <PixelPickaxe className="w-6 h-6 sm:w-8 sm:h-8 shrink-0" mirrored />
      </div>

      {/* Three Massive Parchment Timer Blocks + Separators */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2.5 lg:gap-3">
        <DigitCard
          value={hours}
          label="HOURS"
          cornerColor={accent.corner}
          enlarged={isFinal10s}
        />
        <TimerSeparator color={accent.separatorColor} />
        <DigitCard
          value={minutes}
          label="MINUTES"
          cornerColor={accent.corner}
          enlarged={isFinal10s}
        />
        <TimerSeparator color={accent.separatorColor} />
        <DigitCard
          value={seconds}
          label="SECONDS"
          cornerColor={accent.corner}
          enlarged={isFinal10s}
        />
      </div>

      {state === 'ended' && (
        <p className="mt-3 px-4 py-2 rounded-md bg-[#1e120a] border border-[#ffd83d] font-heading font-bold text-center text-xs sm:text-sm text-[#ffd83d] tracking-wider">
          {endedSubheading}
        </p>
      )}
    </section>
  );
};
