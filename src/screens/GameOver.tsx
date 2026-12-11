import { useMemo, type CSSProperties } from 'react';
import { useSound } from '../sound';
import { mascot } from '../assets';
import { Avatar } from '../components/Avatar';
import { Confetti } from '../components/Confetti';
import { Crown } from '../components/Icons';
import { randomPunishment } from '../data';
import { ranking, type Action, type Player } from '../game';
import './GameOver.css';

// Podium order on screen: 2nd, 1st, 3rd.
const SPOTS = [
  { place: 2, color: '#FF8FC7', height: 0.73, size: 56, delay: 0.2 },
  { place: 1, color: '#FF5A1F', height: 1, size: 68, delay: 0.5 },
  { place: 3, color: '#9ED8FF', height: 0.53, size: 56, delay: 0 },
];

export function GameOver({ players, dispatch }: { players: Player[]; dispatch: (a: Action) => void }) {
  const order = useMemo(() => ranking(players), [players]);
  const loser = order[order.length - 1];
  const punishment = useMemo(() => randomPunishment(), []);
  useSound('fanfare', 200);
  useSound('trombone', 1100);

  return (
    <div className="screen over">
      <Confetti mode="rain" count={18} />

      <div className="over-head">
        <h1 className="display shadow-ink over-title">
          Game
          <br />
          over.
        </h1>
        <img src={mascot.passedOut} alt="Raccoon passed out next to an empty bottle" className="over-raccoon" />
      </div>

      <div className="podium">
        {SPOTS.map((s) => {
          const p = order[s.place - 1];
          if (!p) return <div key={s.place} />;
          return (
            <div key={s.place} className="podium-spot" style={{ '--h': s.height } as CSSProperties}>
              {s.place === 1 && <Crown />}
              <Avatar player={p} size={s.size} style={{ animation: `sticker-in 0.45s ${s.delay + 0.45}s var(--spring) both` }} />
              <span className="podium-name">{p.name}</span>
              <div
                className="podium-bar"
                style={{ background: s.color, fontSize: s.place === 1 ? 40 : 32, animationDelay: `${s.delay}s` }}
              >
                {s.place}
                <span className="podium-score">{p.score} {p.score === 1 ? 'pt' : 'pts'}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="punish">
        <span className="punish-head">{loser.name}, last place.</span>
        <p>{punishment}</p>
        <img src={mascot.sad} alt="Sad raccoon" />
      </div>

      <div style={{ flexGrow: 1 }} />

      <div className="over-actions">
        <button className="btn btn-ink" style={{ border: 0 }} onClick={() => dispatch({ type: 'go', screen: 'pick' })}>
          Again. Obviously.
        </button>
        <button className="btn btn-cream" style={{ boxShadow: 'none' }} onClick={() => dispatch({ type: 'go', screen: 'start' })}>
          Home
        </button>
      </div>
    </div>
  );
}
