import { useMemo, useState } from 'react';
import { mascot } from '../assets';
import { Avatar } from '../components/Avatar';
import { CardLabel, GameTop, WhoList } from '../components/GameBits';
import { Handoff } from '../components/Handoff';
import { dealQuestion, type Spice } from '../data';
import type { Action, Delta, Player } from '../game';
import { play } from '../sound';
import './WhoWrote.css';

/**
 * Everyone answers the question in secret, then the answers come up one by one and the group guesses who wrote each.
 * Caught: the author drinks 1. Fooled everyone: the author +1.
 */
export function WhoWrote({ player, players, round, rounds, spice, dispatch }: { player: Player; players: Player[]; round: number; rounds: number; spice: Spice; dispatch: (a: Action) => void }) {
  const [q] = useState(() => dealQuestion(spice));
  // Everyone writes, starting with whoever's turn it is.
  const writers = useMemo(() => {
    const i = players.findIndex((p) => p.id === player.id);
    return [...players.slice(i), ...players.slice(0, i)];
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [step, setStep] = useState(-1); // -1: question, 0..n-1: writing, n: guessing
  const [handed, setHanded] = useState(false);
  const [text, setText] = useState('');
  const [answers, setAnswers] = useState<{ id: string; text: string }[]>([]);
  const order = useMemo(() => [...answers].sort(() => Math.random() - 0.5), [answers.length === writers.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const [shown, setShown] = useState(0);
  const [guess, setGuess] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [deltas, setDeltas] = useState<Delta[]>([]);

  const guessing = step === writers.length;
  if (step >= 0 && !guessing && !handed) return <Handoff player={writers[step]} note="Write in secret." onReady={() => setHanded(true)} />;
  if (guessing && !handed) return <Handoff player={player} note="Read them out. Guess together." onReady={() => setHanded(true)} />;

  const name = (id: string) => players.find((p) => p.id === id)?.name ?? '';
  const current = order[shown];
  const caught = revealed && current && guess === current.id;

  function submit() {
    setAnswers((a) => [...a, { id: writers[step].id, text: text.trim() }]);
    setText('');
    setHanded(false);
    setStep(step + 1);
  }

  function reveal() {
    if (!current || !guess) return;
    setRevealed(true);
    const hit = guess === current.id;
    play(hit ? 'glug' : 'fanfare');
    setDeltas((d) => [...d, hit ? { id: current.id, points: 0, sips: 1 } : { id: current.id, points: 1, sips: 0 }]);
  }

  function next() {
    if (shown + 1 < order.length) {
      setShown(shown + 1);
      setGuess(null);
      setRevealed(false);
    } else dispatch({ type: 'result', deltas });
  }

  return (
    <div className="screen who-wrote" key={guessing ? `g${shown}` : step}>
      <GameTop round={round} rounds={rounds} />

      <div className={`game-card who-q${step >= 0 ? ' small' : ''}`}>
        <div className="game-card-head">
          <CardLabel bg="#9ED8FF" color="#2B1030">
            {q.category || 'Who wrote it?'}
          </CardLabel>
          {guessing && (
            <span className="who-count">
              {shown + 1}/{order.length}
            </span>
          )}
        </div>
        <p className="game-card-text">{q.text}</p>
      </div>

      {step < 0 && (
        <>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src={mascot.sideEye} alt="Raccoon, suspicious" className="who-raccoon" />
          </div>
          <button className="btn btn-ink" style={{ border: 0 }} onClick={() => setStep(0)}>
            Everyone answers
          </button>
        </>
      )}

      {step >= 0 && !guessing && (
        <>
          <label className="who-input">
            <span className="sr-only">Your answer</span>
            <textarea value={text} maxLength={120} placeholder="Nobody will know. Probably." onChange={(e) => setText(e.target.value)} autoFocus />
          </label>
          <div style={{ flexGrow: 1 }} />
          <button className="btn btn-ink" style={{ border: 0 }} disabled={text.trim().length < 1} onClick={submit}>
            Hide it
          </button>
        </>
      )}

      {guessing && current && (
        <>
          <div className="answer-card">
            <p>“{current.text}”</p>
            {revealed && (
              <span className={`answer-by${caught ? ' caught' : ''}`}>
                <Avatar player={players.find((p) => p.id === current.id)!} size={28} />
                {name(current.id)} {caught ? 'drinks 1' : '+1'}
              </span>
            )}
          </div>
          {!revealed ? (
            <WhoList players={players} picked={new Set(guess ? [guess] : [])} onToggle={(id) => setGuess(guess === id ? null : id)} label={(on) => (on ? 'them' : '')} />
          ) : (
            <p className="who-verdict">{caught ? 'Caught.' : 'Fooled you all.'}</p>
          )}
          <div style={{ flexGrow: 1 }} />
          {!revealed ? (
            <button className="btn btn-orange" disabled={!guess} onClick={reveal}>
              Reveal
            </button>
          ) : (
            <button className="btn btn-ink" style={{ border: 0 }} onClick={next}>
              {shown + 1 < order.length ? 'Next answer' : 'Done'}
            </button>
          )}
        </>
      )}
    </div>
  );
}
