import React from 'react';

const CONFETTI_PIECES = Array.from({ length: 42 }).map((_, idx) => {
  const colors = ['#5ee64d', '#ffd93d', '#38bdf8', '#fb923c', '#f43f5e', '#f8fafc'];
  return {
    id: idx,
    left: `${(idx * 2.4) % 98}%`,
    color: colors[idx % colors.length],
    size: idx % 3 === 0 ? '12px' : '8px',
    delay: `${(idx % 9) * 0.35}s`,
    duration: `${3.4 + (idx % 5) * 0.6}s`,
    drift: `${((idx % 2 === 0 ? 1 : -1) * (20 + (idx % 4) * 15))}px`,
  };
});

export const PixelConfetti: React.FC = () => (
  <div
    className="fixed inset-0 pointer-events-none overflow-hidden z-40"
    aria-hidden="true"
  >
    {CONFETTI_PIECES.map((piece) => (
      <div
        key={piece.id}
        className="absolute -top-6 border border-black/50 animate-confetti"
        style={
          {
            left: piece.left,
            width: piece.size,
            height: piece.size,
            backgroundColor: piece.color,
            animationDelay: piece.delay,
            '--duration': piece.duration,
            '--drift': piece.drift,
          } as React.CSSProperties
        }
      />
    ))}
  </div>
);
