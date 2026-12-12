import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { mascot } from '../assets';
import { Avatar } from '../components/Avatar';
import { RuleSticker, TimerRing, useCountdown } from '../components/GameBits';
import { dealCharacters, dealTwists, pick, type Character } from '../data';
import type { Action, Player } from '../game';
import { play } from '../sound';
import './Trolley.css';

const ARGUE = 60;
type Side = 'L' | 'R';

/**
 * Two defenders each pick one of three characters, argue for 60 s, a plot twist lands,
 * then the player whose turn it is pulls the lever. Splat: the losing defender drinks 2, the other +1.
 */
export function Trolley({ player, others, dispatch }: { player: Player; others: Player[]; dispatch: (a: Action) => void }) {
  const [a, b] = useMemo(() => {
    const first = pick(others);
    return [first, pick(others.filter((p) => p.id !== first.id))];
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [offers] = useState(() => dealCharacters(6));
  const [twists] = useState(() => dealTwists(2));
  const [chosen, setChosen] = useState<{ L?: Character; R?: Character }>({});
  const [phase, setPhase] = useState<'pickL' | 'pickR' | 'defend' | 'twist' | 'done'>('pickL');
  const [hit, setHit] = useState<Side | null>(null);
  const left = useCountdown(phase === 'defend', ARGUE);

  useEffect(() => {
    if (phase !== 'done') return;
    const t = window.setTimeout(() => play('boom'), 1150);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === 'pickL' || phase === 'pickR') {
    const side: Side = phase === 'pickL' ? 'L' : 'R';
    const who = side === 'L' ? a : b;
    const list = side === 'L' ? offers.slice(0, 3) : offers.slice(3, 6);
    return (
      <div className={`screen trolley pick-${side}`} key={phase}>
        <div className="trolley-head">
          <h1 className="display shadow-orange trolley-title">
            {who.name}, pick
            <br />
            who you defend.
          </h1>
          <Avatar player={who} size={54} />
        </div>
        <div className="char-list">
          {list.map((c, i) => (
            <button
              key={c.text}
              className="char"
              style={{ animationDelay: `${0.15 + i * 0.08}s` }}
              onClick={() => {
                setChosen((s) => ({ ...s, [side]: c }));
                setPhase(side === 'L' ? 'pickR' : 'defend');
              }}
            >
              {c.image ? <img src={c.image} alt="" /> : <span className="char-noimg" />}
              <span>{c.text}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const L = chosen.L!;
  const R = chosen.R!;
  const done = phase === 'done';
  const loser = hit === 'L' ? a : b;
  const winner = hit === 'L' ? b : a;

  const face = (side: Side, c: Character) => (
    <div className={`track-face ${side}${done && hit === side ? ' hit' : ''}`}>
      <div className="track-pic">{c.image ? <img src={c.image} alt="" /> : <span className="char-noimg" />}</div>
      {done && hit === side && <span className="splat">SPLAT!</span>}
    </div>
  );

  const card = (side: Side, who: Player, c: Character, twist: string) => (
    <div className={`defend-card ${side}${done && hit === side ? ' gone' : ''}`}>
      <span className="defend-who">{who.name} defends</span>
      <span className="defend-text">{c.text}</span>
      {phase !== 'defend' && <span className={`twist ${side}`}>Twist: {twist.charAt(0).toLowerCase() + twist.slice(1)}</span>}
    </div>
  );

  return (
    <div className="screen trolley">
      <div className="trolley-head">
        <h1 className="display shadow-orange trolley-title">
          {phase === 'defend' ? (
            <>
              Argue.
              <br />
              Badly.
            </>
          ) : (
            <>
              {player.name}, pull
              <br />
              the lever.
            </>
          )}
        </h1>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <TimerRing left={left} total={ARGUE} running={phase === 'defend'} />
          <RuleSticker />
        </div>
      </div>

      <div className="track">
        <svg viewBox="0 0 336 294" preserveAspectRatio="none" aria-hidden="true">
          <path d="M168 300 L168 190 Q168 160 140 130 L52 46 M168 190 Q168 160 196 130 L284 46" fill="none" stroke="#2B1030" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M168 300 L168 190 Q168 160 140 130 L52 46 M168 190 Q168 160 196 130 L284 46" fill="none" stroke="#B07A4A" strokeWidth="11" strokeDasharray="4 9" />
          <g style={{ transformOrigin: '226px 214px', transition: 'transform 0.25s', transform: `rotate(${hit === 'L' ? -35 : hit === 'R' ? 35 : 0}deg)` }}>
            <path d="M226 214 L226 176" stroke="#2B1030" strokeWidth="6" strokeLinecap="round" />
            <circle cx="226" cy="172" r="9" fill="#FF5A1F" stroke="#2B1030" strokeWidth="3" />
          </g>
          <rect x="210" y="210" width="32" height="14" rx="5" fill="#2B1030" />
        </svg>
        {face('L', L)}
        {face('R', R)}
        <div className={`cart${done ? ` go${hit}` : ''}`}>
          <img src={mascot.tipsy} alt="Raccoon driving a trash-bin trolley" />
          <svg viewBox="0 0 74 58" aria-hidden="true">
            <path d="M6 10 H68 L62 46 H12 Z" fill="#6FBF73" stroke="#2B1030" strokeWidth="3.5" strokeLinejoin="round" />
            <rect x="2" y="4" width="70" height="9" rx="3" fill="#2B1030" />
            <path d="M24 20 V38 M37 20 V38 M50 20 V38" stroke="#2B1030" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
            <circle cx="20" cy="50" r="7" fill="#2B1030" />
            <circle cx="54" cy="50" r="7" fill="#2B1030" />
          </svg>
        </div>
      </div>

      <div className="defend-grid">
        {card('L', a, L, twists[0] ?? '')}
        {card('R', b, R, twists[1] ?? twists[0] ?? '')}
      </div>

      <div style={{ flexGrow: 1 }} />

      {phase === 'defend' && (
        <button className="btn btn-ink" style={{ border: 0 }} onClick={() => setPhase('twist')}>
          Plot twist
        </button>
      )}
      {phase === 'twist' && (
        <div className="lever-row">
          <button className="btn lever-btn" style={{ background: '#FFC93C' } as CSSProperties} onClick={() => { setHit('L'); setPhase('done'); }}>
            Flatten {a.name}’s
          </button>
          <button className="btn lever-btn" style={{ background: '#9ED8FF' } as CSSProperties} onClick={() => { setHit('R'); setPhase('done'); }}>
            Flatten {b.name}’s
          </button>
        </div>
      )}
      {done && (
        <div className="lever-row done">
          <p className="trolley-result">
            Splat. {loser.name} drinks 2, {winner.name} +1.
          </p>
          <button
            className="btn btn-orange"
            onClick={() =>
              dispatch({
                type: 'result',
                deltas: [
                  { id: loser.id, points: 0, sips: 2 },
                  { id: winner.id, points: 1, sips: 0 },
                ],
              })
            }
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
