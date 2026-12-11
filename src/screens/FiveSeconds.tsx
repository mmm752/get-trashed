import { useEffect, useState } from 'react';
import { mascot } from '../assets';
import { CardLabel, PlayerLine, useCountdown } from '../components/GameBits';
import { Reaction } from '../components/Reaction';
import { draw, type Spice } from '../data';
import type { Action, Player } from '../game';
import './FiveSeconds.css';

const FUSE = 5;
const REACTION_MS = 950;

/** "Name 3 …" before the bomb goes off. All three ticked → +1, otherwise drink. */
export function FiveSeconds({ player, spice, dispatch }: { player: Player; spice: Spice; dispatch: (a: Action) => void }) {
  const [card] = useState(() => draw('five_seconds', spice));
  const [lit, setLit] = useState(false);
  const [ticks, setTicks] = useState([false, false, false]);
  const [outcome, setOutcome] = useState<'did' | 'drank' | null>(null);
  const all = ticks.every(Boolean);
  const left = useCountdown(lit && !all && !outcome, FUSE);
  const boom = lit && left <= 0 && !all;
  const defused = lit && all && left > 0;

  // Shake the phone a little when it blows up.
  useEffect(() => {
    if (boom) navigator.vibrate?.(300);
  }, [boom]);

  function finish(o: 'did' | 'drank') {
    if (outcome) return;
    setOutcome(o);
    const delta = { id: player.id, points: o === 'did' ? 1 : 0, sips: o === 'drank' ? card.sips : 0 };
    window.setTimeout(() => dispatch({ type: 'result', deltas: [delta] }), REACTION_MS);
  }

  return (
    <div className={`screen five${boom ? ' exploded' : ''}`}>
      <div style={{ paddingTop: 6 }}>
        <PlayerLine player={player} />
      </div>

      <div className="game-card five-card">
        <div>
          <CardLabel bg="#D9B8FF" color="#2B1030">
            Name 3
          </CardLabel>
        </div>
        <p className="game-card-text">{card.text.replace(/^name 3\s*/i, '').replace(/^./, (c) => c.toUpperCase())}</p>
      </div>

      <div className="bomb-zone">
        {boom ? (
          <div className="boom">
            <span>BOOM.</span>
            <img src={mascot.sad} alt="Sad raccoon" />
          </div>
        ) : defused ? (
          <div className="boom defused">
            <span>Defused.</span>
            <img src={mascot.celebrating} alt="Raccoon celebrating" />
          </div>
        ) : (
          <button className={`bomb${lit ? ' lit' : ''}`} onClick={() => setLit(true)} disabled={lit} aria-label={lit ? 'Bomb timer' : 'Light the fuse'}>
            <svg viewBox="0 0 230 240" aria-hidden="true">
              <path d="M150 64 Q172 30 196 34" fill="none" stroke="#2B1030" strokeWidth="6" strokeLinecap="round" />
              <rect x="128" y="56" width="34" height="26" rx="6" transform="rotate(35 145 69)" fill="#4A3A55" stroke="#2B1030" strokeWidth="5" />
              <circle cx="112" cy="144" r="88" fill="#2B1030" />
              <circle cx="80" cy="110" r="16" fill="#FFF6EE" opacity="0.25" />
            </svg>
            {lit && (
              <svg viewBox="0 0 24 24" className="spark" aria-hidden="true">
                <path d="M12 1 L14 10 L23 12 L14 14 L12 23 L10 14 L1 12 L10 10Z" fill="#FFC93C" stroke="#FF5A1F" strokeWidth="2" />
              </svg>
            )}
            <span className="bomb-num" key={lit ? Math.ceil(left) : 'idle'}>
              {lit ? Math.ceil(left) : 'Go'}
            </span>
          </button>
        )}
      </div>

      <div className="ticks">
        {ticks.map((t, i) => (
          <button
            key={i}
            className={`tick${t ? ' on' : ''}`}
            aria-label={`Answer ${i + 1}`}
            aria-pressed={t}
            disabled={!lit || boom || !!outcome}
            onClick={() => setTicks((ts) => ts.map((x, j) => (j === i ? !x : x)))}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="actions-2">
        <button className="btn btn-lime" disabled={!all || boom} onClick={() => finish('did')}>
          Got 3! +1
        </button>
        <button className="btn btn-ink" disabled={!lit} onClick={() => finish('drank')}>
          Drink {card.sips}
        </button>
      </div>

      {outcome === 'did' && <Reaction img={mascot.celebrating} word="Fine." color="#C9F27A" confetti />}
      {outcome === 'drank' && <Reaction img={mascot.hiccup} word="Glug glug." color="#FF8FC7" />}
    </div>
  );
}
