import { useCallback, useState } from 'react';
import { mascot } from '../assets';
import { ByLine, CardLabel, GameTop, OnThree, Sips, WhoList, toggled } from '../components/GameBits';
import type { Card } from '../data';
import type { Action, Delta, Player } from '../game';
import './SecretGuess.css';

type Phase = 'pick' | 'guess' | 'count' | 'reveal';

/**
 * Opinion rounds (Would You Rather, Never Have I Ever "guess" mode):
 * the player answers in secret, everyone else guesses on three, then tap who called it.
 * Right guess +1, wrong guess drinks the card's sips.
 */
export function SecretGuess({
  player,
  others,
  round,
  rounds,
  card,
  label,
  labelBg,
  prompt,
  options,
  revealTitle,
  dispatch,
}: {
  player: Player;
  others: Player[];
  round: number;
  rounds: number;
  card: Card;
  label: string;
  labelBg: string;
  prompt: string;
  options: [string, string];
  revealTitle: (choice: number) => string;
  dispatch: (a: Action) => void;
}) {
  const [phase, setPhase] = useState<Phase>('pick');
  const [choice, setChoice] = useState<number | null>(null);
  const [right, setRight] = useState<Set<string>>(new Set());
  const counted = useCallback(() => setPhase('reveal'), []);

  function finish() {
    const deltas: Delta[] = others.map((p) => (right.has(p.id) ? { id: p.id, points: 1, sips: 0 } : { id: p.id, points: 0, sips: card.sips }));
    dispatch({ type: 'result', deltas });
  }

  if (phase === 'reveal' && choice !== null) {
    return (
      <div className="screen guess reveal">
        <h1 className="display reveal-title">{revealTitle(choice)}</h1>
        <div className="reveal-wrap">
          <div className="reveal-card">
            <span className="reveal-key">{'AB'[choice]}</span>
            <span className="reveal-text">{options[choice]}</span>
          </div>
          <img src={mascot.pointing} alt="Raccoon pointing" className="reveal-raccoon" />
        </div>
        <h2 className="display" style={{ fontSize: 24, transform: 'none', marginTop: 6 }}>
          Who called it?
        </h2>
        <WhoList
          players={others}
          picked={right}
          onToggle={(id) => setRight((r) => toggled(r, id))}
          label={(on) => (on ? '+1' : `drink ${card.sips}`)}
        />
        <div style={{ flexGrow: 1 }} />
        <button className="btn btn-ink" style={{ border: 0 }} onClick={finish}>
          See the damage
        </button>
      </div>
    );
  }

  if (phase === 'count') {
    return (
      <div className="screen guess count">
        <h1 className="display shadow-ink count-title">Point at A or B.</h1>
        <OnThree word="Now!" onDone={counted} />
        <div className="guess-options mini">
          {options.map((o, i) => (
            <div key={i} className="opt">
              <span className="opt-key">{'AB'[i]}</span>
              <span>{o}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'guess') {
    return (
      <div className="screen guess cover">
        <GameTop round={round} rounds={rounds} />
        <h1 className="display shadow-ink cover-title">
          Locked.
          <br />
          Guess.
        </h1>
        <p className="cover-sub">Everyone but {player.name}: A or B?</p>
        <div className="guess-options">
          {options.map((o, i) => (
            <div key={i} className="opt" style={{ animationDelay: `${0.15 + i * 0.1}s` }}>
              <span className="opt-key">{'AB'[i]}</span>
              <span>{o}</span>
            </div>
          ))}
        </div>
        <div style={{ flexGrow: 1 }} />
        <button className="btn btn-ink" style={{ border: 0 }} onClick={() => setPhase('count')}>
          Guess on three
        </button>
      </div>
    );
  }

  return (
    <div className="screen guess">
      <GameTop round={round} rounds={rounds} />
      <div className="game-card">
        <ByLine card={card} />
        <div className="game-card-head">
          <CardLabel bg={labelBg} color="#2B1030">
            {label}
          </CardLabel>
          <Sips n={card.sips} fill="#FF5A1F" />
        </div>
        <p className="game-card-text">{prompt}</p>
        <div className="guess-options">
          {options.map((o, i) => (
            <button key={i} className={`opt pick${choice === i ? ' on' : ''}`} aria-pressed={choice === i} onClick={() => setChoice(i)}>
              <span className="opt-key">{'AB'[i]}</span>
              <span>{o}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="guess-hint">
        Then everyone guesses on three.
        <br />
        Wrong guess = drink.
      </p>
      <div style={{ flexGrow: 1 }} />
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
        {choice === null ? (
          <button className="btn btn-ghost" disabled style={{ flexGrow: 1 }}>
            Lock it in
          </button>
        ) : (
          <button className="btn btn-ink" style={{ border: 0, flexGrow: 1 }} onClick={() => setPhase('guess')}>
            Lock it in
          </button>
        )}
        <div className="raccoon-say">
          <span>ok, you asked for this</span>
          <img src={mascot.sideEye} alt="Raccoon giving side-eye" />
        </div>
      </div>
    </div>
  );
}
