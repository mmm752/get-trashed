import { useEffect, useRef, useState } from 'react';
import { play } from '../sound';
import { mascot } from '../assets';
import { BackIcon } from '../components/Icons';
import type { Action, Player } from '../game';
import { fileToSquare, squareCrop } from '../photo';
import './Selfie.css';

type Status = 'starting' | 'live' | 'blocked';

/**
 * One screen for every player's selfie: the camera stays on while the phone goes round,
 * only the name changes.
 */
export function Selfie({ players, step, dispatch }: { players: Player[]; step: number; dispatch: (a: Action) => void }) {
  const player = players[step];
  const video = useRef<HTMLVideoElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [status, setStatus] = useState<Status>('starting');
  const [shot, setShot] = useState<string | null>(null);
  const busy = !!shot;

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('blocked');
      return;
    }
    setStatus('starting');
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        const v = video.current;
        if (v) {
          v.srcObject = s;
          v.play().catch(() => {});
        }
        setStatus('live');
      })
      .catch(() => !cancelled && setStatus('blocked'));
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [facing]);

  // A new player: forget the last picture.
  useEffect(() => setShot(null), [step]);

  function keep(photo: string) {
    setShot(photo);
    window.setTimeout(() => dispatch({ type: 'selfie', photo }), 750);
  }

  function snap() {
    if (busy) return;
    const v = video.current;
    if (status !== 'live' || !v || !v.videoWidth) {
      fileInput.current?.click();
      return;
    }
    play('shutter');
    keep(squareCrop(v, v.videoWidth, v.videoHeight, facing === 'user'));
  }

  function raccoon() {
    if (busy) return;
    dispatch({ type: 'selfie', photo: mascot.logo });
  }

  return (
    <div className="screen selfie">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button className="icon-btn" aria-label="Back" onClick={() => !busy && dispatch({ type: 'selfieBack' })}>
          <BackIcon />
        </button>
        <div className="dots" aria-label={`Player ${step + 1} of ${players.length}`}>
          {players.map((p, i) => (
            <span key={p.id} className={i < step ? 'done' : i === step ? 'now' : ''} />
          ))}
        </div>
      </div>

      <h1 key={player.id} className="display shadow-orange selfie-title">
        {player.name}, smile.
      </h1>

      <div className="viewfinder">
        <video
          ref={video}
          playsInline
          muted
          autoPlay
          style={{ transform: facing === 'user' ? 'scaleX(-1)' : undefined, opacity: status === 'live' ? 1 : 0 }}
        />
        {status !== 'live' && (
          <button className="no-camera" onClick={() => fileInput.current?.click()}>
            <img src={mascot.sideEye} alt="" />
            <span>{status === 'starting' ? 'Waking the camera…' : 'Camera says no. Tap to pick a photo.'}</span>
          </button>
        )}
        <svg viewBox="0 0 340 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="guide">
          <ellipse cx="170" cy="190" rx="98" ry="122" fill="none" stroke="#FFF6EE" strokeWidth="3" strokeDasharray="10 10" opacity="0.8" />
        </svg>
        <svg viewBox="0 0 60 30" width="90" height="45" aria-hidden="true" className="tiara">
          <path d="M6 26 L4 10 L16 18 L22 4 L30 16 L38 4 L44 18 L56 10 L54 26 Z" fill="#FF5A9E" stroke="#2B1030" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="30" cy="14" r="3" fill="#FFF6EE" />
        </svg>
        {status === 'live' && (
          <span className="live">
            <i />
            LIVE
          </span>
        )}
        {shot && (
          <>
            <img className="frozen" src={shot} alt={`${player.name}'s selfie`} />
            <span className="flash" />
          </>
        )}
      </div>

      <div style={{ flexGrow: 1 }} />

      <div className="shutter-row">
        <button
          className="round-btn squish"
          aria-label="Flip camera"
          disabled={status !== 'live'}
          onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2B1030" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" />
            <path d="M18 3v4h-4M6 21v-4h4" />
          </svg>
        </button>
        <button className="shutter" aria-label="Take photo" onClick={snap} />
        <button className="round-btn raccoon-btn squish" aria-label="Use a raccoon instead" onClick={raccoon}>
          <img src={mascot.logo} alt="" />
        </button>
      </div>

      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        capture="user"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) fileToSquare(file).then(keep, () => {});
        }}
      />
    </div>
  );
}
