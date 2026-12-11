import type { CSSProperties } from 'react';
import { mascot } from '../assets';
import { RULES_NOTE, type Rule } from '../data';
import type { Action } from '../game';
import { useSound } from '../sound';
import './NewRule.css';

const TICKER = 'BREAKING NEWS ★ '.repeat(4);

export function NewRule({ rule, dispatch }: { rule: Rule; dispatch: (a: Action) => void }) {
  useSound('siren', 150);
  return (
    <div className="screen new-rule">
      <div className="ticker" aria-hidden="true">
        <div>
          <span>{TICKER}</span>
          <span>{TICKER}</span>
        </div>
      </div>

      <div className="siren-wrap">
        <svg viewBox="0 0 64 64" width="84" height="84" role="img" aria-label="Siren">
          <path className="siren" d="M14 50 V34 a18 18 0 0 1 36 0 V50 Z" stroke="#FFF6EE" strokeWidth="4" />
          <rect x="8" y="50" width="48" height="8" rx="3" fill="#FFF6EE" />
          <path d="M24 34 a8 8 0 0 1 8 -8" fill="none" stroke="#FFF6EE" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>

      <h1 className="display shadow-orange rule-title">New rule.</h1>

      <div className="rule-card-wrap">
        <div className="rule-card">
          <p className="rule-text">{rule.text}</p>
          <p className="rule-note">{RULES_NOTE}</p>
        </div>
        <img className="rule-raccoon" src={mascot.pointing} alt="Raccoon pointing at you" />
      </div>

      <div style={{ flexGrow: 1 }} />

      <button className="btn btn-orange" style={{ border: 0, '--sh': '#FFC93C' } as CSSProperties} onClick={() => dispatch({ type: 'ruleRead' })}>
        Fine.
      </button>
    </div>
  );
}
