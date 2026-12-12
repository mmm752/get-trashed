import { drawRule, drawSpecial, pendingDecks, resetDecks, type Deck, type Rule, type Special, type Spice } from './data';

export type Screen = 'start' | 'players' | 'selfie' | 'doodle' | 'pick' | 'pass' | 'play' | 'rule' | 'write' | 'board' | 'over';
export type GameId = 'tod' | 'wyr' | 'nhie' | 'mlt' | 'five' | 'trolley' | 'shit' | 'cah' | 'charades' | 'who' | 'impostor';
/** What was picked on the "Pick your poison" screen: one game, or a random one every round. */
export type Choice = GameId | 'mix';
export const GAMES: GameId[] = ['tod', 'wyr', 'nhie', 'mlt', 'five', 'trolley', 'shit', 'cah', 'charades', 'who', 'impostor'];

export type LifelineKind = 'pass' | 'friend' | 'nope' | 'reverse';
export const LIFELINES: LifelineKind[] = ['pass', 'friend', 'nope', 'reverse'];
export const LIFELINE_NAMES: Record<LifelineKind, string> = {
  pass: 'Pass it on',
  friend: 'Phone a friend',
  nope: 'Nope',
  reverse: 'Reverse',
};
/** Every this many points wins a lifeline. Nobody holds more than MAX_LIFELINES. */
export const POINTS_PER_LIFELINE = 3;
export const MAX_LIFELINES = 3;
/** Someone writes a card in round 5, then every WRITE_EVERY rounds. */
const WRITE_FIRST = 5;
const WRITE_EVERY = 8;
const randomLifeline = (): LifelineKind => LIFELINES[Math.floor(Math.random() * LIFELINES.length)];

export interface Player {
  id: string;
  name: string;
  face: number;
  score: number;
  sips: number;
  /** The selfie (or the raccoon if they skipped). Stays on this device, in memory only. */
  photo?: string;
  /** The selfie after a friend drew on it: this is the avatar for the whole game. */
  avatar?: string;
  lifelines: LifelineKind[];
}

/** What a round did to one player. */
export interface Delta {
  id: string;
  points: number;
  sips: number;
}

export interface RoundResult {
  /** Whose turn it was. */
  turnId: string;
  game: GameId | 'special';
  deltas: Delta[];
  /** Players who won a lifeline this round. */
  won: string[];
  /** Somebody said "Nope". */
  nope?: boolean;
}

export interface State {
  screen: Screen;
  players: Player[];
  rounds: number;
  round: number;
  turn: number;
  spice: Spice;
  choice: Choice | null;
  /** The game played this round (with "Mix it up" it changes every round). */
  current: GameId;
  /** Scores before the last round, to animate the leaderboard from. */
  before: Record<string, number>;
  last: RoundResult | null;
  /** The house rule in force, shown as a sticker. */
  rule: Rule | null;
  /** The round that opens with a new rule. */
  nextRuleAt: number;
  /** The round that opens with someone writing a card. */
  writeAt: number;
  /** This round is a special card instead of a game. */
  special: Special | null;
  /** Selfie and doodle steps: whose turn it is, and whose face each player draws on. */
  setup: { step: number; targets: number[] };
}

export type Action =
  | { type: 'go'; screen: Screen }
  | { type: 'addPlayer'; name: string }
  | { type: 'removePlayer'; id: string }
  | { type: 'setRounds'; rounds: number }
  | { type: 'setSpice'; spice: Spice }
  | { type: 'startGame'; choice: Choice }
  | { type: 'result'; deltas: Delta[]; nope?: boolean }
  | { type: 'useLifeline'; id: string; kind: LifelineKind }
  | { type: 'wrote' }
  | { type: 'ruleRead' }
  | { type: 'nextRound' }
  | { type: 'endGame' }
  | { type: 'startSetup' }
  | { type: 'selfie'; photo: string }
  | { type: 'selfieBack' }
  | { type: 'doodle'; avatar: string };

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
export const FACE_COUNT = 10;

const STORE_KEY = 'get-trashed:v1';

interface Saved {
  names?: string[];
  rounds?: number;
  spice?: Spice;
}

function load(): Saved {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}') as Saved;
  } catch {
    return {};
  }
}

export function save(state: State) {
  try {
    const data: Saved = { names: state.players.map((p) => p.name), rounds: state.rounds, spice: state.spice };
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch {
    /* private mode: fine, nothing saved */
  }
}

let idSeq = 0;
function newPlayer(name: string, taken: number[]): Player {
  let face = 0;
  while (taken.includes(face) && face < FACE_COUNT - 1) face++;
  return { id: `p${Date.now().toString(36)}${idSeq++}`, name, face, score: 0, sips: 0, lifelines: [] };
}

export function initialState(): State {
  const saved = load();
  const players: Player[] = [];
  for (const name of saved.names ?? []) {
    if (players.length >= MAX_PLAYERS) break;
    players.push(newPlayer(name, players.map((p) => p.face)));
  }
  return {
    screen: 'start',
    players,
    rounds: saved.rounds ?? 20,
    round: 1,
    turn: 0,
    spice: saved.spice ?? 'spicy',
    choice: null,
    current: 'tod',
    before: {},
    last: null,
    rule: null,
    nextRuleAt: 3,
    writeAt: WRITE_FIRST,
    special: null,
    setup: { step: 0, targets: [] },
  };
}

/** The game for the next round. "Mix it up" never deals the same game twice in a row. */
const DECK_GAME: Record<Deck, GameId> = { truth: 'tod', dare: 'tod', wyr: 'wyr', nhie: 'nhie', most_likely: 'mlt', five_seconds: 'five' };

/** Which games a written card can be for: the one being played, or any with "Mix it up". */
export function decksFor(choice: Choice | null): Deck[] {
  const all = Object.keys(DECK_GAME) as Deck[];
  return !choice || choice === 'mix' ? all : all.filter((d) => DECK_GAME[d] === choice);
}

function gameFor(choice: Choice, previous: GameId | null): GameId {
  if (choice !== 'mix') return choice;
  // A card a player wrote is waiting: play its game, so it comes up in this game for sure.
  const waiting = pendingDecks();
  if (waiting.length) return DECK_GAME[waiting[0]];
  const options = GAMES.filter((g) => g !== previous);
  return options[Math.floor(Math.random() * options.length)];
}

/** Everyone gets someone else's face: shuffle until nobody has their own. */
function friendsFor(n: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let tries = 0; tries < 100; tries++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (order.every((t, i) => t !== i)) return order;
  }
  return order.map((_, i) => (i + 1) % n);
}

export function ranking(players: Player[], scoreOf: (p: Player) => number = (p) => p.score): Player[] {
  // Most points first; on a tie, whoever drank less is ahead.
  return [...players].sort((a, b) => scoreOf(b) - scoreOf(a) || a.sips - b.sips || a.name.localeCompare(b.name));
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'go':
      return { ...state, screen: action.screen };

    case 'addPlayer': {
      const name = action.name.trim().slice(0, 14);
      if (!name || state.players.length >= MAX_PLAYERS) return state;
      if (state.players.some((p) => p.name.toLowerCase() === name.toLowerCase())) return state;
      return { ...state, players: [...state.players, newPlayer(name, state.players.map((p) => p.face))] };
    }

    case 'removePlayer':
      return { ...state, players: state.players.filter((p) => p.id !== action.id) };

    case 'setRounds':
      return { ...state, rounds: action.rounds };

    case 'setSpice':
      return { ...state, spice: action.spice };

    case 'startGame':
      resetDecks();
      return {
        ...state,
        choice: action.choice,
        current: gameFor(action.choice, null),
        round: 1,
        turn: Math.floor(Math.random() * state.players.length),
        players: state.players.map((p) => ({ ...p, score: 0, sips: 0, lifelines: [randomLifeline()] })),
        before: {},
        last: null,
        rule: null,
        nextRuleAt: 3 + Math.floor(Math.random() * 2),
        writeAt: WRITE_FIRST,
        special: null,
        screen: 'pass',
      };

    case 'result': {
      const current = state.players[state.turn % state.players.length];
      const before = Object.fromEntries(state.players.map((p) => [p.id, p.score]));
      const won: string[] = [];
      const players = state.players.map((p) => {
        const d = action.deltas.filter((x) => x.id === p.id);
        if (d.length === 0) return p;
        const score = p.score + d.reduce((n, x) => n + x.points, 0);
        let lifelines = p.lifelines;
        // Crossed a multiple of POINTS_PER_LIFELINE: a new lifeline.
        if (Math.floor(score / POINTS_PER_LIFELINE) > Math.floor(p.score / POINTS_PER_LIFELINE) && lifelines.length < MAX_LIFELINES) {
          lifelines = [...lifelines, randomLifeline()];
          won.push(p.id);
        }
        return { ...p, score, sips: p.sips + d.reduce((n, x) => n + x.sips, 0), lifelines };
      });
      return {
        ...state,
        players,
        before,
        last: {
          turnId: current.id,
          game: state.special ? 'special' : state.current,
          deltas: action.deltas.filter((d) => d.points || d.sips),
          won,
          nope: action.nope,
        },
        screen: 'board',
      };
    }

    case 'useLifeline': {
      const players = state.players.map((p) => {
        if (p.id !== action.id) return p;
        const i = p.lifelines.indexOf(action.kind);
        return i < 0 ? p : { ...p, lifelines: p.lifelines.filter((_, j) => j !== i) };
      });
      return { ...state, players };
    }

    case 'nextRound':
    {
      if (state.round >= state.rounds) return { ...state, screen: 'over' };
      const round = state.round + 1;
      // Now and then a special card instead of a game, never twice in a row.
      const special = round > 2 && !state.special && Math.random() < 0.12 ? drawSpecial() : null;
      const next: State = {
        ...state,
        round,
        turn: (state.turn + 1) % state.players.length,
        current: special ? state.current : gameFor(state.choice ?? 'tod', state.current),
        special,
        screen: 'pass',
      };
      // BREAKING NEWS every few rounds (the rule screen then leads on to writing, if it's that round too).
      if (round >= state.nextRuleAt && round < state.rounds) {
        const rule = drawRule(state.spice, state.rule);
        if (rule) return { ...next, rule, nextRuleAt: round + 3 + Math.floor(Math.random() * 3), screen: 'rule' };
      }
      if (round === state.writeAt && round < state.rounds && decksFor(state.choice).length) return { ...next, screen: 'write' };
      return next;
    }

    case 'wrote':
      return {
        ...state,
        writeAt: state.writeAt + WRITE_EVERY,
        // With "Mix it up", this round becomes the new card's game (a special card stays special).
        current: state.choice === 'mix' && !state.special ? gameFor('mix', null) : state.current,
        screen: 'pass',
      };

    case 'ruleRead': {
      const write = state.round === state.writeAt && state.round < state.rounds && decksFor(state.choice).length > 0;
      return { ...state, screen: write ? 'write' : 'pass' };
    }

    case 'endGame':
      return { ...state, screen: 'over' };

    case 'startSetup':
      return { ...state, screen: 'selfie', setup: { step: 0, targets: [] } };

    case 'selfie': {
      const { step } = state.setup;
      const players = state.players.map((p, i) => (i === step ? { ...p, photo: action.photo, avatar: undefined } : p));
      if (step + 1 < players.length) return { ...state, players, setup: { step: step + 1, targets: [] } };
      return { ...state, players, screen: 'doodle', setup: { step: 0, targets: friendsFor(players.length) } };
    }

    case 'selfieBack':
      if (state.setup.step === 0) return { ...state, screen: 'players' };
      return { ...state, setup: { step: state.setup.step - 1, targets: [] } };

    case 'doodle': {
      const { step, targets } = state.setup;
      const target = targets[step];
      const players = state.players.map((p, i) => (i === target ? { ...p, avatar: action.avatar } : p));
      if (step + 1 < players.length) return { ...state, players, setup: { step: step + 1, targets } };
      return { ...state, players, screen: 'pick', setup: { step: 0, targets: [] } };
    }
  }
}
