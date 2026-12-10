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

// Phone status-bar colour follows the screen's background.
const THEME: Record<Screen, string> = {
  start: '#F9B8D6',
  players: '#F9B8D6',
  selfie: '#F9B8D6',
  doodle: '#FFC93C',
  pick: '#F9B8D6',
  pass: '#FF5A1F',
  tod: '#F9B8D6',
  board: '#2B1030',
  over: '#FFC93C',
};

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const { screen, players, round, rounds, turn } = state;

  useEffect(() => save(state), [state.players, state.rounds, state.spice]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME[screen]);
  }, [screen]);

  // If players were removed mid-game, never point at a missing player.
  const current = players[turn % Math.max(1, players.length)];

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
      node = <Pass player={current} others={players.filter((p) => p.id !== current.id)} round={round} rounds={rounds} dispatch={dispatch} />;
      break;
    case 'tod':
      key = `tod-${round}`;
      node = <TruthOrDare player={current} round={round} rounds={rounds} spice={state.spice} dispatch={dispatch} />;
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
      <Stage k={key}>{node}</Stage>
    </div>
  );
}
