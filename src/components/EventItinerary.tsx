'use client';

import React, { useMemo, useState } from 'react';
import { HACKATHON_CONFIG, type ItineraryItem } from '@/config/hackathon.config';
import {
  PixelChest,
  PixelGrassBlock,
  PixelPickaxe,
  PixelRedFlag,
  PixelTrophy,
} from './PixelIcons';

interface EventItineraryProps {
  nowMs: number;
}

const DAY2_START_MS = Date.parse('2026-12-04T00:00:00+05:30');

function renderItineraryIcon(icon: ItineraryItem['icon']) {
  switch (icon) {
    case 'grass':
      return <PixelGrassBlock className="w-6 h-6 shrink-0" />;
    case 'flag':
      return <PixelRedFlag className="w-6 h-6 shrink-0" />;
    case 'pickaxe':
      return <PixelPickaxe className="w-6 h-6 shrink-0" />;
    case 'trophy':
      return <PixelTrophy className="w-6 h-6 shrink-0" />;
    case 'chest':
    default:
      return <PixelChest className="w-6 h-6 shrink-0" />;
  }
}

export const EventItinerary: React.FC<EventItineraryProps> = ({ nowMs }) => {
  // Strictly follow real Indian Standard Time (Asia/Kolkata, +05:30)
  const effectiveNowMs = nowMs;
  const autoDay: 'day1' | 'day2' = effectiveNowMs >= DAY2_START_MS ? 'day2' : 'day1';
  const [manualDay, setManualDay] = useState<'day1' | 'day2' | null>(null);
  const activeDay = manualDay ?? autoDay;

  const items =
    activeDay === 'day1'
      ? HACKATHON_CONFIG.itinerary.day1
      : HACKATHON_CONFIG.itinerary.day2;

  const allItems = useMemo(
    () => [...HACKATHON_CONFIG.itinerary.day1, ...HACKATHON_CONFIG.itinerary.day2],
    []
  );

  // Determine current active item and UP NEXT across the full schedule
  const { activeId, upNextItem } = useMemo(() => {
    let current: ItineraryItem | null = null;
    let next: ItineraryItem | null = null;

    for (let i = 0; i < allItems.length; i++) {
      const item = allItems[i];
      const start = Date.parse(item.startISO);
      const end = Date.parse(item.endISO);
      if (effectiveNowMs >= start && effectiveNowMs < end) {
        current = item;
        next = allItems[i + 1] ?? null;
        break;
      }
      if (effectiveNowMs < start && !next) {
        next = item;
        break;
      }
    }

    return {
      activeId: current?.id ?? null,
      upNextItem: next,
    };
  }, [allItems, effectiveNowMs]);

  return (
    <aside
      className="relative w-full h-full flex flex-col voxel-wood-frame voxel-grass-cap p-2 sm:p-2.5 min-h-0"
      aria-label="Event Itinerary"
    >
      {/* Header */}
      <div className="px-2 py-2 text-center border-b border-[#2b1708]/60 shrink-0">
        <h3 className="font-heading font-bold text-sm sm:text-base lg:text-lg text-white tracking-wide text-shadow-poster">
          Event Itinerary
        </h3>
      </div>

      {/* Parchment Body */}
      <div className="flex-1 voxel-parchment p-3 flex flex-col justify-start min-h-0 overflow-hidden">
        {/* Day 1 / Day 2 Tabs */}
        <div className="grid grid-cols-2 gap-2 mb-3 shrink-0">
          <button
            type="button"
            onClick={() => setManualDay('day1')}
            className={`font-heading font-bold py-1.5 text-xs sm:text-sm rounded-md border-2 cursor-pointer transition-colors ${
              activeDay === 'day1'
                ? 'bg-[#2f7d24] text-white border-[#174211] shadow-sm'
                : 'bg-[#ebe0c5] hover:bg-[#f5ebd1] text-[#3a2312] border-[#8b633c]'
            }`}
          >
            Day 1 • Dec 03
          </button>
          <button
            type="button"
            onClick={() => setManualDay('day2')}
            className={`font-heading font-bold py-1.5 text-xs sm:text-sm rounded-md border-2 cursor-pointer transition-colors ${
              activeDay === 'day2'
                ? 'bg-[#2f7d24] text-white border-[#174211] shadow-sm'
                : 'bg-[#ebe0c5] hover:bg-[#f5ebd1] text-[#3a2312] border-[#8b633c]'
            }`}
          >
            Day 2 • Dec 04
          </button>
        </div>

        {/* Scrollable Top-Aligned Timeline */}
        <div className="relative flex-1 overflow-y-auto pr-1">
          {/* Subtle vertical timeline line */}
          <div
            className="absolute left-[18px] top-4 bottom-4 w-[2px] bg-[#b89b6a]/60 pointer-events-none"
            aria-hidden="true"
          />

          <div className="flex flex-col justify-start gap-2.5">
            {items.map((item) => {
              const start = Date.parse(item.startISO);
              const end = Date.parse(item.endISO);
              const isActive = item.id === activeId;
              const isCompleted = effectiveNowMs >= end && !isActive;
              const isUpcoming = effectiveNowMs < start;

              return (
                <div
                  key={item.id}
                  className={`relative flex items-start gap-3 p-3 rounded-lg border-2 transition-colors ${
                    isActive
                      ? 'bg-[#7ee848]/90 border-[#266917] shadow-sm'
                      : isCompleted
                        ? 'bg-[#e6d7b8]/55 border-[#b89b6a]/60 opacity-80'
                        : 'bg-[#fdf8eb]/70 border-[#c9b389]/80'
                  }`}
                >
                  {/* Icon + Timeline node */}
                  <div className="relative z-10 mt-0.5 bg-[#fdf8eb] rounded p-0.5 border border-[#8b633c]/40 shrink-0">
                    {renderItineraryIcon(item.icon)}
                  </div>

                  {/* Time & Title (Natural Wrapping, No Truncation) */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-semibold text-xs leading-tight ${
                          isActive
                            ? 'text-[#13380b]'
                            : isCompleted
                              ? 'text-[#6b4226]/75 line-through decoration-[#5c3a1b] decoration-2'
                              : 'text-[#6b4226]'
                        }`}
                      >
                        {item.time}
                      </span>

                      {isCompleted && (
                        <span
                          className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#2f7d24] text-white text-[10px] font-bold shrink-0"
                          title="Completed"
                        >
                          ✓
                        </span>
                      )}

                      {isActive && (
                        <span className="px-1.5 py-0.5 rounded bg-[#143d0c] text-[#7ee848] text-[10px] font-bold tracking-wider shrink-0">
                          NOW
                        </span>
                      )}

                      {isUpcoming && !isActive && (
                        <span className="text-[10px] font-medium text-[#8b633c] shrink-0">
                          •
                        </span>
                      )}
                    </div>

                    <p
                      className={`font-semibold text-sm leading-snug mt-1 break-words ${
                        isActive
                          ? 'text-[#0b2406]'
                          : isCompleted
                            ? 'text-[#2b1708]/70 line-through decoration-[#3a2312] decoration-2'
                            : 'text-[#2b1708]'
                      }`}
                    >
                      {item.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact UP NEXT Section */}
        {upNextItem && (
          <div className="mt-3 pt-2.5 border-t-2 border-[#c9b389] shrink-0">
            <div className="px-3 py-2 rounded-lg bg-[#231308] text-[#fdf8eb] flex items-start gap-2.5">
              <span className="px-1.5 py-0.5 rounded bg-[#ffd83d] text-[#231308] font-heading font-bold text-[10px] tracking-wider shrink-0 mt-0.5">
                UP NEXT
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#84f538] leading-tight">
                  {upNextItem.time}
                </p>
                <p className="text-xs font-medium text-amber-50 leading-snug mt-0.5 break-words">
                  {upNextItem.title}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
