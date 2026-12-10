import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

interface Snap {
  k: string;
  node: ReactNode;
}

/**
 * Screen transitions: the new screen is dealt in from below like a card,
 * the old one settles back underneath and is removed once covered.
 * The old screen keeps its key, so it stays exactly as it was while it leaves.
 */
export function Stage({ k, children }: { k: string; children: ReactNode }) {
  const [current, setCurrent] = useState(k);
  const [leaving, setLeaving] = useState<Snap | null>(null);
  const lastNode = useRef<ReactNode>(children);

  if (current !== k) {
    // Update during render so the old screen is never unmounted and remounted.
    setCurrent(k);
    setLeaving({ k: current, node: lastNode.current });
  }

  useLayoutEffect(() => {
    lastNode.current = children;
  });

  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setLeaving(null), 470);
    return () => window.clearTimeout(t);
  }, [leaving]);

  return (
    <>
      {leaving && leaving.k !== k && (
        <div key={leaving.k} className="layer leave" aria-hidden="true">
          {leaving.node}
        </div>
      )}
      <div key={k} className={`layer${leaving ? ' enter' : ''}`}>
        {children}
      </div>
    </>
  );
}
