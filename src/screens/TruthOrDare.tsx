import { useEffect, useState, type CSSProperties } from 'react';
import { mascot } from '../assets';
import { Avatar } from '../components/Avatar';
import { Glass } from '../components/Icons';
import { Reaction } from '../components/Reaction';
import { draw, type Card, type Spice, type TodKind } from '../data';
import type { Action, Player } from '../game';
import './TruthOrDare.css';

const SECONDS = 30;
const REACTION_MS = 950;

function useCountdown(running: boolean, seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + seconds * 1000;
    const id = window.setInterval(() => {
      const ms = Math.max(0, end - Date.now());
      setLeft(ms / 1000);
      if (ms === 0) window.clearInterval(id);
    }, 100);
    return () => window.clearInterval(id);
  }, [running, seconds]);
  return left;
}

export function TruthOrDare({
  player,
  round,
  rounds,
  spice,
  dispatch,
}: {
  player: Player;
  round: number;
  rounds: number;
  spice: Spice;
  dispatch: (a: Action) => void;
}) {
  const [kind, setKind] = useState<TodKind | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [outcome, setOutcome] = useState<'did' | 'drank' | null>(null);
  const left = useCountdown(!!card && !outcome, SECONDS);
  const timeUp = !!card && left <= 0;

  function choose(k: TodKind) {
    if (card) return;
    setKind(k);
    setCard(draw(k, spice));
  }

  function finish(o: 'did' | 'drank') {
    if (!card || outcome) return;
    setOutcome(o);
    const delta = { id: player.id, points: o === 'did' ? 1 : 0, sips: o === 'drank' ? card.sips : 0 };
    window.setTimeout(() => dispatch({ type: 'result', deltas: [delta] }), REACTION_MS);
  }

  const secs = Math.ceil(left);
  const timerStyle = {
    '--p': `${(left / SECONDS) * 360}deg`,
  } as CSSProperties;

  return (
    <div className="screen tod">
      <div className="tod-top">
        <span className="pill">
          {round}/{rounds}
        </span>
        <span
          className={`timer${card ? ' running' : ''}${card && secs <= 5 ? ' hurry' : ''}${timeUp ? ' up' : ''}`}
          style={timerStyle}
          aria-label={`${secs} seconds`}
          role="timer"
        >
          <span>{secs}</span>
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar player={player} size={52} />
        <span style={{ fontFamily: 'var(--display)', fontSize: 32, lineHeight: 1, overflowWrap: 'anywhere' }}>{player.name}</span>
      </div>

      <div className="segmented">
        <button className="tod-seg" aria-pressed={kind === 'truth'} disabled={!!card && kind !== 'truth'} onClick={() => choose('truth')}>
          Truth
        </button>
        <button className="tod-seg" aria-pressed={kind === 'dare'} disabled={!!card && kind !== 'dare'} onClick={() => choose('dare')}>
          Dare
        </button>
      </div>

      {card && kind ? (
        <div className={`tod-card ${kind}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="tod-kind">{kind}</span>
            <span aria-label={`${card.sips} sips`} style={{ display: 'flex', gap: 2 }}>
              {Array.from({ length: card.sips }, (_, i) => (
                <Glass key={i} />
              ))}
            </span>
          </div>
          <p className="tod-text">{card.text}</p>
        </div>
      ) : (
        <div className="tod-card empty">
          <span>Choose.</span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <img
          src={timeUp ? mascot.sad : mascot.sideEye}
          alt="Raccoon, judging"
          className={timeUp ? 'tod-raccoon wobble' : 'tod-raccoon'}
        />
      </div>

      <div style={{ flexGrow: 1 }} />

      <div className="tod-actions">
        <button className="btn btn-lime" disabled={!card} onClick={() => finish('did')}>
          Did it +1
        </button>
        <button className="btn btn-ink" disabled={!card} onClick={() => finish('drank')}>
          Drink {card?.sips ?? ''}
        </button>
      </div>

      {outcome === 'did' && <Reaction img={mascot.celebrating} word="Fine." color="#C9F27A" confetti />}
      {outcome === 'drank' && <Reaction img={mascot.hiccup} word="Glug glug." color="#FF8FC7" />}
    </div>
  );
}
