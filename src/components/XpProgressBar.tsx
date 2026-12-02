'use client';

import React from 'react';
import { HACKATHON_CONFIG } from '@/config/hackathon.config';

interface XpProgressBarProps {
  progressPercent: number;
  elapsedFormatted: string;
  remainingFormatted: string;
  totalFormatted: string;
  segments?: number;
}

export const XpProgressBar: React.FC<XpProgressBarProps> = ({
  progressPercent,
  elapsedFormatted,
  remainingFormatted,
  totalFormatted,
  segments = HACKATHON_CONFIG.ui.xpBarSegments,
}) => {
  const clamped = Math.min(100, Math.max(0, progressPercent));
  const filledSegments = Math.round((clamped / 100) * segments);

  return (
    <section
      className="w-full max-w-[960px] mx-auto"
      aria-label="Hackathon Progress"
    >
      <div className="voxel-stone-panel px-4 py-2.5">
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs sm:text-sm font-medium text-slate-200">
          <span className="font-heading font-bold text-[#84f538] tracking-wide">
            XP PROGRESS • {clamped.toFixed(1)}%
          </span>
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
            <span>
              Elapsed:{' '}
              <strong className="font-semibold text-amber-300 tabular-nums">
                {elapsedFormatted}
              </strong>
            </span>
            <span>
              Remaining:{' '}
              <strong className="font-semibold text-emerald-300 tabular-nums">
                {remainingFormatted}
              </strong>
            </span>
            <span className="hidden sm:inline text-slate-300">
              Total:{' '}
              <strong className="font-semibold text-sky-300 tabular-nums">
                {totalFormatted}
              </strong>
            </span>
          </div>
        </div>

        {/* Polished Segmented Minecraft XP Bar */}
        <div
          className="grid gap-1 p-1 rounded-md bg-[#0d1210] border border-black/80"
          style={{
            gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))`,
          }}
          role="progressbar"
          aria-valuenow={Math.round(clamped)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          {Array.from({ length: segments }).map((_, idx) => {
            const isFilled = idx < filledSegments;
            return (
              <div
                key={idx}
                className="h-3 sm:h-3.5 rounded-[2px] transition-colors duration-300"
                style={{
                  backgroundColor: isFilled ? '#68e838' : '#1f2824',
                  boxShadow: isFilled
                    ? 'inset 0 2px 0 rgba(255,255,255,0.45), 0 0 6px rgba(104,232,56,0.35)'
                    : 'inset 0 1px 0 rgba(0,0,0,0.4)',
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
