import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { getWorldFromPath, type WorldKey } from '../utils/routeLoaders';

const WORLD_THEME: Record<WorldKey, { bg: string; accent: string }> = {
  home: { bg: '#090807', accent: '#d4af37' },
  arena: { bg: '#10131c', accent: '#233fe8' },
  atlas: { bg: '#f1f0ea', accent: '#e65b3c' },
  tedx: { bg: '#000000', accent: '#eb0028' },
  about: { bg: '#090807', accent: '#f3d57a' },
};

/**
 * "The Threshold" — Short (~360ms) interruptible cross-world architectural shutter.
 * Triggers strictly on world-to-world in-app transitions, skipping detail routes,
 * browser back/forward (POP), modal overlays, and prefers-reduced-motion.
 */
export function WorldThreshold() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const prevWorldRef = useRef<WorldKey>(getWorldFromPath(location.pathname));
  const timerRef = useRef<number | null>(null);

  const [activeTransition, setActiveTransition] = useState<{
    key: number;
    dest: WorldKey;
  } | null>(null);

  useEffect(() => {
    const nextWorld = getWorldFromPath(location.pathname);
    const prevWorld = prevWorldRef.current;
    prevWorldRef.current = nextWorld;

    if (nextWorld === prevWorld) return;
    if (navigationType === 'POP') return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setActiveTransition({ key: Date.now(), dest: nextWorld });
    timerRef.current = window.setTimeout(() => {
      setActiveTransition(null);
      timerRef.current = null;
    }, 360);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [location.pathname, navigationType]);

  if (!activeTransition) return null;

  const theme = WORLD_THEME[activeTransition.dest];

  return (
    <div
      key={activeTransition.key}
      className="world-threshold"
      style={
        {
          '--threshold-bg': theme.bg,
          '--threshold-accent': theme.accent,
        } as React.CSSProperties
      }
      aria-hidden="true"
    >
      <div className="world-threshold__leaf world-threshold__leaf--top" />
      <div className="world-threshold__seam" />
      <div className="world-threshold__leaf world-threshold__leaf--bottom" />
    </div>
  );
}
