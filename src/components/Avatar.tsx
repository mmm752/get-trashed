// Drawn placeholder faces until selfies and doodles arrive in a later stage.
// The first five match the faces in design/screens.
import type { CSSProperties, ReactNode } from 'react';
import type { Player } from '../game';

const INK = '#2B1030';
const BG = ['#FFD9A8', '#C9E6FF', '#D8F5A2', '#FFE07A', '#E4C9FF', '#FFC2DF', '#B8F0E0', '#FFD0C2', '#DCD3FF', '#F5F0A8'];
const SKIN = ['#E0A26E', '#C68B5E', '#F2C49B', '#8D5B3C', '#F5D3B5', '#A86F48', '#F0BC8C', '#6E4530', '#E8B48A', '#D49A6A'];

const EXTRAS: ReactNode[] = [
  <path key="0" d="M27 21 L22 7 L33 17 M53 21 L58 7 L47 17" fill="none" stroke="#E0262B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />,
  <path key="1" d="M28 43 Q34 38 40 43 Q46 38 52 43" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />,
  <g key="2">
    <circle cx="33" cy="34" r="6" fill="none" stroke={INK} strokeWidth="3" />
    <circle cx="47" cy="34" r="6" fill="none" stroke={INK} strokeWidth="3" />
    <path d="M39 34 L41 34" stroke={INK} strokeWidth="3" />
  </g>,
  <path key="3" d="M26 20 L30 9 L36 17 L40 7 L44 17 L50 9 L54 20 Z" fill="#FFC93C" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />,
  <g key="4">
    <path d="M29 29 Q40 24 51 29" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <circle cx="50" cy="44" r="2.5" fill={INK} />
  </g>,
  <g key="5">
    <rect x="25" y="30" width="13" height="8" rx="3" fill={INK} />
    <rect x="42" y="30" width="13" height="8" rx="3" fill={INK} />
    <path d="M38 33 H42" stroke={INK} strokeWidth="3" />
  </g>,
  <g key="6" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" fill="#FF8FC7">
    <path d="M40 17 L29 10 L29 24 Z" />
    <path d="M40 17 L51 10 L51 24 Z" />
    <circle cx="40" cy="17" r="3.5" />
  </g>,
  <g key="7" stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
    <path d="M30 21 L40 1 L50 21 Z" fill="#9ED8FF" />
    <circle cx="40" cy="2" r="3" fill="#FF5A1F" />
  </g>,
  <path key="8" d="M32 42 Q40 50 48 42 Z" fill="#FFF6EE" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />,
  <path key="9" d="M23 27 Q40 15 57 27" fill="none" stroke="#FF5A1F" strokeWidth="5" strokeLinecap="round" />,
];

export function Face({ face }: { face: number }) {
  const i = face % BG.length;
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <rect width="80" height="80" fill={BG[i]} />
      <circle cx="40" cy="36" r="17" fill={SKIN[i]} />
      <path d="M8 82 Q40 50 72 82Z" fill={SKIN[i]} />
      {EXTRAS[i]}
    </svg>
  );
}

export function Avatar({ player, size, border, style }: { player: Player; size: number; border?: string; style?: CSSProperties }) {
  return (
    <span className="avatar" style={{ width: size, height: size, borderColor: border, ...style }}>
      {player.avatar || player.photo ? (
        <img src={player.avatar ?? player.photo} alt="" draggable={false} />
      ) : (
        <Face face={player.face} />
      )}
    </span>
  );
}
