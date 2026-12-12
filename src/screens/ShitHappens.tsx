import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { mascot } from '../assets';
import { GameTop } from '../components/GameBits';
import { Reaction } from '../components/Reaction';
import { dealMishaps } from '../data';
import type { Action, Player } from '../game';
import './ShitHappens.css';

const ROW = 70;
const GAP = 10;
const STEP = ROW + GAP;
const REACTION_MS = 950;

/** Drag four situations from least to most painful. Each one in the wrong place: a sip. All right: +1. */
export function ShitHappens({ player, round, rounds, dispatch }: { player: Player; round: number; rounds: number; dispatch: (a: Action) => void }) {
  const [cards] = useState(() => dealMishaps(4));
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [drag, setDrag] = useState<{ id: number; dy: number } | null>(null);
  const start = useRef(0);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);

  const right = [...cards.keys()].sort((x, y) => cards[x].pain - cards[y].pain);
  const wrong = order.filter((id, pos) => right[pos] !== id).length;

  function down(e: PointerEvent, id: number) {
    if (revealed) return;
    e.preventDefault();
    start.current = e.clientY;
    setDrag({ id, dy: 0 });
  }

  // While dragging, follow the finger anywhere on the screen (the card moves under it as the list reorders).
  const orderRef = useRef(order);
  orderRef.current = order;
  const dragging = drag?.id ?? null;
  useEffect(() => {
    if (dragging === null) return;
    const move = (e: globalThis.PointerEvent) => {
      let dy = e.clientY - start.current;
      const cur = orderRef.current;
      const from = cur.indexOf(dragging);
      const to = Math.max(0, Math.min(cur.length - 1, Math.round((from * STEP + dy) / STEP)));
      if (to !== from) {
        const next = cur.filter((x) => x !== dragging);
        next.splice(to, 0, dragging);
        orderRef.current = next;
        setOrder(next);
        start.current += (to - from) * STEP;
        dy -= (to - from) * STEP;
      }
      setDrag({ id: dragging, dy });
    };
    const up = () => setDrag(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [dragging]);

  function finish() {
    if (done) return;
    setDone(true);
    const delta = wrong === 0 ? { id: player.id, points: 1, sips: 0 } : { id: player.id, points: 0, sips: wrong };
    window.setTimeout(() => dispatch({ type: 'result', deltas: [delta] }), REACTION_MS);
  }

  return (
    <div className="screen shit">
      <GameTop round={round} rounds={rounds} />
      <h1 className="display shadow-orange shit-title">
        {player.name}, rank
        <br />
        the pain.
      </h1>

      <span className="shit-end">Least painful</span>
      <div className="shit-list" style={{ height: order.length * STEP - GAP }}>
        {order.map((id, pos) => {
          const c = cards[id];
          const dragging = drag?.id === id;
          const ok = right[pos] === id;
          return (
            <div
              key={c.text}
              className={`mishap${dragging ? ' dragging' : ''}${revealed ? (ok ? ' ok' : ' bad') : ''}`}
              style={{ top: pos * STEP + (dragging ? drag.dy : 0), height: ROW, '--d': `${0.1 + id * 0.07}s` } as CSSProperties}
              onPointerDown={(e) => down(e, id)}
            >
              <span className="mishap-pos">{pos + 1}</span>
              <span className="mishap-text">{c.text}</span>
              {revealed ? (
                <span className="pain" style={{ animationDelay: `${pos * 0.15}s` }}>
                  {c.pain}
                </span>
              ) : (
                <span className="grip" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </div>
          );
        })}
      </div>
      <span className="shit-end">Most painful</span>

      <div style={{ flexGrow: 1 }} />

      {revealed && (
        <p className="shit-verdict">{wrong === 0 ? 'All correct. Disturbing.' : `${wrong} in the wrong place. ${wrong} ${wrong === 1 ? 'sip' : 'sips'}.`}</p>
      )}
      {!revealed ? (
        <button className="btn btn-ink" style={{ border: 0 }} onClick={() => {
            setDrag(null);
            setRevealed(true);
          }}>
          Lock it in
        </button>
      ) : (
        <button className={`btn ${wrong === 0 ? 'btn-lime' : 'btn-ink'}`} onClick={finish}>
          {wrong === 0 ? 'Take the point' : `Drink ${wrong}`}
        </button>
      )}

      {done && wrong === 0 && <Reaction img={mascot.celebrating} word="Fine." color="#C9F27A" confetti />}
      {done && wrong > 0 && <Reaction img={mascot.hiccup} word="Glug glug." color="#FF8FC7" />}
    </div>
  );
}
