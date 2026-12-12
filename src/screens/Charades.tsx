import { useEffect, useState } from 'react';
import { mascot } from '../assets';
import { CardLabel, GameTop, PlayerLine, Sips, TimerRing, WhoList, useCountdown } from '../components/GameBits';
import { Reaction } from '../components/Reaction';
import { dealCharade, type Spice } from '../data';
import type { Action, Player } from '../game';
import { play } from '../sound';
import './Charades.css';

const SECONDS = 60;
const REACTION_MS = 950;

/** Act it out in 60 seconds. Guessed: you and the guesser +1. Time's up: drink. */
export function Charades({ player, others, round, rounds, spice, dispatch }: { player: Player; others: Player[]; round: number; rounds: number; spice: Spice; dispatch: (a: Action) => void }) {
  const [card] = useState(() => dealCharade(spice));
  const [phase, setPhase] = useState<'peek' | 'act' | 'who'>('peek');
  const [peeking, setPeeking] = useState(false);
  const [guesser, setGuesser] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<'did' | 'drank' | null>(null);
  const left = useCountdown(phase === 'act', SECONDS);
  const up = phase === 'act' && left <= 0;
  const second = Math.ceil(left);

  useEffect(() => {
    if (phase !== 'act' || outcome) return;
    if (second === 0) play('ding');
    else if (second <= 5) play('tick');
  }, [second]); // eslint-disable-line react-hooks/exhaustive-deps

  function finish(o: 'did' | 'drank') {
    if (outcome) return;
    setOutcome(o);
    const deltas =
      o === 'did'
        ? [{ id: player.id, points: 1, sips: 0 }, ...(guesser ? [{ id: guesser, points: 1, sips: 0 }] : [])]
        : [{ id: player.id, points: 0, sips: card.sips }];
    window.setTimeout(() => dispatch({ type: 'result', deltas }), REACTION_MS);
  }

  const showWord = phase === 'peek' || peeking;

  return (
    <div className="screen charades">
      <GameTop round={round} rounds={rounds}>
        <TimerRing left={left} total={SECONDS} running={phase === 'act'} />
      </GameTop>
      <PlayerLine player={player} />

      {phase !== 'who' && (
        <div className="game-card charade-card">
          <div className="game-card-head">
            <CardLabel bg="#C9F27A" color="#2B1030">
              {card.category || 'Act it out'}
            </CardLabel>
            <Sips n={card.sips} fill="#FF5A1F" />
          </div>
          <p className={`charade-word${showWord ? '' : ' hidden'}`}>{showWord ? card.text : 'No talking.'}</p>
        </div>
      )}

      {phase === 'peek' && (
        <>
          <p className="charade-note">Only you look. Then act.</p>
          <div style={{ flexGrow: 1 }} />
          <button className="btn btn-ink" style={{ border: 0 }} onClick={() => setPhase('act')}>
            Hide it. Go.
          </button>
        </>
      )}

      {phase === 'act' && (
        <>
          <button
            className="peek-btn"
            onPointerDown={() => setPeeking(true)}
            onPointerUp={() => setPeeking(false)}
            onPointerLeave={() => setPeeking(false)}
            onPointerCancel={() => setPeeking(false)}
          >
            Hold to peek
          </button>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src={up ? mascot.sad : mascot.pointing} alt="" className={`charade-raccoon${up ? ' wobble' : ''}`} />
          </div>
          <div className="actions-2">
            <button className="btn btn-lime" disabled={up} onClick={() => setPhase('who')}>
              Guessed!
            </button>
            <button className="btn btn-ink" onClick={() => finish('drank')}>
              Drink {card.sips}
            </button>
          </div>
        </>
      )}

      {phase === 'who' && (
        <>
          <h2 className="display charade-who">Who got it?</h2>
          <WhoList players={others} picked={new Set(guesser ? [guesser] : [])} onToggle={(id) => setGuesser(guesser === id ? null : id)} label={(on) => (on ? '+1' : '')} />
          <div style={{ flexGrow: 1 }} />
          <button className="btn btn-lime" disabled={!guesser} onClick={() => finish('did')}>
            Both +1
          </button>
        </>
      )}

      {outcome === 'did' && <Reaction img={mascot.celebrating} word="Fine." color="#C9F27A" confetti />}
      {outcome === 'drank' && <Reaction img={mascot.hiccup} word="Glug glug." color="#FF8FC7" />}
    </div>
  );
}
