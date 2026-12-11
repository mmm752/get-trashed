import { useState } from 'react';
import { mascot } from '../assets';
import { ByLine, CardLabel, GameTop, Sips, WhoList, toggled } from '../components/GameBits';
import { draw, type Spice } from '../data';
import type { Action, Player } from '../game';
import { SecretGuess } from './SecretGuess';

type Props = { player: Player; players: Player[]; others: Player[]; round: number; rounds: number; spice: Spice; dispatch: (a: Action) => void };

/** Two modes, picked at random each round: classic (the guilty drink) or guess (the others guess the player's answer). */
export function NeverHaveIEver(props: Props) {
  const [card] = useState(() => draw('nhie', props.spice));
  const [mode] = useState<'classic' | 'guess'>(() => (Math.random() < 0.5 ? 'classic' : 'guess'));
  const { player } = props;

  if (mode === 'guess') {
    return (
      <SecretGuess
        player={player}
        others={props.others}
        round={props.round}
        rounds={props.rounds}
        dispatch={props.dispatch}
        card={card}
        label="Never have I ever · guess"
        labelBg="#9ED8FF"
        prompt={`${player.name}, in secret: ${card.text.replace(/^never have i ever\s*/i, 'have you ever ').replace(/\.$/, '?')}`}
        options={['I have', 'Never']}
        revealTitle={(c) => (c === 0 ? `${player.name}… has.` : `${player.name}… never.`)}
      />
    );
  }
  return <Classic {...props} card={card} />;
}

function Classic({ players, round, rounds, card, dispatch }: Props & { card: ReturnType<typeof draw> }) {
  const [guilty, setGuilty] = useState<Set<string>>(new Set());
  return (
    <div className="screen" style={{ background: 'var(--sky)' }}>
      <GameTop round={round} rounds={rounds} />
      <div className="game-card">
        <ByLine card={card} />
        <div className="game-card-head">
          <CardLabel>Never have I ever</CardLabel>
          <Sips n={card.sips} fill="#FF5A1F" />
        </div>
        <p className="game-card-text">{card.text}</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <h2 className="display" style={{ fontSize: 26, transform: 'none' }}>
          Guilty?
        </h2>
        <img src={mascot.sideEye} alt="Raccoon, judging" style={{ width: 62, height: 62, objectFit: 'contain' }} />
      </div>
      <WhoList players={players} picked={guilty} onToggle={(id) => setGuilty((g) => toggled(g, id))} label={(on) => (on ? `drinks ${card.sips}` : 'innocent')} />
      <div style={{ flexGrow: 1 }} />
      <button
        className="btn btn-ink"
        style={{ border: 0 }}
        onClick={() => dispatch({ type: 'result', deltas: [...guilty].map((id) => ({ id, points: 0, sips: card.sips })) })}
      >
        {guilty.size === 0 ? 'Saints. Sure.' : 'Drink up'}
      </button>
    </div>
  );
}
