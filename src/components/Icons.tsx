import type { CSSProperties } from 'react';

const INK = '#2B1030';

export function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5 L8 12 L15 19" />
    </svg>
  );
}

export function SettingsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
    </svg>
  );
}

export function FlagIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 21V4" />
      <path d="M5 4h12l-2 4 2 4H5" fill="#FFF6EE" />
    </svg>
  );
}

export function PlusIcon({ size = 34, color = INK }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function CrossIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFF6EE" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function Star({ size, fill = '#FFF6EE', style }: { size: number; fill?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={style}>
      <path d="M12 1 L14 10 L23 12 L14 14 L12 23 L10 14 L1 12 L10 10Z" fill={fill} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function Chili() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 8 Q3 17 19 22 Q11 15 13 8 Z" fill="#E8282B" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4 8.5 Q9 5 14 8.5 Q9 11 4 8.5 Z" fill="#3FAE4A" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9 7 Q9 3.5 12.5 2" fill="none" stroke="#3FAE4A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Glass({ fill = '#FFF6EE' }: { fill?: string }) {
  return (
    <svg width="20" height="22" viewBox="0 0 24 26" aria-hidden="true">
      <path d="M4 3h16l-2.5 20h-11z" fill={fill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

export function Crown() {
  return (
    <svg viewBox="0 0 40 22" width="44" height="24" aria-hidden="true">
      <path d="M3 20 L2 6 L11 13 L20 2 L29 13 L38 6 L37 20 Z" fill="#FFF6EE" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

export function DiscoBall({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 130" width="60" height="130" aria-hidden="true" style={style}>
      <path d="M30 0 V72" stroke={INK} strokeWidth="2.5" />
      <circle cx="30" cy="98" r="26" fill="#D9D2E0" stroke={INK} strokeWidth="3" />
      <path d="M7 86 H53 M5 98 H55 M7 110 H53 M30 72 V124 M17 76 Q12 98 17 120 M43 76 Q48 98 43 120" stroke={INK} strokeWidth="1.6" fill="none" />
      <rect x="31" y="87" width="11" height="10" fill="#FFF6EE" />
      <rect x="18" y="99" width="11" height="10" fill="#FF8FC7" />
      <rect x="31" y="111" width="11" height="8" fill="#9ED8FF" />
      <rect x="18" y="80" width="11" height="6" fill="#FFC93C" />
    </svg>
  );
}

/* ---- game tile icons (from design/screens/05-pick-a-game.html) ---- */

export function DiceIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <g transform="rotate(-14 10 18)">
        <rect x="3" y="11" width="14" height="14" rx="3" fill="#F9B8D6" stroke={INK} strokeWidth="2.2" />
        <circle cx="7" cy="15" r="1.4" fill={INK} /><circle cx="13" cy="21" r="1.4" fill={INK} /><circle cx="10" cy="18" r="1.4" fill={INK} />
      </g>
      <g transform="rotate(14 22 12)">
        <rect x="15" y="4" width="14" height="14" rx="3" fill="#FFC93C" stroke={INK} strokeWidth="2.2" />
        <circle cx="19" cy="8" r="1.4" fill={INK} /><circle cx="25" cy="8" r="1.4" fill={INK} /><circle cx="19" cy="14" r="1.4" fill={INK} /><circle cx="25" cy="14" r="1.4" fill={INK} />
      </g>
    </svg>
  );
}

export function FlameIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <path d="M16 30c6 0 10-4 10-10 0-6-5-9-6-15-3 3-4 6-4 9-2-2-3-4-3-7-4 4-7 8-7 13 0 6 4 10 10 10z" fill="#FF5A1F" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M16 29c3 0 5-2 5-5 0-3-3-5-3-8-2 2-3 3-3 5-1-1-2-2-2-3-2 2-3 4-3 6 0 3 3 5 6 5z" fill="#FFC93C" />
    </svg>
  );
}

export function SignpostIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <rect x="14.5" y="8" width="3.5" height="22" rx="1" fill="#B07A4A" />
        <path d="M4 4 H17 V12 H4 L1 8 Z" fill="#9ED8FF" />
        <path d="M15 14 H28 L31 18 L28 22 H15 Z" fill="#FF8FC7" />
      </g>
    </svg>
  );
}

export function HandIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <g fill="#FFD9A8" stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <rect x="8.5" y="6" width="4" height="13" rx="2" />
        <rect x="12.5" y="2.5" width="4" height="16" rx="2" />
        <rect x="16.5" y="3.5" width="4" height="15" rx="2" />
        <rect x="20.5" y="7" width="4" height="12" rx="2" />
        <rect x="3" y="15" width="4" height="10" rx="2" transform="rotate(-35 5 20)" />
        <rect x="8" y="14" width="16.5" height="15" rx="6" />
      </g>
    </svg>
  );
}

export function TargetIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <g stroke={INK} strokeWidth="2">
        <circle cx="14" cy="18" r="12" fill="#FF5A1F" />
        <circle cx="14" cy="18" r="8" fill="#FFF6EE" />
        <circle cx="14" cy="18" r="4" fill="#FF5A1F" />
      </g>
      <path d="M14 18 L28 4" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M24 3 L29 3 L29 8" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BombIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <rect x="12.5" y="1.5" width="7" height="4" rx="1.5" fill="#FF5A1F" />
        <path d="M24 7 L27 4" strokeLinecap="round" />
        <circle cx="16" cy="18" r="12" fill="#FF8FC7" />
      </g>
      <text x="16" y="24.5" textAnchor="middle" fontFamily="Shrikhand, serif" fontSize="17" fill={INK}>5</text>
    </svg>
  );
}

export function TrolleyIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M5 9 H27 L25 23 H7 Z" fill="#6FBF73" />
        <rect x="3" y="6" width="26" height="4" rx="1.5" fill={INK} />
        <circle cx="10" cy="26" r="3" fill={INK} />
        <circle cx="22" cy="26" r="3" fill={INK} />
      </g>
    </svg>
  );
}

export function BandageIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <g transform="rotate(-40 16 16)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <rect x="2" y="10" width="28" height="12" rx="6" fill="#FFD9A8" />
        <rect x="11" y="10" width="10" height="12" fill="#FF8FC7" />
      </g>
      <g fill={INK}>
        <circle cx="14.5" cy="15" r="1" />
        <circle cx="17.5" cy="17" r="1" />
        <circle cx="15" cy="18.5" r="1" />
      </g>
    </svg>
  );
}

export function CardsIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <rect x="3" y="5" width="15" height="21" rx="3" fill={INK} transform="rotate(-10 10 15)" />
        <rect x="13" y="6" width="15" height="21" rx="3" fill="#FFF6EE" transform="rotate(8 20 16)" />
      </g>
      <path d="M17 13 H24 M17 17 H22" stroke={INK} strokeWidth="2" strokeLinecap="round" transform="rotate(8 20 16)" />
    </svg>
  );
}

export function MaskIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <path d="M4 7 Q16 3 28 7 Q28 22 16 28 Q4 22 4 7 Z" fill="#FFC93C" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M9 13 Q11 11 13 13 M19 13 Q21 11 23 13" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M11 19 Q16 24 21 19" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function PenIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M6 26 L8 19 L22 5 L27 10 L13 24 Z" fill="#9ED8FF" />
        <path d="M6 26 L8 19 L13 24 Z" fill="#FFD9A8" />
        <path d="M19 8 L24 13" />
      </g>
    </svg>
  );
}

export function SpyIcon({ style }: { style?: CSSProperties }) {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" style={style}>
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M5 13 Q16 2 27 13 Z" fill={INK} />
        <path d="M2 14 H30" strokeLinecap="round" />
        <circle cx="10" cy="20" r="4.5" fill="#FFF6EE" />
        <circle cx="22" cy="20" r="4.5" fill="#FFF6EE" />
        <path d="M14.5 20 Q16 18.5 17.5 20" fill="none" />
      </g>
    </svg>
  );
}
