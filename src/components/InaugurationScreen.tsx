'use client';

import React, { useEffect, useRef, useState } from 'react';
import { type CeremonyStage } from '@/utils/adminState';
import { pixelSound } from '@/utils/sound';

interface InaugurationScreenProps {
  stage: CeremonyStage;
  launchClickedAtMs: number | null;
  ceremonySoundEnabled: boolean;
  isRehearsal: boolean;
  onLaunchClick: () => void;
  onSequenceComplete: () => void;
}

const SPARK_PARTICLES = Array.from({ length: 24 }).map((_, i) => ({
  id: i,
  left: `${8 + ((i * 3.9) % 84)}%`,
  top: `${35 + ((i * 7) % 45)}%`,
  color: i % 2 === 0 ? '#ffd83d' : '#84f538',
  size: i % 3 === 0 ? '8px' : '6px',
  delay: `${(i % 6) * 0.3}s`,
  sparkX: `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 8)}px`,
}));

export const InaugurationScreen: React.FC<InaugurationScreenProps> = ({
  stage,
  launchClickedAtMs,
  ceremonySoundEnabled,
  isRehearsal,
  onLaunchClick,
  onSequenceComplete,
}) => {
  const [elapsedMs, setElapsedMs] = useState<number>(() =>
    launchClickedAtMs ? Math.max(0, Date.now() - launchClickedAtMs) : 0
  );
  const completedRef = useRef(false);
  const playedStepRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (stage !== 'LAUNCHING' || launchClickedAtMs === null) {
      completedRef.current = false;
      playedStepRef.current.clear();
      return;
    }

    const tick = () => {
      const elapsed = Math.max(0, Date.now() - launchClickedAtMs);
      setElapsedMs(elapsed);

      if (ceremonySoundEnabled) {
        if (elapsed >= 500 && elapsed < 1500 && !playedStepRef.current.has('3')) {
          playedStepRef.current.add('3');
          pixelSound.playBassImpact(0.92);
        }
        if (elapsed >= 1500 && elapsed < 2500 && !playedStepRef.current.has('2')) {
          playedStepRef.current.add('2');
          pixelSound.playBassImpact(1.0);
        }
        if (elapsed >= 2500 && elapsed < 3500 && !playedStepRef.current.has('1')) {
          playedStepRef.current.add('1');
          pixelSound.playBassImpact(1.12);
        }
        if (elapsed >= 3500 && !playedStepRef.current.has('tagline')) {
          playedStepRef.current.add('tagline');
          pixelSound.playCelebratoryReveal();
        }
        if (elapsed >= 6500 && !playedStepRef.current.has('live')) {
          playedStepRef.current.add('live');
          pixelSound.playEndFanfare();
        }
      }

      if (elapsed >= 7500 && !completedRef.current) {
        completedRef.current = true;
        onSequenceComplete();
      }
    };

    tick();
    const id = window.setInterval(tick, 50);
    return () => window.clearInterval(id);
  }, [stage, launchClickedAtMs, ceremonySoundEnabled, onSequenceComplete]);

  if (stage !== 'READY' && stage !== 'LAUNCHING') {
    return null;
  }

  const isLaunching = stage === 'LAUNCHING';
  const showNumber3 = isLaunching && elapsedMs >= 500 && elapsedMs < 1500;
  const showNumber2 = isLaunching && elapsedMs >= 1500 && elapsedMs < 2500;
  const showNumber1 = isLaunching && elapsedMs >= 2500 && elapsedMs < 3500;
  const showLine1 = isLaunching && elapsedMs >= 3500 && elapsedMs < 6500;
  const showLine2 = isLaunching && elapsedMs >= 4500 && elapsedMs < 6500;
  const showLiveAnnouncement = isLaunching && elapsedMs >= 6500 && elapsedMs < 7500;

  return (
    <div
      className={`fixed inset-0 z-30 flex flex-col items-center justify-center overflow-hidden transition-colors duration-500 ${
        isLaunching ? 'bg-black/55' : 'bg-black/10'
      }`}
    >
      {/* Rehearsal Indicator (only visible during organiser rehearsal) */}
      {isRehearsal && (
        <div className="fixed top-4 left-4 z-50 px-3 py-1.5 rounded bg-amber-400 text-black font-heading font-bold text-xs border-2 border-black shadow-lg">
          REHEARSAL MODE (OFFICIAL TIMER UNCHANGED)
        </div>
      )}

      {/* Stage 1: Initial Screen (READY) -> Transparent interactive hotspot locked to 16:9 artwork */}
      <div
        className={`fixed inset-0 flex items-center justify-center pointer-events-none transition-all duration-500 ${
          isLaunching ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        <div className="relative w-full max-w-[177.78vh] aspect-video">
          <button
            type="button"
            onClick={onLaunchClick}
            disabled={isLaunching}
            aria-label="Let's Mine! Start Hackathon"
            className="pointer-events-auto absolute left-1/2 -translate-x-1/2 bottom-[10.5%] w-[33%] h-[15%] rounded-2xl bg-transparent hover:bg-lime-300/10 hover:shadow-[0_0_36px_rgba(132,245,56,0.55)] active:scale-95 cursor-pointer transition-all duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#84f538]"
          />
        </div>
      </div>

      {/* Stage 2: Dramatic Countdown 3 - 2 - 1 */}
      {showNumber3 && (
        <div
          key="count-3"
          className="poster-title-year text-[clamp(8rem,20vw,18rem)] leading-none animate-ceremony-number select-none"
        >
          3
        </div>
      )}
      {showNumber2 && (
        <div
          key="count-2"
          className="poster-title-year text-[clamp(8rem,20vw,18rem)] leading-none animate-ceremony-number select-none"
        >
          2
        </div>
      )}
      {showNumber1 && (
        <div
          key="count-1"
          className="poster-title-year text-[clamp(8rem,20vw,18rem)] leading-none animate-ceremony-number select-none"
        >
          1
        </div>
      )}

      {/* Stage 3: Cinematic Tagline Reveal + Floating Sparks */}
      {showLine1 && (
        <div className="relative flex flex-col items-center justify-center text-center px-6">
          {/* Subtle Floating Pixel Sparks */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {SPARK_PARTICLES.map((sp) => (
              <div
                key={sp.id}
                className="absolute animate-spark border border-black/40"
                style={
                  {
                    left: sp.left,
                    top: sp.top,
                    width: sp.size,
                    height: sp.size,
                    backgroundColor: sp.color,
                    animationDelay: sp.delay,
                    '--spark-x': sp.sparkX,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <h2 className="poster-title-sustain text-[clamp(2.5rem,6.5vw,6.5rem)] tracking-wider leading-tight animate-ceremony-line">
            MINE IDEAS.
          </h2>

          {showLine2 && (
            <h2 className="poster-title-year text-[clamp(2.5rem,6.5vw,6.5rem)] tracking-wider leading-tight mt-2 sm:mt-4 animate-ceremony-line">
              CRAFT THE FUTURE.
            </h2>
          )}
        </div>
      )}

      {/* Stage 4: Brief HACKATHON LIVE Announcement */}
      {showLiveAnnouncement && (
        <div className="flex flex-col items-center justify-center gap-4 animate-ceremony-line px-6 text-center">
          <div className="inline-flex items-center gap-4 px-8 py-4 rounded-xl bg-[#123315]/95 border-4 border-[#5ee64d] shadow-[0_12px_40px_rgba(94,230,77,0.45)]">
            <span className="w-5 h-5 rounded-full bg-[#5ee64d] animate-live-dot" />
            <span className="font-display font-extrabold text-[clamp(2rem,5vw,4.8rem)] tracking-widest text-[#84f538] text-shadow-poster">
              HACKATHON LIVE
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
