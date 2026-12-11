import { useState } from 'react';
import { draw, splitRather, type Spice } from '../data';
import type { Action, Player } from '../game';
import { SecretGuess } from './SecretGuess';

export function WouldYouRather(props: { player: Player; others: Player[]; round: number; rounds: number; spice: Spice; dispatch: (a: Action) => void }) {
  // Only cards that split cleanly into two options.
  const [deal] = useState(() => {
    for (let i = 0; i < 20; i++) {
      const card = draw('wyr', props.spice);
      const options = splitRather(card.text);
      if (options) return { card, options };
    }
    const card = draw('wyr', props.spice);
    return { card, options: ['Yes', 'No'] as [string, string] };
  });
  return (
    <SecretGuess
      {...props}
      card={deal.card}
      options={deal.options}
      label="Would you rather"
      labelBg="#FFC93C"
      prompt={`${props.player.name}, pick in secret. Would you rather…`}
      revealTitle={() => `${props.player.name} picked…`}
    />
  );
}
