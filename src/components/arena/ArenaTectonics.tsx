import type { EventEntry } from '../../data/trinityData';

interface ArenaTectonicsProps {
  event: EventEntry;
}

/**
 * State B — "Discipline Tectonics":
 * Reconfigures shared architectural geometry cleanly per selected discipline
 * without ever replaying long intro sequences.
 */
export function ArenaTectonics({ event }: ArenaTectonicsProps) {
  switch (event.tectonic) {
    case 'tribunes':
      return (
        <div className="tectonic-assembly">
          <div className="tectonic-tribunes">
            <div className="tectonic-tribune--for">
              <span className="tectonic-tribune__side">FOR</span>
              <span style={{ fontSize: '0.76rem', fontFamily: 'JetBrains Mono, monospace' }}>
                MOTION AFFIRMATIVE · ≤1,000 WORDS
              </span>
            </div>
            <div className="tectonic-tribune__divider" />
            <div className="tectonic-tribune--against">
              <span className="tectonic-tribune__side">AGAINST</span>
              <span style={{ fontSize: '0.76rem', fontFamily: 'JetBrains Mono, monospace' }}>
                MOTION NEGATIVE · VANCOUVER REF
              </span>
            </div>
          </div>
        </div>
      );

    case 'podium':
      return (
        <div className="tectonic-assembly">
          <div className="tectonic-podium">
            <div className="tectonic-podium__block tectonic-podium__block--accent">
              <span className="tectonic-podium__val">20:00</span>
              <span className="tectonic-podium__lbl">Presentation Clock</span>
            </div>
            <div className="tectonic-podium__block">
              <span className="tectonic-podium__val">+05:00</span>
              <span className="tectonic-podium__lbl">Jury Cross-Examination</span>
            </div>
            <div className="tectonic-podium__block">
              <span className="tectonic-podium__val">SEALED</span>
              <span className="tectonic-podium__lbl">College Anonymity Rule</span>
            </div>
          </div>
        </div>
      );

    case 'gateways':
      return (
        <div className="tectonic-assembly">
          <div className="tectonic-gateways">
            <div className="tectonic-gate">
              <span className="tectonic-podium__lbl">Gate I · 22 Jan</span>
              <span className="tectonic-podium__val" style={{ fontSize: '1.45rem' }}>
                ONLINE
              </span>
              <span style={{ fontSize: '0.74rem', color: '#A3A9B8' }}>Round 1 Screen</span>
            </div>
            <div className="tectonic-gate">
              <span className="tectonic-podium__lbl">Gate II · 5 Feb</span>
              <span className="tectonic-podium__val" style={{ fontSize: '1.45rem' }}>
                PLT
              </span>
              <span style={{ fontSize: '0.74rem', color: '#A3A9B8' }}>08:00 Offline</span>
            </div>
            <div className="tectonic-gate tectonic-gate--final">
              <span className="tectonic-podium__lbl">Gate III · 5 Feb</span>
              <span className="tectonic-podium__val" style={{ fontSize: '1.45rem' }}>
                AUDI
              </span>
              <span style={{ fontSize: '0.74rem', opacity: 0.9 }}>14:00 Final</span>
            </div>
          </div>
        </div>
      );

    case 'matrix':
      return (
        <div className="tectonic-assembly">
          <div className="tectonic-matrix" aria-label="19 MBBS Subjects Diagnostic Matrix">
            {Array.from({ length: 19 }).map((_, idx) => (
              <div
                key={idx}
                className={`tectonic-cell ${idx % 4 === 0 ? 'tectonic-cell--cobalt' : ''}`}
              >
                {String(idx + 1).padStart(2, '0')}
              </div>
            ))}
            <div className="tectonic-cell tectonic-cell--cobalt">ALL 19</div>
          </div>
        </div>
      );

    default:
      return (
        <div className="tectonic-assembly">
          <div className="tectonic-monolith-slab">
            <span className="tectonic-monolith-slab__big">{event.title}</span>
            <span className="tectonic-monolith-slab__sub">{event.tectonicLabel}</span>
          </div>
        </div>
      );
  }
}
