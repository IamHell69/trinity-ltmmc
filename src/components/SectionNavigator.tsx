import type { SectionMeta } from '../data/trinityData';

interface SectionNavigatorProps {
  sections: SectionMeta[];
  activeId: string;
  onSelectSection: (id: string) => void;
}

export function SectionNavigator({
  sections,
  activeId,
  onSelectSection,
}: SectionNavigatorProps) {
  return (
    <aside className="section-rail" aria-label="Chapter navigator">
      {sections.map((sec) => {
        const isActive = sec.id === activeId;
        return (
          <button
            key={sec.id}
            type="button"
            className={`section-rail__item ${isActive ? 'section-rail__item--active' : ''}`}
            onClick={() => onSelectSection(sec.id)}
            aria-label={`Jump to ${sec.label}`}
            aria-current={isActive ? 'location' : undefined}
          >
            <span className="section-rail__pip" />
            <span className="section-rail__label">{sec.label}</span>
          </button>
        );
      })}
    </aside>
  );
}
