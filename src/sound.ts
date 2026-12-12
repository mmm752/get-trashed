// Every sound is made right here with the browser's synthesizer: no files to download, works offline.
import { useEffect, useSyncExternalStore } from 'react';

export type SoundName = 'boing' | 'pop' | 'glug' | 'crickets' | 'fanfare' | 'trombone' | 'siren' | 'boom' | 'tick' | 'ding' | 'shutter';

const MUTE_KEY = 'get-trashed:muted';
let muted = (() => {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
})();
const listeners = new Set<() => void>();

export function setMuted(m: boolean) {
  muted = m;
  try {
    localStorage.setItem(MUTE_KEY, m ? '1' : '0');
  } catch {
    /* fine */
  }
  listeners.forEach((l) => l());
  if (!m) play('pop');
}

export function useMuted(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => muted,
  );
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function audio(): AudioContext | null {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state !== 'running') void ctx.resume().catch(() => {});
  return ctx;
}

/**
 * Phones only allow sound after a real tap, and only in the events that end a tap (touchend / click),
 * not in pointerdown. Keep trying on every tap until the synthesizer is actually running.
 */
export function unlockAudio() {
  // iPhone: count as media playback, so the silent switch doesn't swallow every sound (Safari 16.4+).
  try {
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
  } catch {
    /* older phones: fine */
  }
  const events = ['touchend', 'click', 'keydown'] as const;
  const wake = () => {
    if (muted) return;
    const c = audio();
    if (!c || !master) return;
    // A silent blip inside the tap is what really unlocks iOS.
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination);
    src.start(0);
    void c.resume().then(() => {
      if (c.state === 'running') events.forEach((e) => document.removeEventListener(e, wake, true));
    });
  };
  events.forEach((e) => document.addEventListener(e, wake, { capture: true, passive: true }));
}

type Wave = OscillatorType;

/** One note: oscillator → (filter) → envelope → master. */
function tone(
  c: AudioContext,
  at: number,
  dur: number,
  freq: number | [number, number][],
  { type = 'sine' as Wave, vol = 0.3, attack = 0.005, filter = 0, vibrato = 0, vibratoRate = 6 } = {},
) {
  const o = c.createOscillator();
  o.type = type;
  if (typeof freq === 'number') o.frequency.setValueAtTime(freq, at);
  else {
    o.frequency.setValueAtTime(freq[0][1], at);
    for (const [t, f] of freq.slice(1)) o.frequency.exponentialRampToValueAtTime(f, at + t);
  }
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + attack);
  g.gain.setValueAtTime(vol, at + Math.max(attack, dur - 0.06));
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  let node: AudioNode = o;
  if (filter) {
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filter;
    f.Q.value = 4;
    node.connect(f);
    node = f;
  }
  if (vibrato) {
    const lfo = c.createOscillator();
    const depth = c.createGain();
    lfo.frequency.value = vibratoRate;
    depth.gain.value = vibrato;
    lfo.connect(depth).connect(o.frequency);
    lfo.start(at);
    lfo.stop(at + dur);
  }
  node.connect(g).connect(master!);
  o.start(at);
  o.stop(at + dur + 0.02);
}

function noise(c: AudioContext, at: number, dur: number, { vol = 0.4, from = 2000, to = 100, type = 'lowpass' as BiquadFilterType } = {}) {
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(to, at + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(vol, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(f).connect(g).connect(master!);
  src.start(at);
}

const NOTE = (n: number) => 440 * 2 ** (n / 12); // semitones from A4

const SOUNDS: Record<SoundName, (c: AudioContext, t: number) => void> = {
  boing: (c, t) => tone(c, t, 0.22, [[0, 260], [0.05, 520], [0.22, 200]], { vol: 0.16, vibrato: 40, vibratoRate: 28 }),
  pop: (c, t) => tone(c, t, 0.07, [[0, 420], [0.06, 980]], { vol: 0.2 }),
  tick: (c, t) => tone(c, t, 0.04, 1600, { type: 'square', vol: 0.06 }),
  ding: (c, t) => {
    tone(c, t, 0.5, 1318, { vol: 0.16 });
    tone(c, t, 0.5, 1976, { vol: 0.06 });
  },
  glug: (c, t) => {
    for (let i = 0; i < 3; i++) tone(c, t + i * 0.13, 0.09, [[0, 180 + i * 20], [0.08, 520 + i * 40]], { vol: 0.32 });
  },
  crickets: (c, t) => {
    for (let chirp = 0; chirp < 3; chirp++)
      for (let p = 0; p < 3; p++) tone(c, t + chirp * 0.34 + p * 0.045, 0.03, 4400, { vol: 0.07 });
  },
  // A kazoo: buzzy saw wave, wobbly pitch, muffled.
  fanfare: (c, t) => {
    const notes: [number, number][] = [[-2, 0.12], [3, 0.12], [7, 0.12], [10, 0.45]];
    let at = t;
    for (const [n, d] of notes) {
      tone(c, at, d, NOTE(n), { type: 'sawtooth', vol: 0.12, filter: 1500, vibrato: 7, vibratoRate: 7, attack: 0.02 });
      at += d + 0.02;
    }
  },
  // Wah. Wah. Wah. Wahhhh.
  trombone: (c, t) => {
    const notes: [number, number][] = [[-14, 0.32], [-15, 0.32], [-16, 0.32], [-17, 0.9]];
    let at = t;
    notes.forEach(([n, d], i) => {
      tone(c, at, d, NOTE(n), { type: 'sawtooth', vol: 0.16, filter: 700, attack: 0.04, vibrato: i === 3 ? 6 : 0, vibratoRate: 5 });
      at += d + 0.04;
    });
  },
  siren: (c, t) => tone(c, t, 1.1, [[0, 620], [0.27, 900], [0.55, 620], [0.82, 900], [1.1, 620]], { type: 'triangle', vol: 0.14 }),
  boom: (c, t) => {
    noise(c, t, 0.9, { vol: 0.7, from: 1400, to: 60 });
    tone(c, t, 0.7, [[0, 110], [0.7, 30]], { vol: 0.5 });
  },
  shutter: (c, t) => {
    noise(c, t, 0.04, { vol: 0.35, from: 6000, to: 2000, type: 'highpass' });
    noise(c, t + 0.07, 0.05, { vol: 0.3, from: 5000, to: 1500, type: 'highpass' });
  },
};

export function play(name: SoundName) {
  if (muted) return;
  try {
    const c = audio();
    if (!c || !master) return;
    SOUNDS[name](c, c.currentTime + 0.01);
  } catch {
    /* no sound is never a reason to break the game */
  }
}

/** Play a sound when a screen (or overlay) appears, optionally a bit later. */
export function useSound(name: SoundName | null, delayMs = 0) {
  useEffect(() => {
    if (!name) return;
    const id = window.setTimeout(() => play(name), delayMs);
    return () => window.clearTimeout(id);
  }, [name, delayMs]);
}

/** Buttons go boing, smaller things pop. One listener for the whole app. */
export function soundOnTaps() {
  document.addEventListener(
    'pointerdown',
    (e) => {
      const el = (e.target as Element | null)?.closest?.('button');
      if (!el || (el as HTMLButtonElement).disabled) return;
      if (el.matches('.btn, .tile, .ll-chip, .tod-seg, .icon-btn')) play('boing');
      else play('pop');
    },
    { passive: true },
  );
}
