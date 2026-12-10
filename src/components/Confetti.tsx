import { useMemo, type CSSProperties } from 'react';

const COLORS = ['#FFC93C', '#FF8FC7', '#9ED8FF', '#C9F27A', '#FF5A1F', '#D9B8FF', '#FFF6EE'];

/**
 * burst: one spray from (x, y) in percent of the parent box.
 * rain: endless fall across the whole parent.
 */
export function Confetti({
  mode,
  count = 36,
  x = 50,
  y = 50,
  spread = 1,
  colors = COLORS,
}: {
  mode: 'burst' | 'rain';
  count?: number;
  x?: number;
  y?: number;
  spread?: number;
  colors?: string[];
}) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const color = colors[i % colors.length];
        if (mode === 'rain') {
          return {
            left: `${Math.random() * 100}%`,
            background: color,
            '--d': `${2.4 + Math.random() * 1.6}s`,
            '--delay': `${-Math.random() * 4}s`,
            '--r': `${360 + Math.random() * 360}deg`,
          } as CSSProperties;
        }
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
        const power = (90 + Math.random() * 130) * spread;
        return {
          left: `${x}%`,
          top: `${y}%`,
          background: color,
          width: 6 + Math.random() * 5,
          height: 9 + Math.random() * 6,
          '--dx': `${Math.cos(angle) * power}px`,
          '--dy': `${Math.sin(angle) * power}px`,
          '--r': `${(Math.random() - 0.5) * 900}deg`,
          '--d': `${0.8 + Math.random() * 0.25}s`,
          '--delay': `${Math.random() * 0.12}s`,
        } as CSSProperties;
      }),
    [mode, count, x, y, spread, colors],
  );
  return (
    <div className={`confetti ${mode}`} aria-hidden="true">
      {pieces.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
}
