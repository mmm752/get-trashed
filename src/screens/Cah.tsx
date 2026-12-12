import { Fragment, useMemo, useState } from 'react';
import { mascot } from '../assets';
import { GameTop } from '../components/GameBits';
import { Handoff } from '../components/Handoff';
import { Reaction } from '../components/Reaction';
import { dealAnswers, dealPrompt, type Prompt } from '../data';
import type { Action, Player } from '../game';
import './Cah.css';

const REACTION_MS = 1100;
const BLANK = /_{2,}/;

/** The prompt with the answers dropped into its blanks (or after it, if it is a question). */
function Filled({ prompt, picks }: { prompt: Prompt; picks: string[] }) {
  const parts = prompt.text.split(BLANK);
  if (parts.length === 1)
    return (
      <>
        {prompt.text} <b>{picks.join(' / ')}</b>
      </>
    );
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 && <b>{picks[i] ?? '____'}</b>}
        </Fragment>
      ))}
    </>
  );
}

/**
 * The reader shows a prompt, everyone else secretly picks their funniest answer (phone goes round),
 * then the reader picks the winner: +1.
 */
export function Cah({ player, others, players, round, rounds, dispatch }: { player: Player; others: Player[]; players: Player[]; round: number; rounds: number; dispatch: (a: Action) => void }) {
  const [prompt] = useState(dealPrompt);
  const need = Math.max(1, prompt.blanks);
  const [hands] = useState(() => others.map(() => dealAnswers(need === 1 ? 5 : 6, players.map((p) => p.name))));
  const [step, setStep] = useState(-1); // -1: prompt, 0..n-1: each player picks, n: reader judges
  const [handed, setHanded] = useState(false);
  const [picks, setPicks] = useState<string[]>([]);
  const [subs, setSubs] = useState<{ id: string; picks: string[] }[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const shuffled = useMemo(() => [...subs].sort(() => Math.random() - 0.5), [subs.length === others.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const judging = step === others.length;
  const who = judging ? player : others[step];

  if (step >= 0 && !handed) return <Handoff player={who} note={judging ? 'Time to judge.' : 'Pick in secret.'} onReady={() => setHanded(true)} />;

  function toggle(a: string) {
    setPicks((p) => (p.includes(a) ? p.filter((x) => x !== a) : p.length < need ? [...p, a] : [...p.slice(1), a]));
  }

  function lock() {
    setSubs((s) => [...s, { id: others[step].id, picks }]);
    setPicks([]);
    setHanded(false);
    setStep(step + 1);
  }

  function crown() {
    if (!winner || done) return;
    setDone(true);
    window.setTimeout(() => dispatch({ type: 'result', deltas: [{ id: winner, points: 1, sips: 0 }] }), REACTION_MS);
  }

  const name = (id: string) => players.find((p) => p.id === id)?.name ?? '';

  return (
    <div className="screen cah" key={step}>
      <GameTop round={round} rounds={rounds} />

      <div className={`black-card${step >= 0 ? ' small' : ''}`}>
        <span className="cah-label">{step < 0 ? `${player.name} reads` : judging ? 'Pick the winner' : `${who.name} picks`}</span>
        <p>{prompt.text.replace(/_{2,}/g, '____')}</p>
        {need > 1 && <span className="cah-pick">Pick {need}</span>}
      </div>

      {step < 0 && (
        <>
          <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src={mascot.deadpan} alt="Raccoon, unimpressed" className="cah-raccoon" />
          </div>
          <button className="btn btn-ink" style={{ border: 0 }} onClick={() => setStep(0)}>
            Deal the answers
          </button>
        </>
      )}

      {step >= 0 && !judging && (
        <>
          <div className="white-cards">
            {hands[step].map((a, i) => {
              const n = picks.indexOf(a);
              return (
                <button key={a + i} className={`white-card${n >= 0 ? ' on' : ''}`} style={{ animationDelay: `${0.1 + i * 0.05}s` }} onClick={() => toggle(a)}>
                  {a}
                  {n >= 0 && need > 1 && <span className="white-n">{n + 1}</span>}
                </button>
              );
            })}
          </div>
          <button className="btn btn-ink" style={{ border: 0 }} disabled={picks.length < need} onClick={lock}>
            Lock it in
          </button>
        </>
      )}

      {judging && (
        <>
          <div className="white-cards">
            {shuffled.map((s, i) => (
              <button key={s.id} className={`white-card filled${winner === s.id ? ' on' : ''}`} style={{ animationDelay: `${0.1 + i * 0.06}s` }} onClick={() => !done && setWinner(s.id)}>
                <Filled prompt={prompt} picks={s.picks} />
                {done && <span className="cah-author">{name(s.id)}</span>}
              </button>
            ))}
          </div>
          <button className="btn btn-orange" disabled={!winner} onClick={crown}>
            {winner && done ? `${name(winner)} +1` : 'Crown it'}
          </button>
        </>
      )}

      {done && <Reaction img={mascot.celebrating} word={`${winner ? name(winner) : ''}.`} color="#C9F27A" confetti />}
    </div>
  );
}
