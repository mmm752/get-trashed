import { useMemo, type CSSProperties } from 'react';
import { mascot } from '../assets';
import { Avatar } from '../components/Avatar';
import { LifelineChips } from '../components/Lifelines';
import { pick } from '../data';
import type { Action, Player } from '../game';
import './Pass.css';

export function Pass({
  player,
  special,
  others,
  round,
  rounds,
  dispatch,
}: {
  player: Player;
  special?: boolean;
  others: Player[];
  round: number;
  rounds: number;
  dispatch: (a: Action) => void;
}) {
  const snitch = useMemo(() => pick(others).name, [player.id]); // one snitch per turn
  return (
    <div className="screen pass">
      <span className="pass-round">
        Round {round} of {rounds}
      </span>

      <div className="pass-middle">
        <div className="pass-photo">
          <Avatar player={player} size={170} style={{ border: '6px solid #FFF6EE', boxShadow: '0 0 0 4px #2B1030', transform: 'rotate(-4deg)' }} />
          <img className="pass-peek" src={mascot.peeking} alt="Raccoon covering its eyes" />
        </div>
        <p style={{ margin: '28px 0 0', fontSize: 18, fontWeight: 500 }}>Hand the phone to</p>
        <h1 className="display shadow-ink pass-name">{player.name}</h1>
        <p className="pass-note">
          {special ? 'Special card. Everyone stay close.' : `Everyone else: eyes off the screen. We can see you, ${snitch}.`}
        </p>
        {!special && player.lifelines.length > 0 && (
          <div className="pass-lifelines">
            <LifelineChips kinds={player.lifelines} />
          </div>
        )}
      </div>

      <button className="btn btn-ink" style={{ border: 0, '--sh': '#FFC93C' } as CSSProperties} onClick={() => dispatch({ type: 'go', screen: 'play' })}>
        I'm {player.name}
      </button>
    </div>
  );
}
