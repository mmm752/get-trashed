import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { Avatar } from '../components/Avatar';
import type { Action, Player } from '../game';
import { PHOTO_SIZE, loadImage } from '../photo';
import './Doodle.css';

const SECONDS = 30;
const LINE = 14; // pen width in photo pixels (the design's 9 px on a 340 px circle)
const COLORS = [
  { name: 'Orange', c: '#FF5A1F' },
  { name: 'Pink', c: '#FF5A9E' },
  { name: 'Ink', c: '#2B1030' },
  { name: 'Blue', c: '#2E7CF6' },
];

type Stroke = { color: string; pts: [number, number][] };

/** One friend draws on another friend's selfie. The clock starts at the first line. */
export function Doodle({ players, step, targets, dispatch }: { players: Player[]; step: number; targets: number[]; dispatch: (a: Action) => void }) {
  const artist = players[step];
  const victim = players[targets[step]];
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement | null>(null);
  const strokes = useRef<Stroke[]>([]);
  const [count, setCount] = useState(0); // number of strokes, to re-render the undo button
  const [color, setColor] = useState(COLORS[0].c);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(SECONDS);
  const [leaving, setLeaving] = useState(false);
  const timeUp = left <= 0;

  const redraw = useCallback(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#C9E6FF';
    ctx.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
    if (photo.current) ctx.drawImage(photo.current, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = LINE;
    for (const s of strokes.current) {
      ctx.strokeStyle = s.color;
      ctx.beginPath();
      s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] + 0.1, s.pts[0][1]);
      ctx.stroke();
    }
  }, []);

  // New victim: clean slate, their photo underneath.
  useEffect(() => {
    strokes.current = [];
    setCount(0);
    setEndsAt(null);
    setLeft(SECONDS);
    setLeaving(false);
    photo.current = null;
    redraw();
    let gone = false;
    if (victim.photo) {
      loadImage(victim.photo).then(
        (img) => {
          if (gone) return;
          photo.current = img;
          redraw();
        },
        () => {},
      );
    }
    return () => {
      gone = true;
    };
  }, [victim.id, victim.photo, redraw]);

  useEffect(() => {
    if (endsAt === null) return;
    const id = window.setInterval(() => {
      const ms = Math.max(0, endsAt - Date.now());
      setLeft(ms / 1000);
      if (ms === 0) window.clearInterval(id);
    }, 100);
    return () => window.clearInterval(id);
  }, [endsAt]);

  function point(e: ReactPointerEvent | PointerEvent): [number, number] {
    const r = canvas.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * PHOTO_SIZE, ((e.clientY - r.top) / r.height) * PHOTO_SIZE];
  }

  function down(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (timeUp || leaving) return;
    e.preventDefault();
    if (endsAt === null) setEndsAt(Date.now() + SECONDS * 1000);
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const stroke: Stroke = { color, pts: [point(e)] };
    strokes.current.push(stroke);
    setCount(strokes.current.length);
    redraw();
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      const events = ev.getCoalescedEvents?.() ?? [ev];
      for (const c of events.length ? events : [ev]) stroke.pts.push(point(c));
      redraw();
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }

  function undo() {
    if (leaving) return;
    strokes.current.pop();
    setCount(strokes.current.length);
    redraw();
  }

  function done() {
    if (leaving || !canvas.current) return;
    setLeaving(true);
    redraw();
    const avatar = canvas.current.toDataURL('image/jpeg', 0.85);
    window.setTimeout(() => dispatch({ type: 'doodle', avatar }), 350);
  }

  const secs = Math.ceil(left);

  return (
    <div className="screen doodle">
      <div className="doodle-head">
        <h1 key={victim.id} className="display shadow-ink doodle-title">
          Ruin {victim.name}.
        </h1>
        <span
          className={`doodle-timer${endsAt !== null && secs <= 5 ? ' hurry' : ''}${timeUp ? ' up' : ''}`}
          style={{ '--p': `${(left / SECONDS) * 360}deg` } as CSSProperties}
          aria-label={`${secs} seconds left`}
          role="timer"
        >
          <span>{secs}</span>
        </span>
      </div>

      <div className="artist" key={artist.id}>
        <Avatar player={artist} size={30} />
        <span>{artist.name} has the pen</span>
      </div>

      <div key={victim.id} className={`doodle-board${timeUp ? ' locked' : ''}${leaving ? ' sent' : ''}`}>
        <canvas
          ref={canvas}
          width={PHOTO_SIZE}
          height={PHOTO_SIZE}
          onPointerDown={down}
          role="img"
          aria-label={`${victim.name}'s selfie, draw on it`}
        />
        {timeUp && <span className="pens-down">Pens down.</span>}
      </div>

      <div className="palette">
        {COLORS.map((s) => (
          <button
            key={s.c}
            className="swatch"
            aria-label={s.name}
            aria-pressed={color === s.c}
            style={{ background: s.c }}
            onClick={() => setColor(s.c)}
          />
        ))}
        <button className="round-undo squish" aria-label="Undo" disabled={count === 0 || timeUp} onClick={undo}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B1030" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 14 L4 9 L9 4" />
            <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
          </svg>
        </button>
      </div>

      <div style={{ flexGrow: 1 }} />

      <button className={`btn btn-ink${timeUp ? ' nudge' : ''}`} style={{ border: 0 }} onClick={done}>
        Done. Sorry {victim.name}.
      </button>
    </div>
  );
}
