import type { CSSProperties } from 'react';
import { mascot } from '../assets';
import type { Player } from '../game';
import { Avatar } from './Avatar';
import './Handoff.css';

/** Mid-round phone pass: everyone else looks away until the right person taps. */
export function Handoff({ player, note, onReady }: { player: Player; note?: string; onReady: () => void }) {
  return (
    <div className="screen handoff" key={player.id}>
      <div className="handoff-middle">
        <div className="handoff-photo">
          <Avatar player={player} size={130} style={{ border: '5px solid #FFF6EE', boxShadow: '0 0 0 4px #2B1030', transform: 'rotate(-4deg)' }} />
          <img className="handoff-peek" src={mascot.peeking} alt="Raccoon covering its eyes" />
        </div>
        <p className="handoff-to">Hand the phone to</p>
        <h1 className="display shadow-ink handoff-name">{player.name}</h1>
        <p className="handoff-note">{note ?? 'Everyone else: eyes off.'}</p>
      </div>
      <button className="btn btn-ink" style={{ border: 0, '--sh': '#FFC93C' } as CSSProperties} onClick={onReady}>
        I'm {player.name}
      </button>
    </div>
  );
}
