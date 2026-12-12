import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { Card, Rule } from '../data';
import { play } from '../sound';
import type { Player } from '../game';
import { Avatar } from './Avatar';
import { Glass } from './Icons';
import './GameBits.css';

/** The house rule in force; App provides it, the game screens show it as a sticker. */
export const RuleContext = createContext<Rule | null>(null);

/** A sticker on cards a player wrote. */
export function ByLine({ card }: { card: Card }) {
  if (!card.author) return null;
  return <span className="byline">by {card.author}</span>;
}

export function RuleSticker() {
  const rule = useContext(RuleContext);
  if (!rule) return null;
  return (
    <span className="rule-sticker" title={rule.text}>
      Rule: {rule.sticker}
    </span>
  );
}

/** Seconds left on a clock that runs while `running` is true. Changing `reset` restarts it. */
export function useCountdown(running: boolean, seconds: number, reset: unknown = 0) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + seconds * 1000;
    const id = window.setInterval(() => {
      const ms = Math.max(0, end - Date.now());
      setLeft(ms / 1000);
      if (ms === 0) window.clearInterval(id);
    }, 100);
    setLeft(seconds);
    return () => window.clearInterval(id);
  }, [running, seconds, reset]);
  return left;
}

export function TimerRing({ left, total, running }: { left: number; total: number; running: boolean }) {
  const secs = Math.ceil(left);
  const up = running && left <= 0;
  return (
    <span
      className={`timer${running ? ' running' : ''}${running && secs <= 5 && !up ? ' hurry' : ''}${up ? ' up' : ''}`}
      style={{ '--p': `${(left / total) * 360}deg` } as CSSProperties}
      aria-label={`${secs} seconds`}
      role="timer"
    >
      <span>{secs}</span>
    </span>
  );
}

/** Round pill on the left, anything (usually a timer) on the right. */
export function GameTop({ round, rounds, children }: { round: number; rounds: number; children?: ReactNode }) {
  return (
    <div className="game-top">
      <span className="pill">
        {round}/{rounds}
      </span>
      <RuleSticker />
      {children}
    </div>
  );
}

export function PlayerLine({ player }: { player: Player }) {
  return (
    <div className="player-line">
      <Avatar player={player} size={52} />
      <span>{player.name}</span>
    </div>
  );
}

/** Sips as glasses, out of three. */
export function Sips({ n, fill = '#FFF6EE' }: { n: number; fill?: string }) {
  return (
    <span aria-label={`${n} ${n === 1 ? 'sip' : 'sips'}`} style={{ display: 'flex', gap: 2 }}>
      {Array.from({ length: Math.max(3, n) }, (_, i) => (
        <span key={i} style={{ opacity: i < n ? 1 : 0.3, display: 'flex' }}>
          <Glass fill={i < n ? fill : 'none'} />
        </span>
      ))}
    </span>
  );
}

export function CardLabel({ children, bg = '#2B1030', color = '#FFF6EE' }: { children: ReactNode; bg?: string; color?: string }) {
  return (
    <span className="card-label" style={{ background: bg, color }}>
      {children}
    </span>
  );
}

/** Big 3… 2… 1… then the word, then onDone. */
export function OnThree({ word = 'Now!', onDone }: { word?: string; onDone: () => void }) {
  const [n, setN] = useState(3);
  useEffect(() => {
    if (n < 0) return;
    play(n === 0 ? 'ding' : 'tick');
    const t = window.setTimeout(() => (n === 0 ? onDone() : setN(n - 1)), n === 0 ? 900 : 800);
    return () => window.clearTimeout(t);
  }, [n, onDone]);
  return (
    <div className="on-three" aria-live="assertive">
      <span key={n} className={n === 0 ? 'go' : ''}>
        {n === 0 ? word : n}
      </span>
    </div>
  );
}

/**
 * A list of players to tap. `label(on)` is the chip on the right, e.g. "+1" / "drink 2".
 */
export function WhoList({
  players,
  picked,
  onToggle,
  label,
}: {
  players: Player[];
  picked: Set<string>;
  onToggle: (id: string) => void;
  label: (on: boolean) => string;
}) {
  return (
    <div className="who-list">
      {players.map((p, i) => {
        const on = picked.has(p.id);
        return (
          <button
            key={p.id}
            className={`who${on ? ' on' : ''}`}
            aria-pressed={on}
            style={{ animationDelay: `${0.25 + i * 0.06}s` }}
            onClick={() => onToggle(p.id)}
          >
            <Avatar player={p} size={44} />
            <span className="who-name">{p.name}</span>
            {label(on) && <span className="who-chip">{label(on)}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function toggled(set: Set<string>, id: string): Set<string> {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}
