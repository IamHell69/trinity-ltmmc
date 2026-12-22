import { useLocation } from 'react-router-dom';

interface CreatorColophonProps {
  visible: boolean;
}

export function CreatorColophon({ visible }: CreatorColophonProps) {
  const location = useLocation();
  if (!visible) return null;

  const isArena = location.pathname.startsWith('/events');
  const isAtlas = location.pathname.startsWith('/workshops');
  const isTedx = location.pathname.startsWith('/tedx');

  const variant = isArena
    ? 'arena'
    : isAtlas
      ? 'atlas'
      : isTedx
        ? 'tedx'
        : 'trinity';

  return (
    <div className={`creator-colophon creator-colophon--${variant}`} role="contentinfo">
      <div className="creator-colophon__inner">
        <span className="creator-colophon__rule" aria-hidden="true" />
        <p className="creator-colophon__text">
          <span className="creator-colophon__kicker">CRAFTED FOR LTMMC</span>
          <strong className="creator-colophon__signature">
            Website created by Ojass Shah, 2025 Batch
          </strong>
        </p>
        <span className="creator-colophon__rule" aria-hidden="true" />
      </div>
    </div>
  );
}
