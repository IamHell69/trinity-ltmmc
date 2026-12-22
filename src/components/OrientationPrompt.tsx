import { useEffect, useState } from 'react';

interface OrientationPromptProps {
  /** Only active during the interactive skull sequence */
  active: boolean;
}

function isHandheldDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isAndroid = /android/i.test(ua);
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1);
  const isMobileUA = /Mobi|Mobile/i.test(ua);
  const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return isAndroid || isIOS || isMobileUA || (isCoarsePointer && Math.min(window.innerWidth, window.innerHeight) < 1024);
}

function isPortraitViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const vw = window.visualViewport?.width ?? window.innerWidth;
  const vh = window.visualViewport?.height ?? window.innerHeight;
  if (vw && vh && vw !== vh) {
    return vh > vw;
  }
  return window.matchMedia?.('(orientation: portrait)').matches ?? false;
}

export function OrientationPrompt({ active }: OrientationPromptProps) {
  const [shouldPrompt, setShouldPrompt] = useState<boolean>(
    () => active && isHandheldDevice() && isPortraitViewport()
  );
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!active) {
      setShouldPrompt(false);
      return;
    }

    let delayedTimer = 0;

    const evaluate = () => {
      const portraitMobile = isHandheldDevice() && isPortraitViewport();
      setShouldPrompt(portraitMobile);
      if (!portraitMobile) {
        setDismissed(false);
      }
    };

    // iOS Safari often fires orientationchange before innerWidth/innerHeight update
    const evaluateWithSafariDelay = () => {
      evaluate();
      window.clearTimeout(delayedTimer);
      delayedTimer = window.setTimeout(evaluate, 120);
    };

    evaluate();
    window.addEventListener('resize', evaluate, { passive: true });
    window.addEventListener('orientationchange', evaluateWithSafariDelay, { passive: true });
    window.visualViewport?.addEventListener('resize', evaluate, { passive: true });

    const mql = window.matchMedia?.('(orientation: portrait)');
    mql?.addEventListener?.('change', evaluateWithSafariDelay);

    return () => {
      window.clearTimeout(delayedTimer);
      window.removeEventListener('resize', evaluate);
      window.removeEventListener('orientationchange', evaluateWithSafariDelay);
      window.visualViewport?.removeEventListener('resize', evaluate);
      mql?.removeEventListener?.('change', evaluateWithSafariDelay);
    };
  }, [active]);

  if (!active || !shouldPrompt || dismissed) return null;

  return (
    <div
      className="android-orientation-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-rotate-title"
    >
      <div className="android-orientation-card">
        <div className="android-rotate-icon" aria-hidden="true">
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
            <rect
              x="16"
              y="8"
              width="24"
              height="40"
              rx="3"
              stroke="#d4af37"
              strokeWidth="1.8"
            />
            <circle cx="28" cy="42" r="1.5" fill="#f3d57a" />
            <path
              d="M10 24c0-7.5 5-13 11.5-15M46 32c0 7.5-5 13-11.5 15"
              stroke="#f3d57a"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M7.5 21l2.5 3.5 3.5-2.5M48.5 35L46 31.5 42.5 34"
              stroke="#f3d57a"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h2 id="mobile-rotate-title" className="android-orientation-title">
          Rotate Device Horizontally
        </h2>
        <p className="android-orientation-copy">
          Please turn your device sideways into landscape mode to experience the animated skull sequence.
        </p>

        <button
          type="button"
          className="android-orientation-dismiss"
          onClick={() => setDismissed(true)}
        >
          Continue anyway
        </button>
      </div>
    </div>
  );
}
