import { useState, type CSSProperties, type ReactNode } from 'react';
import { BackIcon, BandageIcon, BombIcon, CardsIcon, Chili, DiceIcon, FlameIcon, HandIcon, MaskIcon, PenIcon, SignpostIcon, SpyIcon, TargetIcon, TrolleyIcon } from '../components/Icons';
import type { Spice } from '../data';
import type { Action, Choice } from '../game';
import './PickGame.css';

interface Tile {
  id: string;
  game?: Choice; // set only for games that are playable already
  title: string;
  bg: string;
  fg: string;
  rot: number;
  anim: string;
  dur?: string;
  burst: string;
  glow?: boolean;
  big?: boolean;
  icon: (style: CSSProperties) => ReactNode;
}

const TILES: Tile[] = [
  { id: 'mix', game: 'mix', title: 'Mix it up', bg: '#2B1030', fg: '#FFF6EE', rot: -1.5, anim: 'roll', burst: 'clack!', big: true, icon: (s) => <DiceIcon style={s} /> },
  { id: 'tod', game: 'tod', title: 'Truth or Dare', bg: '#FF5A1F', fg: '#2B1030', rot: 1, anim: 'flare', burst: 'fwoosh!', glow: true, icon: (s) => <FlameIcon style={s} /> },
  { id: 'wyr', game: 'wyr', title: 'Would You Rather', bg: '#FFC93C', fg: '#2B1030', rot: -1, anim: 'wiggle', burst: 'boing!', icon: (s) => <SignpostIcon style={s} /> },
  { id: 'nhie', game: 'nhie', title: 'Never Have I Ever', bg: '#9ED8FF', fg: '#2B1030', rot: 1.5, anim: 'wave', burst: 'ooh!', icon: (s) => <HandIcon style={s} /> },
  { id: 'mlt', game: 'mlt', title: 'Most Likely To', bg: '#C9F27A', fg: '#2B1030', rot: -1.5, anim: 'thunk', burst: 'thunk!', icon: (s) => <TargetIcon style={s} /> },
  { id: 'five', game: 'five', title: '5 Seconds', bg: '#D9B8FF', fg: '#2B1030', rot: 1, anim: 'boom', dur: '1.1s', burst: 'KABOOM!', icon: (s) => <BombIcon style={s} /> },
  { id: 'trolley', game: 'trolley', title: 'Trolley Problem', bg: '#FFF6EE', fg: '#2B1030', rot: -1, anim: 'thunk', burst: 'SPLAT!', icon: (s) => <TrolleyIcon style={s} /> },
  { id: 'shit', game: 'shit', title: 'Shit Happens', bg: '#FFC93C', fg: '#2B1030', rot: 1.5, anim: 'wiggle', burst: 'ouch.', icon: (s) => <BandageIcon style={s} /> },
  { id: 'cah', game: 'cah', title: 'Cards Against Us', bg: '#2B1030', fg: '#FFF6EE', rot: -1.5, anim: 'flare', burst: 'rude.', icon: (s) => <CardsIcon style={s} /> },
  { id: 'charades', game: 'charades', title: 'Charades', bg: '#9ED8FF', fg: '#2B1030', rot: 1, anim: 'wave', burst: 'shh!', icon: (s) => <MaskIcon style={s} /> },
  { id: 'who', game: 'who', title: 'Who Wrote It?', bg: '#D9B8FF', fg: '#2B1030', rot: -1, anim: 'wiggle', burst: 'hmm.', icon: (s) => <PenIcon style={s} /> },
  { id: 'impostor', game: 'impostor', title: 'Impostor', bg: '#FF8FC7', fg: '#2B1030', rot: 1.5, anim: 'roll', burst: 'sus.', icon: (s) => <SpyIcon style={s} /> },
];

const LEVELS: { id: Spice; label: string; chilis: number }[] = [
  { id: 'mild', label: 'Mild', chilis: 1 },
  { id: 'spicy', label: 'Spicy', chilis: 2 },
  { id: 'unhinged', label: 'Unhinged', chilis: 3 },
];

export function PickGame({ spice, dispatch }: { spice: Spice; dispatch: (a: Action) => void }) {
  const [sel, setSel] = useState<Choice | null>(null);
  // Which tile was tapped last and how many taps so far: re-keys the animation so it replays.
  const [tap, setTap] = useState<{ id: string; n: number } | null>(null);
  const [spiceTaps, setSpiceTaps] = useState(0);

  const shake = spice === 'unhinged' && spiceTaps > 0;

  return (
    <div className="screen pick" key={shake ? `shake${spiceTaps}` : 'calm'} style={shake ? { animation: 'shake 0.45s ease-in-out' } : undefined}>
      <div>
        <button className="icon-btn" aria-label="Back" onClick={() => dispatch({ type: 'go', screen: 'players' })}>
          <BackIcon />
        </button>
      </div>

      <h1 className="display shadow-orange pick-title">
        Pick your
        <br />
        poison
      </h1>

      <div className="tiles">
        {TILES.map((t) => {
          const tapped = tap?.id === t.id;
          const on = !!t.game && sel === t.game;
          const locked = !t.game;
          return (
            <button
              key={t.id}
              className={`tile${on ? ' on' : ''}${on && t.glow ? ' glow' : ''}${locked ? ' locked' : ''}`}
              aria-pressed={on}
              style={{ background: t.bg, color: t.fg, '--rot': `${t.rot}deg` } as CSSProperties}
              onClick={() => {
                setTap((p) => ({ id: t.id, n: (p?.n ?? 0) + 1 }));
                if (t.game) setSel(t.game);
              }}
            >
              <span className={`tile-icon${t.id === 'mix' ? ' plain' : ''}`}>
                <span key={tapped ? tap.n : 0} style={{ display: 'flex', animation: tapped ? `${t.anim} ${t.dur ?? '0.8s'} ease-out` : undefined }}>
                  {t.icon({})}
                </span>
              </span>
              <span className="tile-title" style={t.big ? ({ '--fs': '21px' } as CSSProperties) : undefined}>
                {t.title}
              </span>
              {locked && <span className="soon">soon</span>}
              {tapped && (
                <span key={tap.n} className="tile-burst" aria-hidden="true">
                  {locked ? 'not yet.' : t.burst}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="segmented" style={{ '--n': 3 } as CSSProperties}>
        {LEVELS.map((l) => {
          const on = spice === l.id;
          return (
            <button
              key={l.id}
              aria-pressed={on}
              className="spice"
              onClick={() => {
                setSpiceTaps((n) => n + 1);
                dispatch({ type: 'setSpice', spice: l.id });
              }}
            >
              <span key={on ? spiceTaps : 'x'} style={{ display: 'flex', animation: on && spiceTaps > 0 ? 'wiggle 0.6s ease-out' : undefined }}>
                {Array.from({ length: l.chilis }, (_, i) => (
                  <Chili key={i} />
                ))}
              </span>
              <span>{l.label}</span>
            </button>
          );
        })}
      </div>

      {sel ? (
        <button className="btn btn-ink" style={{ border: 0 }} onClick={() => dispatch({ type: 'startGame', choice: sel })}>
          Let's go
        </button>
      ) : (
        <button className="btn btn-ghost" disabled>
          Let's go
        </button>
      )}
    </div>
  );
}
