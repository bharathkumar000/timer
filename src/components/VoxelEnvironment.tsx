import React from 'react';
import { type EnvironmentPhase } from '../config/hackathon.config';
import { PixelTorch, PixelTree, PixelWindTurbine } from './PixelIcons';

interface VoxelEnvironmentProps {
  phase: EnvironmentPhase;
}

interface PhasePalette {
  skyBands: [string, string, string, string];
  celestialType: 'sun' | 'moon';
  celestialColor: string;
  celestialGlow: string;
  celestialPos: string;
  showStars: boolean;
  cloudColor: string;
  cloudShadow: string;
  mountainFar: string;
  mountainNear: string;
  grassTop: string;
  grassSide: string;
  dirt: string;
  stone: string;
  torchesLit: boolean;
  particleColor: string;
  ambientTint: string;
}

const PHASE_PALETTES: Record<EnvironmentPhase, PhasePalette> = {
  early_morning: {
    skyBands: ['#283566', '#6b4c7a', '#d97b59', '#f7b267'],
    celestialType: 'sun',
    celestialColor: '#ffd166',
    celestialGlow: 'rgba(255, 190, 92, 0.35)',
    celestialPos: 'bottom-[34%] right-[12%]',
    showStars: true,
    cloudColor: '#ffd6ba',
    cloudShadow: '#e09f87',
    mountainFar: '#3d405b',
    mountainNear: '#2b4141',
    grassTop: '#4ea83b',
    grassSide: '#388528',
    dirt: '#6b4226',
    stone: '#4d5761',
    torchesLit: true,
    particleColor: '#fde68a',
    ambientTint: 'rgba(255, 165, 90, 0.08)',
  },
  morning: {
    skyBands: ['#1e88e5', '#38a3f1', '#6ec3f7', '#a8e0ff'],
    celestialType: 'sun',
    celestialColor: '#fff066',
    celestialGlow: 'rgba(255, 240, 102, 0.35)',
    celestialPos: 'top-[10%] right-[14%]',
    showStars: false,
    cloudColor: '#ffffff',
    cloudShadow: '#cbd5e1',
    mountainFar: '#4f7a94',
    mountainNear: '#3b6e52',
    grassTop: '#58c443',
    grassSide: '#3f9c2e',
    dirt: '#784b2a',
    stone: '#5b6570',
    torchesLit: false,
    particleColor: '#bbf7d0',
    ambientTint: 'transparent',
  },
  afternoon: {
    skyBands: ['#1976d2', '#2b93e6', '#56b8f5', '#99ddff'],
    celestialType: 'sun',
    celestialColor: '#ffe033',
    celestialGlow: 'rgba(255, 224, 51, 0.4)',
    celestialPos: 'top-[7%] left-[22%]',
    showStars: false,
    cloudColor: '#fffbeb',
    cloudShadow: '#dbeafe',
    mountainFar: '#4c758a',
    mountainNear: '#3d6b47',
    grassTop: '#5ec947',
    grassSide: '#449e32',
    dirt: '#7c4e2c',
    stone: '#646e78',
    torchesLit: false,
    particleColor: '#fef08a',
    ambientTint: 'rgba(255, 220, 120, 0.06)',
  },
  evening: {
    skyBands: ['#2a1f4d', '#7c2d56', '#d9534f', '#f49739'],
    celestialType: 'sun',
    celestialColor: '#ff7b29',
    celestialGlow: 'rgba(255, 110, 40, 0.45)',
    celestialPos: 'bottom-[32%] left-[12%]',
    showStars: true,
    cloudColor: '#ffb380',
    cloudShadow: '#9e4747',
    mountainFar: '#3d2c4d',
    mountainNear: '#2b2d42',
    grassTop: '#3e8c32',
    grassSide: '#2c6b22',
    dirt: '#5c381f',
    stone: '#424752',
    torchesLit: true,
    particleColor: '#fdba74',
    ambientTint: 'rgba(249, 115, 22, 0.12)',
  },
  night: {
    skyBands: ['#070b19', '#0d152e', '#132145', '#1b2e5e'],
    celestialType: 'moon',
    celestialColor: '#e2e8f0',
    celestialGlow: 'rgba(226, 232, 240, 0.25)',
    celestialPos: 'top-[10%] right-[14%]',
    showStars: true,
    cloudColor: '#2a3a63',
    cloudShadow: '#1a2542',
    mountainFar: '#16223b',
    mountainNear: '#132a2e',
    grassTop: '#2a6b28',
    grassSide: '#1c4d1a',
    dirt: '#472c19',
    stone: '#2d3540',
    torchesLit: true,
    particleColor: '#fde047',
    ambientTint: 'rgba(10, 18, 40, 0.22)',
  },
};

const STAR_POSITIONS = [
  { top: '6%', left: '8%', delay: '0s' },
  { top: '12%', left: '19%', delay: '0.7s' },
  { top: '8%', left: '34%', delay: '1.3s' },
  { top: '16%', left: '46%', delay: '0.4s' },
  { top: '7%', left: '61%', delay: '1.8s' },
  { top: '14%', left: '74%', delay: '0.9s' },
  { top: '9%', left: '88%', delay: '1.5s' },
  { top: '22%', left: '12%', delay: '1.1s' },
  { top: '25%', left: '28%', delay: '2.0s' },
  { top: '21%', left: '54%', delay: '0.3s' },
  { top: '26%', left: '82%', delay: '1.6s' },
  { top: '18%', left: '93%', delay: '0.6s' },
];

const PARTICLES = [
  { left: '10%', bottom: '18%', delay: '0s', size: '6px' },
  { left: '22%', bottom: '12%', delay: '1.5s', size: '5px' },
  { left: '35%', bottom: '20%', delay: '3.1s', size: '6px' },
  { left: '64%', bottom: '16%', delay: '0.8s', size: '5px' },
  { left: '78%', bottom: '22%', delay: '2.4s', size: '6px' },
  { left: '89%', bottom: '14%', delay: '4.0s', size: '5px' },
];

const PixelCloud: React.FC<{ color: string; shadow: string; className?: string }> = ({
  color,
  shadow,
  className = '',
}) => (
  <svg
    viewBox="0 0 32 12"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="6" y="2" width="14" height="3" fill={color} />
    <rect x="2" y="5" width="24" height="4" fill={color} />
    <rect x="12" y="0" width="8" height="2" fill={color} />
    <rect x="2" y="9" width="24" height="2" fill={shadow} />
  </svg>
);

export const VoxelEnvironment: React.FC<VoxelEnvironmentProps> = ({ phase }) => {
  const p = PHASE_PALETTES[phase];

  return (
    <div
      className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Stepped Pixel Sky Bands */}
      <div className="absolute inset-0 flex flex-col transition-colors duration-1000">
        <div className="flex-1 transition-colors duration-1000" style={{ backgroundColor: p.skyBands[0] }} />
        <div className="flex-1 transition-colors duration-1000" style={{ backgroundColor: p.skyBands[1] }} />
        <div className="flex-1 transition-colors duration-1000" style={{ backgroundColor: p.skyBands[2] }} />
        <div className="flex-1 transition-colors duration-1000" style={{ backgroundColor: p.skyBands[3] }} />
      </div>

      {/* Twinkling Pixel Stars */}
      {p.showStars && (
        <div className="absolute inset-0">
          {STAR_POSITIONS.map((star, idx) => (
            <div
              key={idx}
              className="absolute w-1.5 h-1.5 bg-white animate-star"
              style={{
                top: star.top,
                left: star.left,
                animationDelay: star.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Pixel Sun or Moon */}
      <div
        className={`absolute ${p.celestialPos} w-14 h-14 sm:w-20 sm:h-20 transition-all duration-1000`}
        style={{
          backgroundColor: p.celestialColor,
          boxShadow: `0 0 0 6px ${p.celestialGlow}, 0 0 0 12px ${p.celestialGlow}`,
          border: '3px solid rgba(255,255,255,0.35)',
        }}
      >
        {p.celestialType === 'moon' && (
          <>
            <div className="absolute top-2 left-3 w-3 h-3 bg-slate-400/50" />
            <div className="absolute bottom-3 right-3 w-4 h-4 bg-slate-400/40" />
          </>
        )}
      </div>

      {/* Animated Pixel Clouds */}
      <div className="absolute top-[7%] left-0 w-36 sm:w-48 opacity-90 animate-cloud-slow">
        <PixelCloud color={p.cloudColor} shadow={p.cloudShadow} />
      </div>
      <div
        className="absolute top-[16%] left-0 w-28 sm:w-40 opacity-80 animate-cloud-medium"
        style={{ animationDelay: '-22s' }}
      >
        <PixelCloud color={p.cloudColor} shadow={p.cloudShadow} />
      </div>
      <div
        className="absolute top-[11%] left-0 w-32 sm:w-44 opacity-85 animate-cloud-slow"
        style={{ animationDelay: '-48s' }}
      >
        <PixelCloud color={p.cloudColor} shadow={p.cloudShadow} />
      </div>

      {/* Distant Stepped Voxel Mountains */}
      <svg
        viewBox="0 0 320 90"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="absolute bottom-[12%] left-0 w-full h-[28vh]"
      >
        {/* Far mountains */}
        <polygon points="0,90 0,55 25,55 25,38 50,38 50,22 75,22 75,38 100,38 100,60 140,60 140,42 175,42 175,26 205,26 205,46 240,46 240,30 275,30 275,50 320,50 320,90" fill={p.mountainFar} />
        {/* Near mountains */}
        <polygon points="0,90 0,68 35,68 35,50 65,50 65,64 110,64 110,74 210,74 210,56 250,56 250,44 285,44 285,62 320,62 320,90" fill={p.mountainNear} />
      </svg>

      {/* Left Floating Voxel Island + Waterfall + Wind Turbine */}
      <div className="hidden md:block absolute left-[2.5%] top-[24%] w-36 lg:w-44 xl:w-52">
        {/* Wind turbine & tree on island */}
        <div className="relative h-20 flex items-end justify-between px-3">
          <PixelTree className="w-10 h-16" variant="oak" />
          <PixelWindTurbine className="w-14 h-24" />
        </div>
        {/* Grass top */}
        <div className="h-3 border-2 border-black/40" style={{ backgroundColor: p.grassTop }} />
        {/* Dirt / Stone underside */}
        <div className="relative h-10 mx-2 border-x-2 border-b-2 border-black/40" style={{ backgroundColor: p.dirt }}>
          <div className="absolute bottom-0 left-4 right-4 h-4" style={{ backgroundColor: p.stone }} />
          {/* Flowing Pixel Waterfall */}
          <div
            className="absolute top-[-12px] left-[38%] w-4 h-[38vh] animate-waterfall border-x-2 border-sky-200/50 opacity-90"
          />
        </div>
      </div>

      {/* Right Floating Voxel Island + Pine Tree + Wind Turbine */}
      <div className="hidden md:block absolute right-[2.5%] top-[28%] w-32 lg:w-40 xl:w-48">
        <div className="relative h-20 flex items-end justify-between px-3">
          <PixelWindTurbine className="w-12 h-22" />
          <PixelTree className="w-10 h-16" variant="pine" />
        </div>
        <div className="h-3 border-2 border-black/40" style={{ backgroundColor: p.grassTop }} />
        <div className="relative h-8 mx-3 border-x-2 border-b-2 border-black/40" style={{ backgroundColor: p.dirt }}>
          <div className="absolute bottom-0 left-3 right-3 h-3" style={{ backgroundColor: p.stone }} />
        </div>
      </div>

      {/* Foreground Terrain: Hills, Wind Turbines, Trees & Torches */}
      <div className="absolute bottom-0 left-0 right-0 h-[16vh] min-h-[96px]">
        {/* Props sitting on the grass horizon */}
        <div className="absolute -top-20 left-[4%] flex items-end gap-4">
          <PixelTree className="w-14 h-20 sm:w-16 sm:h-24" variant="pine" />
          <PixelTorch className="w-5 h-12" lit={p.torchesLit} />
        </div>

        <div className="hidden sm:flex absolute -top-28 left-[16%] items-end gap-6">
          <PixelWindTurbine className="w-16 h-28" />
        </div>

        <div className="hidden sm:flex absolute -top-28 right-[16%] items-end gap-6">
          <PixelWindTurbine className="w-16 h-28" />
        </div>

        <div className="absolute -top-20 right-[4%] flex items-end gap-4">
          <PixelTorch className="w-5 h-12" lit={p.torchesLit} />
          <PixelTree className="w-14 h-20 sm:w-16 sm:h-24" variant="oak" />
        </div>

        {/* Pixel Grass Layer */}
        <div
          className="h-5 w-full border-t-4 border-black/40 transition-colors duration-1000"
          style={{
            backgroundColor: p.grassTop,
            backgroundImage: `repeating-linear-gradient(90deg, transparent 0px, transparent 16px, ${p.grassSide} 16px, ${p.grassSide} 32px)`,
          }}
        />
        {/* Pixel Dirt + Stone Strata */}
        <div
          className="h-full w-full transition-colors duration-1000"
          style={{
            backgroundColor: p.dirt,
            backgroundImage: `linear-gradient(180deg, ${p.dirt} 0%, ${p.dirt} 45%, ${p.stone} 45%, ${p.stone} 100%)`,
          }}
        />
      </div>

      {/* Floating Sustainability / Firefly Particles */}
      {PARTICLES.map((pt, idx) => (
        <div
          key={idx}
          className="absolute animate-particle"
          style={{
            left: pt.left,
            bottom: pt.bottom,
            width: pt.size,
            height: pt.size,
            backgroundColor: p.particleColor,
            animationDelay: pt.delay,
          }}
        />
      ))}

      {/* Subtle Ambient Time-of-Day Tint */}
      <div
        className="absolute inset-0 transition-colors duration-1000"
        style={{ backgroundColor: p.ambientTint }}
      />
    </div>
  );
};
