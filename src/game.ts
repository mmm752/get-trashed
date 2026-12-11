import { resetDecks, type Spice } from './data';

export type Screen = 'start' | 'players' | 'selfie' | 'doodle' | 'pick' | 'pass' | 'play' | 'board' | 'over';
export type GameId = 'tod' | 'wyr' | 'nhie' | 'mlt' | 'five';
/** What was picked on the "Pick your poison" screen: one game, or a random one every round. */
export type Choice = GameId | 'mix';
export const GAMES: GameId[] = ['tod', 'wyr', 'nhie', 'mlt', 'five'];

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
  game: GameId;
  deltas: Delta[];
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
  | { type: 'result'; deltas: Delta[] }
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
  return { id: `p${Date.now().toString(36)}${idSeq++}`, name, face, score: 0, sips: 0 };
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
    setup: { step: 0, targets: [] },
  };
}

/** The game for the next round. "Mix it up" never deals the same game twice in a row. */
function gameFor(choice: Choice, previous: GameId | null): GameId {
  if (choice !== 'mix') return choice;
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
        players: state.players.map((p) => ({ ...p, score: 0, sips: 0 })),
        before: {},
        last: null,
        screen: 'pass',
      };

    case 'result': {
      const current = state.players[state.turn % state.players.length];
      const before = Object.fromEntries(state.players.map((p) => [p.id, p.score]));
      const players = state.players.map((p) => {
        const d = action.deltas.filter((x) => x.id === p.id);
        if (d.length === 0) return p;
        return { ...p, score: p.score + d.reduce((n, x) => n + x.points, 0), sips: p.sips + d.reduce((n, x) => n + x.sips, 0) };
      });
      return {
        ...state,
        players,
        before,
        last: { turnId: current.id, game: state.current, deltas: action.deltas.filter((d) => d.points || d.sips) },
        screen: 'board',
      };
    }

    case 'nextRound':
      if (state.round >= state.rounds) return { ...state, screen: 'over' };
      return {
        ...state,
        round: state.round + 1,
        turn: (state.turn + 1) % state.players.length,
        current: gameFor(state.choice ?? 'tod', state.current),
        screen: 'pass',
      };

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
