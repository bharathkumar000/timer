import React from 'react';

interface IconProps {
  className?: string;
  mirrored?: boolean;
}

/**
 * Minecraft-inspired pixel-art pickaxe with emerald/sustainability head & wooden handle.
 */
export const PixelPickaxe: React.FC<IconProps> = ({
  className = 'w-10 h-10',
  mirrored = false,
}) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={className}
    style={mirrored ? { transform: 'scaleX(-1)' } : undefined}
    aria-hidden="true"
  >
    {/* Pickaxe emerald/diamond head */}
    <rect x="4" y="1" width="6" height="1" fill="#143d18" />
    <rect x="3" y="2" width="2" height="1" fill="#143d18" />
    <rect x="5" y="2" width="5" height="1" fill="#5ee64d" />
    <rect x="10" y="2" width="2" height="1" fill="#143d18" />
    <rect x="2" y="3" width="1" height="2" fill="#143d18" />
    <rect x="3" y="3" width="2" height="1" fill="#5ee64d" />
    <rect x="5" y="3" width="5" height="1" fill="#2eb83a" />
    <rect x="10" y="3" width="2" height="1" fill="#5ee64d" />
    <rect x="12" y="3" width="1" height="1" fill="#143d18" />
    <rect x="3" y="4" width="2" height="1" fill="#2eb83a" />
    <rect x="5" y="4" width="2" height="1" fill="#143d18" />
    <rect x="10" y="4" width="2" height="2" fill="#2eb83a" />
    <rect x="12" y="4" width="1" height="2" fill="#143d18" />
    <rect x="11" y="6" width="1" height="2" fill="#143d18" />
    <rect x="10" y="6" width="1" height="1" fill="#1f8527" />
    {/* Wooden handle */}
    <rect x="9" y="5" width="1" height="1" fill="#8b5a2b" />
    <rect x="8" y="6" width="1" height="1" fill="#a6723e" />
    <rect x="7" y="7" width="1" height="1" fill="#8b5a2b" />
    <rect x="6" y="8" width="1" height="1" fill="#a6723e" />
    <rect x="5" y="9" width="1" height="1" fill="#8b5a2b" />
    <rect x="4" y="10" width="1" height="1" fill="#a6723e" />
    <rect x="3" y="11" width="1" height="1" fill="#8b5a2b" />
    <rect x="2" y="12" width="1" height="1" fill="#5c3a1b" />
    {/* Handle outline */}
    <rect x="8" y="5" width="1" height="1" fill="#241509" />
    <rect x="7" y="6" width="1" height="1" fill="#241509" />
    <rect x="6" y="7" width="1" height="1" fill="#241509" />
    <rect x="5" y="8" width="1" height="1" fill="#241509" />
    <rect x="4" y="9" width="1" height="1" fill="#241509" />
    <rect x="3" y="10" width="1" height="1" fill="#241509" />
    <rect x="2" y="11" width="1" height="1" fill="#241509" />
    <rect x="1" y="12" width="1" height="2" fill="#241509" />
    <rect x="2" y="13" width="2" height="1" fill="#241509" />
    <rect x="3" y="12" width="1" height="1" fill="#241509" />
    <rect x="4" y="11" width="1" height="1" fill="#241509" />
    <rect x="5" y="10" width="1" height="1" fill="#241509" />
    <rect x="6" y="9" width="1" height="1" fill="#241509" />
    <rect x="7" y="8" width="1" height="1" fill="#241509" />
    <rect x="8" y="7" width="1" height="1" fill="#241509" />
    <rect x="9" y="6" width="1" height="1" fill="#241509" />
  </svg>
);

export const PixelWindTurbine: React.FC<{
  className?: string;
  bladeColor?: string;
  towerColor?: string;
}> = ({
  className = 'w-20 h-32',
  bladeColor = '#f1f5f9',
  towerColor = '#cbd5e1',
}) => (
  <div className={`relative ${className}`} aria-hidden="true">
    {/* Tower */}
    <svg
      viewBox="0 0 16 32"
      shapeRendering="crispEdges"
      className="w-full h-full"
    >
      <rect x="7" y="10" width="2" height="22" fill={towerColor} />
      <rect x="6" y="28" width="4" height="4" fill="#64748b" />
      <rect x="7" y="10" width="1" height="22" fill="#ffffff" opacity="0.45" />
    </svg>
    {/* Rotating Blades */}
    <svg
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      className="absolute top-[2%] left-1/2 -translate-x-1/2 w-[90%] aspect-square animate-turbine"
    >
      {/* Hub */}
      <rect x="14" y="14" width="4" height="4" fill="#334155" />
      <rect x="15" y="15" width="2" height="2" fill="#e2e8f0" />
      {/* Top blade */}
      <rect x="15" y="2" width="2" height="12" fill={bladeColor} />
      <rect x="16" y="4" width="1" height="8" fill="#94a3b8" />
      {/* Bottom-left blade */}
      <rect x="5" y="22" width="2" height="2" fill={bladeColor} />
      <rect x="7" y="20" width="2" height="2" fill={bladeColor} />
      <rect x="9" y="18" width="3" height="2" fill={bladeColor} />
      <rect x="12" y="17" width="2" height="2" fill={bladeColor} />
      {/* Bottom-right blade */}
      <rect x="25" y="22" width="2" height="2" fill={bladeColor} />
      <rect x="23" y="20" width="2" height="2" fill={bladeColor} />
      <rect x="20" y="18" width="3" height="2" fill={bladeColor} />
      <rect x="18" y="17" width="2" height="2" fill={bladeColor} />
    </svg>
  </div>
);

export const PixelTree: React.FC<{ className?: string; variant?: 'oak' | 'pine' }> = ({
  className = 'w-16 h-24',
  variant = 'oak',
}) => (
  <svg viewBox="0 0 16 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
    {variant === 'oak' ? (
      <>
        {/* Canopy */}
        <rect x="4" y="2" width="8" height="2" fill="#2e7d32" />
        <rect x="2" y="4" width="12" height="6" fill="#388e3c" />
        <rect x="4" y="4" width="4" height="3" fill="#4caf50" />
        <rect x="9" y="6" width="3" height="3" fill="#4caf50" />
        <rect x="3" y="10" width="10" height="2" fill="#1b5e20" />
        {/* Trunk */}
        <rect x="6" y="12" width="4" height="12" fill="#5d4037" />
        <rect x="7" y="12" width="1" height="12" fill="#795548" />
      </>
    ) : (
      <>
        {/* Pine layers */}
        <rect x="7" y="1" width="2" height="2" fill="#4caf50" />
        <rect x="5" y="3" width="6" height="3" fill="#2e7d32" />
        <rect x="3" y="6" width="10" height="4" fill="#388e3c" />
        <rect x="1" y="10" width="14" height="4" fill="#1b5e20" />
        <rect x="6" y="14" width="4" height="10" fill="#4e342e" />
      </>
    )}
  </svg>
);

export const PixelTorch: React.FC<{ className?: string; lit: boolean }> = ({
  className = 'w-6 h-14',
  lit,
}) => (
  <div className={`relative ${className}`} aria-hidden="true">
    {lit && (
      <div
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-12 rounded-none pointer-events-none animate-torch"
        style={{
          background:
            'radial-gradient(circle, rgba(255,204,51,0.65) 0%, rgba(255,119,0,0.28) 45%, transparent 72%)',
        }}
      />
    )}
    <svg viewBox="0 0 8 18" shapeRendering="crispEdges" className="w-full h-full relative z-10">
      {/* Flame */}
      <rect x="3" y="1" width="2" height="2" fill={lit ? '#fff59d' : '#78350f'} />
      <rect x="2" y="3" width="4" height="2" fill={lit ? '#ff9800' : '#451a03'} />
      {/* Torch head */}
      <rect x="2" y="5" width="4" height="2" fill="#f59e0b" />
      {/* Stick */}
      <rect x="3" y="7" width="2" height="11" fill="#6d4c41" />
      <rect x="3" y="7" width="1" height="11" fill="#8d6e63" />
    </svg>
  </div>
);

export const PixelLeafLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="4" y="1" width="6" height="2" fill="#5ee64d" />
    <rect x="2" y="3" width="8" height="4" fill="#38b832" />
    <rect x="4" y="3" width="4" height="2" fill="#8ef576" />
    <rect x="2" y="7" width="5" height="2" fill="#237d20" />
    <rect x="1" y="9" width="2" height="2" fill="#6b4226" />
  </svg>
);

export const PixelExplorer: React.FC<{ className?: string }> = ({
  className = 'w-24 h-28',
}) => (
  <svg viewBox="0 0 24 28" shapeRendering="crispEdges" className={className} aria-hidden="true">
    {/* Hair & Head */}
    <rect x="7" y="1" width="10" height="3" fill="#4a2c18" />
    <rect x="6" y="4" width="11" height="6" fill="#5c361d" />
    <rect x="14" y="5" width="3" height="5" fill="#e6b08a" />
    <rect x="15" y="6" width="1" height="1" fill="#1e293b" />
    {/* Blue Shirt */}
    <rect x="6" y="10" width="11" height="8" fill="#0ea5e9" />
    <rect x="15" y="11" width="4" height="5" fill="#38bdf8" />
    {/* Green Backpack */}
    <rect x="4" y="11" width="6" height="8" fill="#4d7c0f" />
    <rect x="5" y="12" width="4" height="6" fill="#65a30d" />
    <rect x="5" y="14" width="4" height="2" fill="#84cc16" />
    {/* Glowing Green Eco-Tablet in Hand */}
    <rect x="18" y="13" width="3" height="4" fill="#14532d" />
    <rect x="19" y="14" width="2" height="2" fill="#4ade80" />
    {/* Pants */}
    <rect x="7" y="18" width="9" height="7" fill="#334155" />
    <rect x="11" y="20" width="1" height="5" fill="#1e293b" />
    {/* Boots */}
    <rect x="7" y="25" width="4" height="3" fill="#451a03" />
    <rect x="12" y="25" width="4" height="3" fill="#451a03" />
  </svg>
);

export const PixelChest: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="1" y="2" width="12" height="10" fill="#2b1708" />
    <rect x="2" y="3" width="10" height="3" fill="#c27c38" />
    <rect x="2" y="6" width="10" height="1" fill="#3b200c" />
    <rect x="2" y="7" width="10" height="4" fill="#9e5d24" />
    <rect x="6" y="5" width="2" height="3" fill="#facc15" />
  </svg>
);

export const PixelGrassBlock: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="1" y="2" width="12" height="10" fill="#1e120a" />
    <rect x="2" y="3" width="10" height="3" fill="#5ee64d" />
    <rect x="2" y="5" width="3" height="2" fill="#3d992d" />
    <rect x="8" y="5" width="4" height="2" fill="#3d992d" />
    <rect x="2" y="7" width="10" height="4" fill="#7c4d2b" />
  </svg>
);

export const PixelRedFlag: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="2" width="2" height="11" fill="#6b4226" />
    <rect x="4" y="2" width="8" height="5" fill="#dc2626" />
    <rect x="4" y="3" width="6" height="2" fill="#ef4444" />
  </svg>
);

export const PixelTrophy: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="3" y="2" width="8" height="5" fill="#facc15" />
    <rect x="1" y="3" width="2" height="3" fill="#eab308" />
    <rect x="11" y="3" width="2" height="3" fill="#eab308" />
    <rect x="6" y="7" width="2" height="3" fill="#ca8a04" />
    <rect x="4" y="10" width="6" height="2" fill="#78350f" />
  </svg>
);

export const PixelCalendar: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="2" width="10" height="10" fill="#2b1708" />
    <rect x="3" y="3" width="8" height="2" fill="#b91c1c" />
    <rect x="3" y="5" width="8" height="6" fill="#fef3c7" />
    <rect x="4" y="7" width="2" height="2" fill="#78350f" />
    <rect x="8" y="7" width="2" height="2" fill="#78350f" />
  </svg>
);

export const PixelMapPin: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="4" y="2" width="6" height="5" fill="#d97706" />
    <rect x="6" y="3" width="2" height="2" fill="#fef3c7" />
    <rect x="5" y="7" width="4" height="3" fill="#b45309" />
    <rect x="6" y="10" width="2" height="2" fill="#78350f" />
  </svg>
);

export const PixelHourglass: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="3" y="1" width="8" height="2" fill="#78350f" />
    <rect x="4" y="3" width="6" height="3" fill="#bae6fd" />
    <rect x="6" y="6" width="2" height="2" fill="#facc15" />
    <rect x="4" y="8" width="6" height="3" fill="#facc15" />
    <rect x="3" y="11" width="8" height="2" fill="#78350f" />
  </svg>
);
