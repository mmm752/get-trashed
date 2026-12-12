import { setMusic, useMusic, useMuted } from '../sound';

/** Background music on or off (it's also off while all sound is muted). */
export function MusicToggle() {
  const on = useMusic();
  const muted = useMuted();
  const playing = on && !muted;
  return (
    <button className="icon-btn" aria-label={on ? 'Music off' : 'Music on'} aria-pressed={on} onClick={() => setMusic(!on)} style={{ opacity: muted ? 0.5 : 1 }}>
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 17 V5 L19 3 V15" fill="none" stroke="#2B1030" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="6.5" cy="17.5" r="3" fill="#FF8FC7" stroke="#2B1030" strokeWidth="2" />
        <circle cx="16.5" cy="15.5" r="3" fill="#FF8FC7" stroke="#2B1030" strokeWidth="2" />
        {!playing && <path d="M3 3 L21 21" stroke="#2B1030" strokeWidth="2.4" strokeLinecap="round" />}
      </svg>
    </button>
  );
}
