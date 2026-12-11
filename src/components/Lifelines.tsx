import { useState } from 'react';
import { LIFELINE_NAMES, LIFELINES, type Action, type Delta, type LifelineKind, type Player } from '../game';
import { Avatar } from './Avatar';
import './Lifelines.css';

/** Who is doing the task right now, after any lifelines. */
export interface Task {
  actor: Player;
  /** Phone a friend: does it together with the actor. */
  partner: Player | null;
  /** Whoever handed the task over, for Reverse. */
  givenBy: Player | null;
}

export const newTask = (player: Player): Task => ({ actor: player, partner: null, givenBy: null });

/** Points or sips for whoever ended up with the task (and their friend). */
export function taskDeltas(task: Task, did: boolean, sips: number): Delta[] {
  return [task.actor, task.partner]
    .filter((p): p is Player => !!p)
    .map((p) => ({ id: p.id, points: did ? 1 : 0, sips: did ? 0 : sips }));
}

export function LifelineIcon({ kind, size = 20 }: { kind: LifelineKind; size?: number }) {
  const s = { width: size, height: size, flexShrink: 0 } as const;
  const stroke = { fill: 'none', stroke: '#2B1030', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  if (kind === 'pass')
    return (
      <svg viewBox="0 0 24 24" style={s} aria-hidden="true">
        <path d="M3 12 H19 M13 6 L19 12 L13 18" {...stroke} />
      </svg>
    );
  if (kind === 'reverse')
    return (
      <svg viewBox="0 0 24 24" style={s} aria-hidden="true">
        <path d="M9 4 L4 9 L9 14 M4 9 H15 a5 5 0 0 1 0 10 H10" {...stroke} />
      </svg>
    );
  if (kind === 'friend')
    return (
      <svg viewBox="0 0 24 24" style={s} aria-hidden="true">
        <rect x="6" y="2.5" width="12" height="19" rx="3" fill="#FFF6EE" stroke="#2B1030" strokeWidth="2.5" />
        <circle cx="12" cy="17.5" r="1.4" fill="#2B1030" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" style={s} aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#FF8FC7" stroke="#2B1030" strokeWidth="2.5" />
      <path d="M6 18 L18 6" {...stroke} strokeWidth={2.5} />
    </svg>
  );
}

/** Small read-only chips: what someone is holding. */
export function LifelineChips({ kinds }: { kinds: LifelineKind[] }) {
  if (kinds.length === 0) return null;
  return (
    <div className="ll-row">
      {kinds.map((k, i) => (
        <span key={i} className={`ll-chip ll-${k} still`}>
          <LifelineIcon kind={k} size={16} />
          {LIFELINE_NAMES[k]}
        </span>
      ))}
    </div>
  );
}

/** Who's doing it: avatar + name, plus the friend if someone was phoned. */
export function TaskLine({ task }: { task: Task }) {
  const { actor, partner } = task;
  return (
    <div className="player-line task-line" key={actor.id + (partner?.id ?? '')}>
      <span style={{ display: 'flex' }}>
        <Avatar player={actor} size={52} />
        {partner && <Avatar player={partner} size={52} style={{ marginLeft: -16 }} />}
      </span>
      <span>{partner ? `${actor.name} + ${partner.name}` : actor.name}</span>
    </div>
  );
}

/**
 * The actor's lifelines as buttons. Pass it on / Phone a friend ask who; Reverse sends it back;
 * Nope is handled by the game (`onNope`), since it ends the round.
 */
export function Lifelines({
  task,
  setTask,
  players,
  previous,
  dispatch,
  onNope,
  disabled,
}: {
  task: Task;
  setTask: (t: Task) => void;
  /** Fresh from the state, so used lifelines disappear. */
  players: Player[];
  /** Who handed the phone over: Reverse goes there if nobody passed the task. */
  previous: Player;
  dispatch: (a: Action) => void;
  onNope: () => void;
  disabled?: boolean;
}) {
  const [asking, setAsking] = useState<'pass' | 'friend' | null>(null);
  const actor = players.find((p) => p.id === task.actor.id) ?? task.actor;
  const back = task.givenBy ?? previous;
  const usable = (k: LifelineKind) =>
    k === 'friend' ? !task.partner : k === 'reverse' ? back.id !== actor.id && back.id !== task.partner?.id : true;
  // Sorted, one button per lifeline held.
  const held = [...actor.lifelines].sort((a, b) => LIFELINES.indexOf(a) - LIFELINES.indexOf(b));
  if (held.length === 0) return null;

  function use(kind: LifelineKind) {
    if (disabled) return;
    if (kind === 'pass' || kind === 'friend') return setAsking(kind);
    dispatch({ type: 'useLifeline', id: actor.id, kind });
    if (kind === 'nope') return onNope();
    setTask({ actor: back, partner: null, givenBy: actor });
  }

  function chose(p: Player) {
    if (!asking) return;
    dispatch({ type: 'useLifeline', id: actor.id, kind: asking });
    if (asking === 'pass') setTask({ actor: p, partner: null, givenBy: actor });
    else setTask({ ...task, partner: p });
    setAsking(null);
  }

  const candidates = players.filter((p) => p.id !== actor.id && p.id !== task.partner?.id);

  return (
    <>
      <div className="ll-row" role="group" aria-label="Lifelines">
        {held.map((k, i) => (
          <button key={`${k}${i}`} className={`ll-chip ll-${k}`} disabled={disabled || !usable(k)} onClick={() => use(k)}>
            <LifelineIcon kind={k} size={18} />
            {LIFELINE_NAMES[k]}
          </button>
        ))}
      </div>

      {asking && (
        <div className="ll-sheet-wrap" onClick={() => setAsking(null)}>
          <div className="ll-sheet" role="dialog" aria-label={asking === 'pass' ? 'Pass it to' : 'Phone a friend'} onClick={(e) => e.stopPropagation()}>
            <h2 className="display">{asking === 'pass' ? 'Pass it to…' : 'Who’s helping?'}</h2>
            <div className="ll-list">
              {candidates.map((p, i) => (
                <button key={p.id} className="who" style={{ animationDelay: `${0.1 + i * 0.05}s` }} onClick={() => chose(p)}>
                  <Avatar player={p} size={44} />
                  <span className="who-name">{p.name}</span>
                  <span className="who-chip">{asking === 'pass' ? 'yours' : 'help'}</span>
                </button>
              ))}
            </div>
            <button className="btn btn-ghost" onClick={() => setAsking(null)}>
              Never mind
            </button>
          </div>
        </div>
      )}
    </>
  );
}
