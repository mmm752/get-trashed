import { useEffect, useReducer, type ReactNode } from 'react';
import { Stage } from './components/Stage';
import { initialState, reducer, save, type Screen } from './game';
import { GameOver } from './screens/GameOver';
import { Leaderboard } from './screens/Leaderboard';
import { Pass } from './screens/Pass';
import { PickGame } from './screens/PickGame';
import { Players } from './screens/Players';
import { Selfie } from './screens/Selfie';
import { Doodle } from './screens/Doodle';
import { Start } from './screens/Start';
import { TruthOrDare } from './screens/TruthOrDare';
import { WouldYouRather } from './screens/WouldYouRather';
import { NeverHaveIEver } from './screens/NeverHaveIEver';
import { MostLikely } from './screens/MostLikely';
import { FiveSeconds } from './screens/FiveSeconds';
import { NewRule } from './screens/NewRule';
import { Special } from './screens/Special';
import { WriteCard } from './screens/WriteCard';
import { Trolley } from './screens/Trolley';
import { ShitHappens } from './screens/ShitHappens';
import { Cah } from './screens/Cah';
import { Charades } from './screens/Charades';
import { WhoWrote } from './screens/WhoWrote';
import { Impostor } from './screens/Impostor';
import { RuleContext } from './components/GameBits';
import type { GameId } from './game';

// Phone status-bar colour follows the screen's background.
const THEME: Record<Screen, string> = {
  start: '#F9B8D6',
  players: '#F9B8D6',
  selfie: '#F9B8D6',
  doodle: '#FFC93C',
  pick: '#F9B8D6',
  pass: '#FF5A1F',
  play: '#F9B8D6',
  rule: '#2B1030',
  write: '#F9B8D6',
  board: '#2B1030',
  over: '#FFC93C',
};

const PLAY_THEME: Record<GameId, string> = {
  tod: '#F9B8D6',
  wyr: '#F9B8D6',
  nhie: '#9ED8FF',
  mlt: '#C9F27A',
  five: '#D9B8FF',
  trolley: '#F9B8D6',
  shit: '#FFC93C',
  cah: '#F9B8D6',
  charades: '#9ED8FF',
  who: '#D9B8FF',
  impostor: '#FF8FC7',
};

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const { screen, players, round, rounds, turn } = state;

  useEffect(() => save(state), [state.players, state.rounds, state.spice]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', screen === 'play' ? (state.special ? '#FFC93C' : PLAY_THEME[state.current]) : THEME[screen]);
  }, [screen, state.current, state.special]);

  // If players were removed mid-game, never point at a missing player.
  const current = players[turn % Math.max(1, players.length)];
  // Whoever handed the phone over: where Reverse sends a task.
  const previous = players[(turn - 1 + players.length) % Math.max(1, players.length)];

  let key: string = screen;
  let node: ReactNode = null;
  switch (screen) {
    case 'start':
      node = <Start rounds={rounds} dispatch={dispatch} />;
      break;
    case 'players':
      node = <Players players={players} dispatch={dispatch} />;
      break;
    case 'selfie':
      node = <Selfie players={players} step={state.setup.step} dispatch={dispatch} />;
      break;
    case 'doodle':
      node = <Doodle players={players} step={state.setup.step} targets={state.setup.targets} dispatch={dispatch} />;
      break;
    case 'pick':
      node = <PickGame spice={state.spice} dispatch={dispatch} />;
      break;
    case 'pass':
      key = `pass-${round}`;
      node = <Pass player={current} special={!!state.special} others={players.filter((p) => p.id !== current.id)} round={round} rounds={rounds} dispatch={dispatch} />;
      break;
    case 'play': {
      key = `play-${round}`;
      const others = players.filter((p) => p.id !== current.id);
      const common = { round, rounds, spice: state.spice, dispatch };
      const game: GameId = state.current;
      const task = { players, previous };
      if (state.special) {
        node = <Special card={state.special} player={current} players={players} round={round} rounds={rounds} dispatch={dispatch} />;
        break;
      }
      if (game === 'tod') node = <TruthOrDare player={current} {...task} {...common} />;
      if (game === 'wyr') node = <WouldYouRather player={current} others={others} {...common} />;
      if (game === 'nhie') node = <NeverHaveIEver player={current} players={players} others={others} {...common} />;
      if (game === 'mlt') node = <MostLikely players={players} {...common} />;
      if (game === 'five') node = <FiveSeconds player={current} {...task} {...common} />;
      if (game === 'trolley') node = <Trolley player={current} others={others} dispatch={dispatch} />;
      if (game === 'shit') node = <ShitHappens player={current} {...common} />;
      if (game === 'cah') node = <Cah player={current} others={others} players={players} {...common} />;
      if (game === 'charades') node = <Charades player={current} others={others} {...common} />;
      if (game === 'who') node = <WhoWrote player={current} players={players} {...common} />;
      if (game === 'impostor') node = <Impostor player={current} players={players} {...common} />;
      break;
    }
    case 'rule':
      key = `rule-${round}`;
      node = state.rule && <NewRule rule={state.rule} dispatch={dispatch} />;
      break;
    case 'write':
      key = `write-${round}`;
      node = <WriteCard writer={previous} spice={state.spice} choice={state.choice} dispatch={dispatch} />;
      break;
    case 'board':
      key = `board-${round}`;
      node = <Leaderboard players={players} before={state.before} last={state.last} round={round} rounds={rounds} dispatch={dispatch} />;
      break;
    case 'over':
      node = <GameOver players={players} dispatch={dispatch} />;
      break;
  }

  return (
    <div className="app">
      <RuleContext.Provider value={state.rule}>
        <Stage k={key}>{node}</Stage>
      </RuleContext.Provider>
    </div>
  );
}
