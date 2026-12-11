import { useMemo, useState, type CSSProperties } from 'react';
import { mascot } from '../assets';
import { Avatar } from '../components/Avatar';
import { GameTop, Sips, WhoList, toggled } from '../components/GameBits';
import { Reaction } from '../components/Reaction';
import type { Special as SpecialCard } from '../data';
import type { Action, Player } from '../game';
import { useSound } from '../sound';
import './Special.css';

const REACTION_MS = 950;

/** "Everyone drinks", "Pick who drinks", "The leader drinks", "Last place drinks". */
export function Special({
  card,
  player,
  players,
  round,
  rounds,
  dispatch,
}: {
  card: SpecialCard;
  player: Player;
  players: Player[];
  round: number;
  rounds: number;
  dispatch: (a: Action) => void;
}) {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [done, setDone] = useState(false);
  useSound('ding', 150);

  // Who drinks without anyone choosing. Ties all drink.
  const fixed = useMemo(() => {
    if (card.kind === 'everyone') return players;
    if (card.kind === 'pick') return [];
    const scores = players.map((p) => p.score);
    const target = card.kind === 'leader' ? Math.max(...scores) : Math.min(...scores);
    return players.filter((p) => p.score === target);
  }, [card.kind, players]);

  const tie = card.kind !== 'everyone' && card.kind !== 'pick' && fixed.length > 1;
  const drinkers = card.kind === 'pick' ? players.filter((p) => picked.has(p.id)) : fixed;

  function cheers() {
    if (done || drinkers.length === 0) return;
    setDone(true);
    window.setTimeout(
      () => dispatch({ type: 'result', deltas: drinkers.map((p) => ({ id: p.id, points: 0, sips: card.sips })) }),
      REACTION_MS,
    );
  }

  return (
    <div className="screen special">
      <GameTop round={round} rounds={rounds} />

      <h1 className="display shadow-orange special-stamp">Special card.</h1>

      <div className="special-card">
        <div className="game-card-head">
          <span className="card-label" style={{ background: '#FFC93C', color: '#2B1030' }}>
            {card.kind === 'pick' ? `${player.name} decides` : 'Special'}
          </span>
          <Sips n={card.sips} fill="#FFC93C" />
        </div>
        <p className="special-title">{card.title}</p>
        <p className="special-line">{tie ? 'It’s a tie. Everyone tied drinks.' : card.line}</p>
      </div>

      {card.kind === 'pick' ? (
        <WhoList
          players={players.filter((p) => p.id !== player.id)}
          picked={picked}
          onToggle={(id) => setPicked((s) => toggled(s, id))}
          label={(on) => (on ? `drinks ${card.sips}` : 'safe')}
        />
      ) : (
        <div className="special-faces">
          {fixed.map((p, i) => (
            <span key={p.id} className="special-face" style={{ animationDelay: `${0.5 + i * 0.07}s` } as CSSProperties}>
              <Avatar player={p} size={fixed.length > 6 ? 52 : 64} />
              <span>{p.name}</span>
            </span>
          ))}
        </div>
      )}

      {card.kind !== 'pick' && <div style={{ flexGrow: 1 }} />}

      <button className="btn btn-ink" disabled={drinkers.length === 0} onClick={cheers}>
        {card.kind === 'pick' ? (drinkers.length ? 'Drink up.' : 'Pick someone') : 'Cheers.'}
      </button>

      {done && <Reaction img={mascot.hiccup} word="Glug glug." color="#FF8FC7" />}
    </div>
  );
}
