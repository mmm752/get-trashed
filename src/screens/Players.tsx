import { useRef, useState, type CSSProperties } from 'react';
import { Avatar } from '../components/Avatar';
import { BackIcon, CrossIcon, PlusIcon } from '../components/Icons';
import { MAX_PLAYERS, MIN_PLAYERS, type Action, type Player } from '../game';
import './Players.css';

const TILTS = [-2, 1.5, -1, 2, -1.5, 1, -2.5, 2.5, -0.5, 1.5];

export function Players({ players, dispatch }: { players: Player[]; dispatch: (a: Action) => void }) {
  const [name, setName] = useState('');
  const [nope, setNope] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const full = players.length >= MAX_PLAYERS;
  const ready = players.length >= MIN_PLAYERS;

  function add() {
    const clean = name.trim();
    if (!clean) {
      input.current?.focus();
      return;
    }
    if (players.some((p) => p.name.toLowerCase() === clean.toLowerCase())) {
      setNope((n) => n + 1);
      return;
    }
    dispatch({ type: 'addPlayer', name: clean });
    setName('');
    input.current?.focus();
  }

  return (
    <div className="screen players">
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button className="icon-btn" aria-label="Back" onClick={() => dispatch({ type: 'go', screen: 'start' })}>
          <BackIcon />
        </button>
      </div>

      <div>
        <h1 className="display" style={{ fontSize: 40, lineHeight: 1.05, transform: 'none' }}>
          Who's here?
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 16, lineHeight: 1.4 }}>Snap a selfie. Someone else gets to ruin it.</p>
      </div>

      {!full && (
        <form
          className="name-bar"
          key={nope}
          style={nope ? { animation: 'shake 0.4s ease-in-out' } : undefined}
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <input
            ref={input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            maxLength={14}
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="done"
            aria-label="Player name"
          />
          <button type="submit" className="name-add squish" aria-label="Add player">
            <PlusIcon size={26} color="#FFF6EE" />
          </button>
        </form>
      )}

      <div className="player-grid">
        {players.map((p, i) => (
          <div key={p.id} className="player-tile" style={{ '--rot': `${TILTS[i % TILTS.length]}deg` } as CSSProperties}>
            <Avatar player={p} size={72} />
            <span className="player-name">{p.name}</span>
            <button className="player-remove squish" aria-label={`Remove ${p.name}`} onClick={() => dispatch({ type: 'removePlayer', id: p.id })}>
              <CrossIcon />
            </button>
          </div>
        ))}
        {!full && (
          <button className="player-add squish" onClick={() => input.current?.focus()}>
            <PlusIcon />
            <span style={{ fontSize: 15, fontWeight: 700 }}>Add</span>
          </button>
        )}
      </div>

      {ready && (
        <div className="next-tip">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FFC93C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 20 L5 15 L16 4 L20 8 L9 19 Z" />
            <path d="M13 7 L17 11" />
          </svg>
          <p>
            Next: you get a random friend's face and <b>30 seconds</b> to fix it.
          </p>
        </div>
      )}

      {ready ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn btn-orange" onClick={() => dispatch({ type: 'startSetup' })}>
            Start doodling
          </button>
          {players.every((p) => p.avatar) && (
            <button className="keep-faces" onClick={() => dispatch({ type: 'go', screen: 'pick' })}>
              Keep these faces
            </button>
          )}
        </div>
      ) : (
        <button className="btn btn-ghost" disabled>
          {MIN_PLAYERS - players.length} more
        </button>
      )}
    </div>
  );
}
