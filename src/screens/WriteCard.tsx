import { useState, type CSSProperties } from 'react';
import { mascot } from '../assets';
import { Avatar } from '../components/Avatar';
import { Chili } from '../components/Icons';
import { Reaction } from '../components/Reaction';
import { addCard, splitRather, tidyCard, type Deck, type Spice } from '../data';
import { decksFor, type Action, type Choice, type Player } from '../game';
import './WriteCard.css';

const GAMES: { deck: Deck; label: string; ph: string }[] = [
  { deck: 'truth', label: 'Truth', ph: 'What’s the worst thing you’ve ever…' },
  { deck: 'dare', label: 'Dare', ph: 'Call someone and…' },
  { deck: 'nhie', label: 'Never Have I Ever', ph: 'Never have I ever…' },
  { deck: 'wyr', label: 'Would You Rather', ph: 'Would you rather… or…' },
  { deck: 'most_likely', label: 'Most Likely To', ph: 'Who’s most likely to…' },
  { deck: 'five_seconds', label: '5 Seconds', ph: 'Name 3…' },
];
const LEVELS: Spice[] = ['mild', 'spicy', 'unhinged'];
const SIPS: Record<Spice, number> = { mild: 1, spicy: 2, unhinged: 3 };
const LEVEL_BG: Record<Spice, string> = { mild: '#FFF6EE', spicy: '#FFC93C', unhinged: '#FF5A1F' };
const REACTION_MS = 950;

export function WriteCard({ writer, spice, choice, dispatch }: { writer: Player; spice: Spice; choice: Choice | null; dispatch: (a: Action) => void }) {
  // Only games that are being played, so the card is sure to come up.
  const allowed = decksFor(choice);
  const games = GAMES.filter((g) => allowed.includes(g.deck));
  // Only levels this game deals, or the card would never come up.
  const levels = LEVELS.slice(0, LEVELS.indexOf(spice) + 1);
  const [deck, setDeck] = useState<Deck>(() => (allowed.includes('nhie') ? 'nhie' : games[0].deck));
  const [text, setText] = useState('');
  const [level, setLevel] = useState<Spice>(spice === 'mild' ? 'mild' : 'spicy');
  const [sips, setSips] = useState(SIPS[level]);
  const [done, setDone] = useState(false);

  const game = games.find((g) => g.deck === deck) ?? games[0];
  const card = tidyCard(deck, text);
  const needsOr = deck === 'wyr' && card.length > 0 && !splitRather(card);
  const ok = card.replace(/^(never have i ever|would you rather|who's most likely to|name 3)\s*/i, '').length >= 3 && !needsOr;

  function nextLevel() {
    const l = levels[(levels.indexOf(level) + 1) % levels.length];
    setLevel(l);
    setSips(SIPS[l]);
  }

  function save() {
    if (!ok || done) return;
    addCard(deck, { text: card, level, sips, author: writer.name });
    setDone(true);
    window.setTimeout(() => dispatch({ type: 'wrote' }), REACTION_MS);
  }

  return (
    <div className="screen write">
      <div className="write-head">
        <div>
          <span className="write-who">
            <Avatar player={writer} size={30} />
            {writer.name} writes
          </span>
          <h1 className="display shadow-orange write-title">
            Your turn.
            <br />
            Make it hurt.
          </h1>
        </div>
        <img src={mascot.hiccup} alt="Raccoon with hiccups" className="write-raccoon" />
      </div>

      <div className="write-games" role="group" aria-label="Game">
        {games.map((g) => (
          <button key={g.deck} className="write-chip" aria-pressed={deck === g.deck} onClick={() => setDeck(g.deck)}>
            {g.label}
          </button>
        ))}
      </div>

      <label className="write-card">
        <span className="sr-only">Your card</span>
        <textarea value={text} maxLength={160} placeholder={game.ph} onChange={(e) => setText(e.target.value)} />
        {needsOr && <span className="write-hint">Needs an “or”.</span>}
      </label>

      <div className="write-row">
        <div className="write-sips" role="group" aria-label="Sips">
          {[1, 2, 3].map((k) => (
            <button key={k} aria-label={`${k} ${k === 1 ? 'sip' : 'sips'}`} aria-pressed={sips === k} onClick={() => setSips(k)}>
              <svg width="34" height="38" viewBox="0 0 24 26" aria-hidden="true">
                <path d="M4 3h16l-2.5 20h-11z" fill={k <= sips ? '#FF5A1F' : '#FFF6EE'} stroke="#2B1030" strokeWidth="2.2" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
        <button
          className="write-chip write-spice"
          style={{ background: LEVEL_BG[level] } as CSSProperties}
          onClick={nextLevel}
          disabled={levels.length === 1}
          aria-label={`Spice: ${level}`}
        >
          <Chili />
          {level.charAt(0).toUpperCase() + level.slice(1)}
        </button>
      </div>

      <div style={{ flexGrow: 1 }} />

      <div className="write-actions">
        <button className="btn btn-cream write-skip" onClick={() => dispatch({ type: 'wrote' })}>
          Skip
        </button>
        <button className="btn btn-ink" disabled={!ok} onClick={save}>
          Into the deck
        </button>
      </div>

      {done && <Reaction img={mascot.celebrating} word="Evil. Nice." color="#C9F27A" confetti />}
    </div>
  );
}
