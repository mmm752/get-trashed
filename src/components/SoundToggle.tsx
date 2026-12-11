import { setMuted, useMuted } from '../sound';

/** One button that switches every sound off (or back on). */
export function SoundToggle() {
  const muted = useMuted();
  return (
    <button className="icon-btn" aria-label={muted ? 'Sound on' : 'Sound off'} aria-pressed={!muted} onClick={() => setMuted(!muted)}>
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 9 H7 L12 4.5 V19.5 L7 15 H3 Z" fill="#FFC93C" stroke="#2B1030" strokeWidth="2" strokeLinejoin="round" />
        {muted ? (
          <path d="M15.5 9 L21 14.5 M21 9 L15.5 14.5" stroke="#2B1030" strokeWidth="2.4" strokeLinecap="round" />
        ) : (
          <>
            <path d="M15.5 9 Q17.5 12 15.5 15" fill="none" stroke="#2B1030" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M18.5 6.5 Q22.5 12 18.5 17.5" fill="none" stroke="#2B1030" strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
      </svg>
    </button>
  );
}
