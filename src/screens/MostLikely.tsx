import { useCallback, useState } from 'react';
import { mascot } from '../assets';
import { ByLine, CardLabel, GameTop, OnThree, Sips, WhoList, toggled } from '../components/GameBits';
import { draw, type Spice } from '../data';
import type { Action, Player } from '../game';

/** Read the card, everyone points on three, whoever got the most fingers drinks. */
export function MostLikely({ players, round, rounds, spice, dispatch }: { players: Player[]; round: number; rounds: number; spice: Spice; dispatch: (a: Action) => void }) {
  const [card] = useState(() => draw('most_likely', spice));
  const [phase, setPhase] = useState<'read' | 'count' | 'pick'>('read');
  const [losers, setLosers] = useState<Set<string>>(new Set());
  const counted = useCallback(() => setPhase('pick'), []);

  return (
    <div className="screen" style={{ background: 'var(--lime)' }}>
      <GameTop round={round} rounds={rounds} />
      {phase !== 'pick' && (
        <div className="game-card">
          <ByLine card={card} />
          <div className="game-card-head">
            <CardLabel>Most likely to</CardLabel>
            <Sips n={card.sips} fill="#FF5A1F" />
          </div>
          <p className="game-card-text">{card.text}</p>
        </div>
      )}

      {phase === 'read' && (
        <>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src={mascot.pointing} alt="Raccoon pointing" style={{ width: 'min(200px, 26dvh)', aspectRatio: '1', objectFit: 'contain', animation: 'sticker-in 0.5s 0.3s var(--spring) both' }} />
          </div>
          <button className="btn btn-ink" style={{ border: 0 }} onClick={() => setPhase('count')}>
            Point on three
          </button>
        </>
      )}

      {phase === 'count' && <OnThree word="Point!" onDone={counted} />}

      {phase === 'pick' && (
        <>
          <h2 className="display" style={{ fontSize: 30, transform: 'none', animation: 'sticker-in 0.4s var(--spring) both' }}>
            Most fingers?
          </h2>
          <p style={{ margin: '-8px 0 0', fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>{card.text}</p>
          <WhoList players={players} picked={losers} onToggle={(id) => setLosers((l) => toggled(l, id))} label={(on) => (on ? `drinks ${card.sips}` : 'safe')} />
          <div style={{ flexGrow: 1 }} />
          <button
            className="btn btn-ink"
            style={{ border: 0 }}
            disabled={losers.size === 0}
            onClick={() => dispatch({ type: 'result', deltas: [...losers].map((id) => ({ id, points: 0, sips: card.sips })) })}
          >
            Drink up
          </button>
        </>
      )}
    </div>
  );
}
