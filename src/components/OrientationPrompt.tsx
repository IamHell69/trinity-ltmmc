import { useEffect, useState } from 'react';

function isAndroidPortrait(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isAndroid = /android/i.test(ua);
  if (!isAndroid) return false;
  return window.innerHeight > window.innerWidth;
}

export function OrientationPrompt() {
  const [showPrompt, setShowPrompt] = useState<boolean>(() => isAndroidPortrait());
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const check = () => {
      const portrait = isAndroidPortrait();
      setShowPrompt(portrait);
      if (!portrait) {
        setDismissed(false);
      }
    };

    check();
    window.addEventListener('resize', check, { passive: true });
    window.addEventListener('orientationchange', check, { passive: true });
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  if (!showPrompt || dismissed) return null;

  return (
    <div
      className="android-orientation-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="android-rotate-title"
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

        <h2 id="android-rotate-title" className="android-orientation-title">
          Rotate Device Horizontally
        </h2>
        <p className="android-orientation-copy">
          For the full TRINITY 3D spatial experience on Android, please turn your device sideways into landscape mode.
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
