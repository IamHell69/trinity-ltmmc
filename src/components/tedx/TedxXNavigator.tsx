import type { TedxSectionMeta } from '../../data/tedxConfig';

interface TedxXNavigatorProps {
  sections: TedxSectionMeta[];
  activeIndex: number;
  onSelect: (id: string) => void;
}

/**
 * Minimal floating chapter indicator using the recurring X motif:
 * active item crosses smoothly into a sharp TED Red X.
 */
export function TedxXNavigator({
  sections,
  activeIndex,
  onSelect,
}: TedxXNavigatorProps) {
  return (
    <nav className="tedx-x-nav" aria-label="TEDx chapter navigation">
      {sections.map((sec, idx) => {
        const active = idx === activeIndex;
        return (
          <button
            key={sec.id}
            type="button"
            className={`tedx-x-nav__btn ${active ? 'tedx-x-nav__btn--active' : ''}`}
            onClick={() => onSelect(sec.id)}
            aria-label={`Jump to ${sec.num} ${sec.label}`}
            aria-current={active ? 'location' : undefined}
          >
            <span className="tedx-x-nav__label">
              {sec.num} · {sec.label}
            </span>
            <span className="tedx-x-nav__mark" aria-hidden="true">
              <span className="tedx-x-nav__bar tedx-x-nav__bar--a" />
              <span className="tedx-x-nav__bar tedx-x-nav__bar--b" />
            </span>
          </button>
        );
      })}
    </nav>
  );
}
