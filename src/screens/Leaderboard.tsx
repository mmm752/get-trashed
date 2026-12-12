import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { mascot } from '../assets';
import { Avatar } from '../components/Avatar';
import { Confetti } from '../components/Confetti';
import { FlagIcon } from '../components/Icons';
import { SoundToggle } from '../components/SoundToggle';
import { MusicToggle } from '../components/MusicToggle';
import { pick } from '../data';
import { ranking, type Action, type Player, type RoundResult } from '../game';
import './Leaderboard.css';

const BAR_COLORS = ['#FF5A1F', '#F9B8D6', '#9ED8FF', '#C9F27A', '#D9B8FF', '#FF8FC7'];

const sipWord = (n: number) => (n === 1 ? 'a sip' : `${n} sips`);

/** The raccoon's one-line verdict on the round. */
function comment(players: Player[], order: Player[], last: RoundResult | null, moved: Record<string, number>): string {
  const leader = order[0];
  const bottom = order[order.length - 1];
  if (!last) return `${leader.name} is winning. Somehow.`;
  const name = (id: string) => players.find((p) => p.id === id)?.name ?? '';
  if (last.nope) return pick([`${name(last.turnId)} said nope. Bold.`, 'Nope. Nobody drinks. Boring.', `${name(last.turnId)} used a lifeline. Coward. Smart coward.`]);
  if (last.won.length === 1) return `${name(last.won[0])} wins a lifeline. Use it wisely. Or don't.`;
  if (last.won.length > 1) return `${last.won.map(name).join(', ')} win lifelines. Generous.`;
  if (last.game === 'special') {
    const d = last.deltas;
    if (d.length >= players.length) return pick(['Everyone drinks. Healthy.', 'Special card. Special liver damage.']);
    if (d.length === 1) return pick([`${name(d[0].id)} drinks. Brutal.`, `Sorry, ${name(d[0].id)}. Not sorry.`]);
    return `${d.map((x) => name(x.id)).join(', ')}. Bottoms up.`;
  }
  const winners = last.deltas.filter((d) => d.points > 0).map((d) => name(d.id));
  const drinkers = last.deltas.filter((d) => d.sips > 0);
  const climber = [...order].sort((a, b) => (moved[b.id] ?? 0) - (moved[a.id] ?? 0))[0];
  const climbed = (moved[climber.id] ?? 0) > 0;

  // Nobody scored, nobody drank.
  if (winners.length === 0 && drinkers.length === 0) return pick(['Nothing happened. Suspicious.', 'Saints, all of you. Sure.']);

  // Only drinking.
  if (winners.length === 0) {
    if (drinkers.length === 1) {
      const d = drinkers[0];
      return pick([
        `${name(d.id)} is… hydrating.`,
        `${name(d.id)} took ${sipWord(d.sips)}. Coward. Hydrated coward.`,
        `${name(d.id)}: zero points, some sips. A plan.`,
      ]);
    }
    if (drinkers.length >= players.length - 1) return pick(['Everyone drinks. Healthy.', 'A group effort. In drinking.']);
    return `${drinkers.map((d) => name(d.id)).join(', ')}. Bottoms up.`;
  }

  // Someone scored.
  if (climbed && climber.id === leader.id) return `${climber.name} takes the lead. Unbearable now.`;
  const thirsty = drinkers.length > 0 ? ` ${drinkers.length === 1 ? name(drinkers[0].id) : 'The rest'} ${drinkers.length === 1 ? 'is' : 'are'}… hydrating.` : '';
  if (climbed) return `${climber.name} is climbing.${thirsty}`;
  if (winners.length === 1) {
    const w = winners[0];
    if (thirsty) return `${w} +1.${thirsty}`;
    return pick([`${w} did it. Fine.`, `${w} did it. Nobody clapped.`, `${w} +1. Don't let it go to your head.`, bottom.name !== w ? `${w} +1. ${bottom.name} is… hydrating.` : `${w} +1.`]);
  }
  return `${winners.join(', ')} called it.${thirsty}`;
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
  const drank = !!last && last.deltas.some((d) => d.sips > 0) && !last.deltas.some((d) => d.points > 0);

  return (
    <div className="screen board">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h1 className="display shadow-orange board-title">
          After
          <br />
          round {round}
        </h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <MusicToggle />
          <SoundToggle />
          <button className="icon-btn" aria-label="End game" onClick={() => dispatch({ type: 'endGame' })}>
            <FlagIcon />
          </button>
        </div>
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
          const sippedNow = last?.deltas.find((d) => d.id === p.id && d.sips > 0)?.sips ?? 0;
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
                  {sippedNow > 0 && <span className="row-move drinks">drinks {sippedNow}</span>}
                  {last?.won.includes(p.id) && <span className="row-move lifeline">+lifeline</span>}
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
