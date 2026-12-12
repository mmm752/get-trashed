import { useState, type CSSProperties } from 'react';
import { mascot } from '../assets';
import { DiscoBall, SettingsIcon, Star } from '../components/Icons';
import { SoundToggle } from '../components/SoundToggle';
import { MusicToggle } from '../components/MusicToggle';
import type { Action } from '../game';
import './Start.css';

const ROUND_OPTIONS = [10, 20, 30];

export function Start({ rounds, dispatch }: { rounds: number; dispatch: (a: Action) => void }) {
  const [settings, setSettings] = useState(false);

  return (
    <div className="screen start">
      <DiscoBall style={{ position: 'absolute', top: 0, left: 40, transformOrigin: '30px 0', animation: 'swing 3.5s ease-in-out infinite' }} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <MusicToggle />
        <SoundToggle />
        <button className="icon-btn" aria-label="Settings" onClick={() => setSettings(true)}>
          <SettingsIcon />
        </button>
      </div>

      <div className="start-middle">
        <div className="badge">
          <div className="badge-sun" />
          <div className="badge-face">
            <img src={mascot.logo} alt="Deadpan raccoon in a pink tiara" />
          </div>
          <Star size={30} style={{ position: 'absolute', top: '2%', left: '1%', animation: 'twinkle 1.8s ease-in-out infinite' }} />
          <Star size={22} style={{ position: 'absolute', bottom: '6%', right: '-1%', animation: 'twinkle 1.8s ease-in-out 0.9s infinite' }} />
          <Star size={18} fill="#FFC93C" style={{ position: 'absolute', top: '14%', right: 0, animation: 'twinkle 2.2s ease-in-out 0.4s infinite' }} />
        </div>
        <h1 className="display shadow-orange start-title">
          Get
          <br />
          Trashed
        </h1>
      </div>

      <button className="btn btn-ink" style={{ border: 0 }} onClick={() => dispatch({ type: 'go', screen: 'players' })}>
        Let's go
      </button>

      {settings && (
        <div className="sheet-backdrop" onClick={() => setSettings(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <h2 className="display" style={{ fontSize: 34 }}>Settings</h2>
            <div>
              <div className="sheet-label">Rounds</div>
              <div className="segmented" style={{ '--n': ROUND_OPTIONS.length } as CSSProperties}>
                {ROUND_OPTIONS.map((n) => (
                  <button
                    key={n}
                    aria-pressed={rounds === n}
                    style={{ height: 52, fontFamily: 'var(--display)', fontSize: 22 }}
                    onClick={() => dispatch({ type: 'setRounds', rounds: n })}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-ink" style={{ border: 0 }} onClick={() => setSettings(false)}>
              Fine.
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
