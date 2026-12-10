import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { mascot } from '../assets';
import { Avatar } from '../components/Avatar';
import { Confetti } from '../components/Confetti';
import { FlagIcon } from '../components/Icons';
import { pick } from '../data';
import { ranking, type Action, type Player, type RoundResult } from '../game';
import './Leaderboard.css';

const BAR_COLORS = ['#FF5A1F', '#F9B8D6', '#9ED8FF', '#C9F27A', '#D9B8FF', '#FF8FC7'];

/** The raccoon's one-line verdict on the round. */
function comment(players: Player[], order: Player[], last: RoundResult | null, moved: Record<string, number>): string {
  const who = players.find((p) => p.id === last?.playerId);
  const leader = order[0];
  const bottom = order[order.length - 1];
  if (!who || !last) return `${leader.name} is winning. Somehow.`;
  if (last.outcome === 'drank') {
    return pick([
      `${who.name} is… hydrating.`,
      `${who.name} chose the drink. Respect, sort of.`,
      `${who.name} took ${last.sips === 1 ? 'a sip' : `${last.sips} sips`} instead. Coward. Hydrated coward.`,
      `${who.name}: zero points, some sips. A plan.`,
    ]);
  }
  const rest = bottom.id !== who.id ? ` ${bottom.name} is… hydrating.` : '';
  if (leader.id === who.id && (moved[who.id] ?? 0) > 0) return `${who.name} takes the lead. Unbearable now.`;
  if ((moved[who.id] ?? 0) > 0) return `${who.name} is climbing.${rest}`;
  return pick([`${who.name} did it. Fine.`, `${who.name} did it. Nobody clapped.`, `${who.name} +1. Don't let it go to your head.`]);
}

export function Leaderboard({
  players,
  before,
  last,
  round,
  rounds,
  dispatch,
}: {
  players: Player[];
  before: Record<string, number>;
  last: RoundResult | null;
  round: number;
  rounds: number;
  dispatch: (a: Action) => void;
}) {
  const order = useMemo(() => ranking(players), [players]);
  const prevOrder = useMemo(() => ranking(players, (p) => before[p.id] ?? p.score), [players, before]);
  const moved = useMemo(() => {
    const m: Record<string, number> = {};
    order.forEach((p, i) => (m[p.id] = prevOrder.findIndex((q) => q.id === p.id) - i));
    return m;
  }, [order, prevOrder]);
  const line = useMemo(() => comment(players, order, last, moved), [players, order, last, moved]);

  // Start from the old standings, then slide to the new ones.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setSettled(true), 380);
    return () => window.clearTimeout(id);
  }, []);

  const n = players.length;
  const rowH = n <= 5 ? 72 : n <= 7 ? 60 : 50;
  const gap = n <= 7 ? 10 : 7;
  const avatar = rowH - 22;
  const maxNow = Math.max(1, ...players.map((p) => p.score));
  const maxBefore = Math.max(1, ...players.map((p) => before[p.id] ?? p.score));
  const leaderHasPoints = order[0].score > 0;
  const isLast = round >= rounds;
  const drank = last?.outcome === 'drank';

  return (
    <div className="screen board">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h1 className="display shadow-orange board-title">
          After
          <br />
          round {round}
        </h1>
        <button className="icon-btn" aria-label="End game" onClick={() => dispatch({ type: 'endGame' })}>
          <FlagIcon />
        </button>
      </div>

      <div className="board-verdict">
        <div className="board-raccoon">
          {!drank && <Confetti mode="rain" count={10} />}
          <img src={drank ? mascot.tipsy : mascot.celebrating} alt={drank ? 'Raccoon, tipsy' : 'Raccoon celebrating'} />
        </div>
        <p className="bubble">{line}</p>
      </div>

      <div className="board-scroll">
      <div className="board-list" style={{ height: n * rowH + (n - 1) * gap }}>
        {order.map((p, i) => {
          const from = prevOrder.findIndex((q) => q.id === p.id);
          const pos = settled ? i : from;
          const score = settled ? p.score : (before[p.id] ?? p.score);
          const width = (score / (settled ? maxNow : maxBefore)) * 100;
          const first = pos === 0 && score > 0;
          const lastPlace = pos === n - 1 && n > 1;
          const up = moved[p.id] ?? 0;
          const sippedNow = last?.playerId === p.id && last.outcome === 'drank';
          return (
            <div
              key={p.id}
              className={`row${first ? ' first' : ''}${lastPlace ? ' last' : ''}${settled && up > 0 ? ' bounce' : ''}`}
              style={{ top: pos * (rowH + gap), height: rowH, '--bar': BAR_COLORS[i % BAR_COLORS.length] } as CSSProperties}
            >
              <span className="row-rank">{pos + 1}</span>
              <Avatar player={p} size={avatar} border={first ? '#2B1030' : '#FFF6EE'} />
              <div className="row-mid">
                <span className="row-name">
                  {p.name}
                  {settled && up > 0 && <span className="row-move up">▲{up}</span>}
                  {settled && up < 0 && <span className="row-move down">▼{-up}</span>}
                  {sippedNow && <span className="row-move drinks">drinks {last.sips}</span>}
                </span>
                <div className="bar">
                  <div style={{ width: `${Math.max(width, score > 0 ? 6 : 0)}%` }} />
                </div>
              </div>
              <span className="row-score">{score}</span>
            </div>
          );
        })}
      </div>
      </div>

      {settled && leaderHasPoints && <Confetti mode="burst" count={48} x={55} y={34} spread={1.2} />}

      <button className="btn btn-orange" style={{ border: 0, '--sh': '#FFC93C' } as CSSProperties} onClick={() => dispatch({ type: 'nextRound' })}>
        {isLast ? 'See the damage' : 'Next round'}
      </button>
    </div>
  );
}
