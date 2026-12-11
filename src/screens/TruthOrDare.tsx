import { useEffect, useState, type CSSProperties } from 'react';
import { mascot } from '../assets';
import { ByLine, RuleSticker, useCountdown } from '../components/GameBits';
import { Lifelines, TaskLine, newTask, taskDeltas, type Task } from '../components/Lifelines';
import { Glass } from '../components/Icons';
import { Reaction } from '../components/Reaction';
import { draw, type Card, type Spice, type TodKind } from '../data';
import type { Action, Player } from '../game';
import { play } from '../sound';
import './TruthOrDare.css';

const SECONDS = 30;
const REACTION_MS = 950;

export function TruthOrDare({
  player,
  players,
  previous,
  round,
  rounds,
  spice,
  dispatch,
}: {
  player: Player;
  players: Player[];
  previous: Player;
  round: number;
  rounds: number;
  spice: Spice;
  dispatch: (a: Action) => void;
}) {
  const [kind, setKind] = useState<TodKind | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [outcome, setOutcome] = useState<'did' | 'drank' | 'nope' | null>(null);
  const [task, setTask] = useState<Task>(() => newTask(player));
  // A new person gets a fresh 30 seconds.
  const left = useCountdown(!!card && !outcome, SECONDS, task.actor.id);
  const timeUp = !!card && left <= 0;
  const second = Math.ceil(left);
  useEffect(() => {
    if (!card || outcome) return;
    if (second === 0) play('ding');
    else if (second <= 5) play('tick');
  }, [second]); // eslint-disable-line react-hooks/exhaustive-deps

  function choose(k: TodKind) {
    if (card) return;
    setKind(k);
    setCard(draw(k, spice));
  }

  function finish(o: 'did' | 'drank') {
    if (!card || outcome) return;
    setOutcome(o);
    const deltas = taskDeltas(task, o === 'did', card.sips);
    window.setTimeout(() => dispatch({ type: 'result', deltas }), REACTION_MS);
  }

  function nope() {
    if (outcome) return;
    setOutcome('nope');
    window.setTimeout(() => dispatch({ type: 'result', deltas: [], nope: true }), REACTION_MS);
  }

  const secs = Math.ceil(left);
  const timerStyle = {
    '--p': `${(left / SECONDS) * 360}deg`,
  } as CSSProperties;

  return (
    <div className="screen tod">
      <div className="tod-top">
        <span className="pill">
          {round}/{rounds}
        </span>
        <RuleSticker />
        <span
          className={`timer${card ? ' running' : ''}${card && secs <= 5 ? ' hurry' : ''}${timeUp ? ' up' : ''}`}
          style={timerStyle}
          aria-label={`${secs} seconds`}
          role="timer"
        >
          <span>{secs}</span>
        </span>
      </div>

      <TaskLine task={task} />

      <div className="segmented">
        <button className="tod-seg" aria-pressed={kind === 'truth'} disabled={!!card && kind !== 'truth'} onClick={() => choose('truth')}>
          Truth
        </button>
        <button className="tod-seg" aria-pressed={kind === 'dare'} disabled={!!card && kind !== 'dare'} onClick={() => choose('dare')}>
          Dare
        </button>
      </div>

      {card && kind ? (
        <div className={`tod-card ${kind}`}>
          <ByLine card={card} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="tod-kind">{kind}</span>
            <span aria-label={`${card.sips} sips`} style={{ display: 'flex', gap: 2 }}>
              {Array.from({ length: card.sips }, (_, i) => (
                <Glass key={i} />
              ))}
            </span>
          </div>
          <p className="tod-text">{card.text}</p>
        </div>
      ) : (
        <div className="tod-card empty">
          <span>Choose.</span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        {card ? (
          <Lifelines task={task} setTask={setTask} players={players} previous={previous} dispatch={dispatch} onNope={nope} disabled={!!outcome} />
        ) : (
          <span />
        )}
        <img
          src={timeUp ? mascot.sad : mascot.sideEye}
          alt="Raccoon, judging"
          className={timeUp ? 'tod-raccoon wobble' : 'tod-raccoon'}
        />
      </div>

      <div style={{ flexGrow: 1 }} />

      <div className="tod-actions">
        <button className="btn btn-lime" disabled={!card} onClick={() => finish('did')}>
          Did it +1
        </button>
        <button className="btn btn-ink" disabled={!card} onClick={() => finish('drank')}>
          Drink {card?.sips ?? ''}
        </button>
      </div>

      {outcome === 'did' && <Reaction img={mascot.celebrating} word="Fine." color="#C9F27A" confetti />}
      {outcome === 'drank' && <Reaction img={mascot.hiccup} word="Glug glug." color="#FF8FC7" />}
      {outcome === 'nope' && <Reaction img={mascot.sideEye} word="Nope." color="#FF8FC7" />}
    </div>
  );
}
