import { useMemo, useState } from 'react';
import { mascot } from '../assets';
import { GameTop, WhoList } from '../components/GameBits';
import { Handoff } from '../components/Handoff';
import { Reaction } from '../components/Reaction';
import { dealSecretWord, pick, type Spice } from '../data';
import type { Action, Player } from '../game';
import './Impostor.css';

const REACTION_MS = 1100;

/**
 * Everyone sees the secret word, except one impostor who only gets the category.
 * One word each, then vote. Caught: the impostor drinks 2. Got away: the impostor +2, everyone else drinks 1.
 */
export function Impostor({ player, players, round, rounds, spice, dispatch }: { player: Player; players: Player[]; round: number; rounds: number; spice: Spice; dispatch: (a: Action) => void }) {
  const [secret] = useState(() => dealSecretWord(spice));
  const [impostor] = useState(() => pick(players).id);
  const order = useMemo(() => {
    const i = players.findIndex((p) => p.id === player.id);
    return [...players.slice(i), ...players.slice(0, i)];
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [starter] = useState(() => pick(players).name);
  const [step, setStep] = useState(0); // 0..n-1: each player looks, n: talk and vote
  // The first one already has the phone from the pass screen.
  const [handed, setHanded] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const [vote, setVote] = useState<string | null>(null);
  const [phase, setPhase] = useState<'talk' | 'vote' | 'reveal'>('talk');
  const [done, setDone] = useState(false);

  const looking = step < order.length;
  if (looking && !handed) return <Handoff player={order[step]} note="Look alone." onReady={() => setHanded(true)} />;

  const imp = players.find((p) => p.id === impostor)!;
  const caught = vote === impostor;

  function next() {
    setFlipped(false);
    setHanded(false);
    setStep(step + 1);
  }

  function finish() {
    if (done) return;
    setDone(true);
    const deltas = caught
      ? [{ id: impostor, points: 0, sips: 2 }]
      : [{ id: impostor, points: 2, sips: 0 }, ...players.filter((p) => p.id !== impostor).map((p) => ({ id: p.id, points: 0, sips: 1 }))];
    window.setTimeout(() => dispatch({ type: 'result', deltas }), REACTION_MS);
  }

  if (looking) {
    const me = order[step];
    const isImp = me.id === impostor;
    return (
      <div className="screen impostor" key={step}>
        <GameTop round={round} rounds={rounds} />
        <h1 className="display shadow-orange imp-title">{me.name}, tap the card.</h1>
        <button className={`imp-card${flipped ? ' flipped' : ''}${flipped && isImp ? ' imp' : ''}`} onClick={() => setFlipped(true)} aria-label="Show my card">
          {!flipped ? (
            <span className="imp-back">?</span>
          ) : isImp ? (
            <>
              <span className="imp-small">You're the</span>
              <span className="imp-big">Impostor.</span>
              <span className="imp-small">Category: {secret.category}</span>
            </>
          ) : (
            <>
              <span className="imp-small">{secret.category}</span>
              <span className="imp-big">{secret.word}</span>
              <span className="imp-small">Don't say it.</span>
            </>
          )}
        </button>
        <div style={{ flexGrow: 1 }} />
        <button className="btn btn-ink" style={{ border: 0 }} disabled={!flipped} onClick={next}>
          Hide it
        </button>
      </div>
    );
  }

  return (
    <div className="screen impostor talk">
      <GameTop round={round} rounds={rounds} />
      {phase === 'talk' && (
        <>
          <h1 className="display shadow-orange imp-title">
            One word each.
            <br />
            {starter} starts.
          </h1>
          <div className="imp-cat">Category: {secret.category}</div>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src={mascot.sideEye} alt="Raccoon, suspicious" className="imp-raccoon" />
          </div>
          <button className="btn btn-orange" onClick={() => setPhase('vote')}>
            Vote
          </button>
        </>
      )}
      {phase === 'vote' && (
        <>
          <h1 className="display shadow-orange imp-title">Who's lying?</h1>
          <WhoList players={players} picked={new Set(vote ? [vote] : [])} onToggle={(id) => setVote(vote === id ? null : id)} label={(on) => (on ? 'liar' : '')} />
          <div style={{ flexGrow: 1 }} />
          <button className="btn btn-orange" disabled={!vote} onClick={() => setPhase('reveal')}>
            Unmask
          </button>
        </>
      )}
      {phase === 'reveal' && (
        <>
          <h1 className="display shadow-orange imp-title">{caught ? 'Caught.' : 'Got away.'}</h1>
          <div className="imp-card flipped imp static">
            <span className="imp-small">The impostor was</span>
            <span className="imp-big">{imp.name}</span>
            <span className="imp-small">The word: {secret.word}</span>
          </div>
          <p className="imp-verdict">{caught ? `${imp.name} drinks 2.` : `${imp.name} +2. Everyone else drinks 1.`}</p>
          <div style={{ flexGrow: 1 }} />
          <button className="btn btn-ink" style={{ border: 0 }} onClick={finish}>
            Next
          </button>
        </>
      )}
      {done && caught && <Reaction img={mascot.hiccup} word="Glug glug." color="#FF8FC7" />}
      {done && !caught && <Reaction img={mascot.celebrating} word="Sneaky." color="#C9F27A" confetti />}
    </div>
  );
}
