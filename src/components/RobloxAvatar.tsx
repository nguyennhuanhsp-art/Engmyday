import React from 'react';

export interface RobloxAvatarProps {
  variant?: 'noob' | 'explorer' | 'knight' | 'builder' | 'dj' | 'master';
  size?: number;
  className?: string;
}

const PALETTES: Record<
  NonNullable<RobloxAvatarProps['variant']>,
  { head: string; shirt: string; pants: string; hat?: string; accessory: 'cap' | 'visor' | 'crown' | 'headphones' | 'helmet' | 'none' }
> = {
  noob: { head: '#facc15', shirt: '#38bdf8', pants: '#84cc16', accessory: 'cap', hat: '#ef4444' },
  explorer: { head: '#fde047', shirt: '#fb923c', pants: '#0284c7', accessory: 'cap', hat: '#16a34a' },
  knight: { head: '#fed7aa', shirt: '#6366f1', pants: '#334155', accessory: 'helmet', hat: '#94a3b8' },
  builder: { head: '#fde047', shirt: '#f97316', pants: '#1d4ed8', accessory: 'visor', hat: '#facc15' },
  dj: { head: '#fcd34d', shirt: '#ec4899', pants: '#0f172a', accessory: 'headphones', hat: '#22d3ee' },
  master: { head: '#fde047', shirt: '#10b981', pants: '#1e293b', accessory: 'crown', hat: '#fbbf24' },
};

export const RobloxAvatar: React.FC<RobloxAvatarProps> = ({
  variant = 'noob',
  size = 48,
  className = '',
}) => {
  const p = PALETTES[variant];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Studs / shadow base */}
      <ellipse cx="32" cy="59" rx="16" ry="3.5" fill="rgba(0,0,0,0.2)" />

      {/* Legs */}
      <rect x="21" y="42" width="10" height="16" rx="2" fill={p.pants} stroke="#0f172a" strokeWidth="2" />
      <rect x="33" y="42" width="10" height="16" rx="2" fill={p.pants} stroke="#0f172a" strokeWidth="2" />

      {/* Arms */}
      <rect x="11" y="25" width="9" height="17" rx="2.5" fill={p.head} stroke="#0f172a" strokeWidth="2" />
      <rect x="44" y="25" width="9" height="17" rx="2.5" fill={p.head} stroke="#0f172a" strokeWidth="2" />

      {/* Torso */}
      <rect x="20" y="24" width="24" height="19" rx="3" fill={p.shirt} stroke="#0f172a" strokeWidth="2" />
      {/* Shirt stud / emblem */}
      <rect x="28" y="30" width="8" height="6" rx="1.5" fill="rgba(255,255,255,0.35)" />

      {/* Blocky Head */}
      <rect x="20" y="7" width="24" height="18" rx="4" fill={p.head} stroke="#0f172a" strokeWidth="2" />
      {/* Head top stud */}
      <rect x="27" y="4.5" width="10" height="3.5" rx="1" fill={p.head} stroke="#0f172a" strokeWidth="1.8" />

      {/* Classic Roblox Face */}
      <circle cx="27.5" cy="15.5" r="1.8" fill="#0f172a" />
      <circle cx="36.5" cy="15.5" r="1.8" fill="#0f172a" />
      <path d="M27.5 20.2 Q32 23.2 36.5 20.2" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Accessories */}
      {p.accessory === 'cap' && (
        <>
          <rect x="19" y="5" width="26" height="6" rx="2.5" fill={p.hat} stroke="#0f172a" strokeWidth="2" />
          <rect x="33" y="8" width="15" height="3.5" rx="1.5" fill={p.hat} stroke="#0f172a" strokeWidth="1.8" />
        </>
      )}
      {p.accessory === 'visor' && (
        <rect x="22" y="13" width="20" height="5.5" rx="2" fill="#0ea5e9" stroke="#0f172a" strokeWidth="1.8" fillOpacity="0.88" />
      )}
      {p.accessory === 'headphones' && (
        <>
          <path d="M18 16 C18 4, 46 4, 46 16" stroke={p.hat} strokeWidth="3.5" fill="none" />
          <rect x="15" y="12" width="5" height="9" rx="2" fill={p.hat} stroke="#0f172a" strokeWidth="1.5" />
          <rect x="44" y="12" width="5" height="9" rx="2" fill={p.hat} stroke="#0f172a" strokeWidth="1.5" />
        </>
      )}
      {p.accessory === 'helmet' && (
        <path d="M18 14 C18 3, 46 3, 46 14 L43 14 L43 9 L21 9 L21 14 Z" fill={p.hat} stroke="#0f172a" strokeWidth="2" />
      )}
      {p.accessory === 'crown' && (
        <path
          d="M21 8 L23 2 L28 6 L32 1 L36 6 L41 2 L43 8 Z"
          fill={p.hat}
          stroke="#0f172a"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export interface RobloxPetProps {
  id: string;
  size?: number;
}

const PET_COLORS: Record<string, { body: string; ear: string; belly: string }> = {
  bloxcat: { body: '#fb923c', ear: '#ea580c', belly: '#ffedd5' },
  bloxpup: { body: '#38bdf8', ear: '#0284c7', belly: '#e0f2fe' },
  bloxdragon: { body: '#4ade80', ear: '#16a34a', belly: '#fef08a' },
  bloxbot: { body: '#a78bfa', ear: '#7c3aed', belly: '#ede9fe' },
  bloxfox: { body: '#f43f5e', ear: '#be123c', belly: '#ffe4e6' },
  bloxowl: { body: '#fbbf24', ear: '#d97706', belly: '#fef3c7' },
};

export const RobloxPetSVG: React.FC<RobloxPetProps> = ({ id, size = 48 }) => {
  const c = PET_COLORS[id] || PET_COLORS.bloxcat;
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
      {/* Blocky ears */}
      <rect x="10" y="7" width="10" height="10" rx="2" fill={c.ear} stroke="#0f172a" strokeWidth="2" />
      <rect x="36" y="7" width="10" height="10" rx="2" fill={c.ear} stroke="#0f172a" strokeWidth="2" />
      {/* Cube Body */}
      <rect x="8" y="13" width="40" height="34" rx="7" fill={c.body} stroke="#0f172a" strokeWidth="2.2" />
      <rect x="16" y="31" width="24" height="14" rx="4" fill={c.belly} />
      {/* Cute blocky eyes */}
      <rect x="17" y="21" width="5" height="6" rx="1.5" fill="#0f172a" />
      <rect x="34" y="21" width="5" height="6" rx="1.5" fill="#0f172a" />
      <circle cx="18.8" cy="22.8" r="1.2" fill="#ffffff" />
      <circle cx="35.8" cy="22.8" r="1.2" fill="#ffffff" />
      {/* Smile */}
      <path d="M24 29 Q28 32.5 32 29" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
};
