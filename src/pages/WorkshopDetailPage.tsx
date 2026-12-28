import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { WORKSHOPS_DATA, type WorkshopEntry } from '../data/trinityData';
import {
  AtlsExhibitComposition,
  ClinicExhibitComposition,
  EcgExhibitComposition,
  EfastExhibitComposition,
  EscapeExhibitComposition,
  SuturingExhibitComposition,
} from '../components/atlas/AtlasExhibits';
import { RegistrationDrawer } from '../components/RegistrationDrawer';
import { formatInrFromPaise, useAvailability } from '../hooks/useAvailability';
import { NotFoundPage } from './NotFoundPage';
import '../styles/atlas.css';

export function WorkshopDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { byCode } = useAvailability();
  const idx = WORKSHOPS_DATA.findIndex((w) => w.slug === slug);
  const [regOpen, setRegOpen] = useState(false);

  if (idx === -1) return <NotFoundPage />;

  const workshop: WorkshopEntry = WORKSHOPS_DATA[idx];
  const avail = byCode[workshop.code];
  const isFull = Boolean(avail?.is_full);
  const feeLabel = formatInrFromPaise(avail?.price_paise ?? 15000);
  const seatLabel = isFull
    ? `Event is Filled (${avail?.seat_cap ?? 100}/${avail?.seat_cap ?? 100})`
    : `${avail?.remaining_seats ?? 100} / ${avail?.seat_cap ?? 100} seats open`;
  const prevWorkshop = WORKSHOPS_DATA[(idx - 1 + WORKSHOPS_DATA.length) % WORKSHOPS_DATA.length];
  const nextWorkshop = WORKSHOPS_DATA[(idx + 1) % WORKSHOPS_DATA.length];

  const renderLiveExhibit = () => {
    const onReg = () => setRegOpen(true);
    switch (workshop.slug) {
      case 'code-red-atls':
        return <AtlsExhibitComposition workshop={workshop} onRegister={onReg} hideDetailLink />;
      case 'microsurgical-suturing':
        return <SuturingExhibitComposition workshop={workshop} onRegister={onReg} hideDetailLink />;
      case 'ecg-arrhythmia-mastery':
        return <EcgExhibitComposition workshop={workshop} onRegister={onReg} hideDetailLink />;
      case 'efast-ultrasound':
        return <EfastExhibitComposition workshop={workshop} onRegister={onReg} hideDetailLink />;
      case 'medical-escape-room':
        return <EscapeExhibitComposition workshop={workshop} onRegister={onReg} hideDetailLink />;
      case 'abstract-prep-clinic':
        return <ClinicExhibitComposition workshop={workshop} onRegister={onReg} hideDetailLink />;
      default:
        return null;
    }
  };

  return (
    <div className="atlas-root">
      <main id="main-content" className="atlas-detail-shell">
        <div className="atlas-detail-breadcrumb">
          <Link to="/workshops" className="atlas-text-link">
            <ArrowLeft size={15} />
            <span>Back to The Living Atlas</span>
          </Link>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', color: '#4F635E' }}>
            {workshop.plateNumber} · {workshop.category}
          </span>
        </div>

        <header className="atlas-detail-intro">
          <div className="atlas-kicker">
            <span className="atlas-kicker__dot" />
            <span>{workshop.plateNumber} · {workshop.category}</span>
          </div>
          <div className="atlas-detail-head-row">
            <h1 className="atlas-title">{workshop.title}</h1>
            <div className="atlas-actions">
              <button
                type="button"
                className="atlas-btn-primary"
                onClick={() => setRegOpen(true)}
              >
                {isFull ? 'Event is Filled · Other Tracks' : `Register · ${feeLabel}`}
                <ArrowUpRight size={16} />
              </button>
              <Link to="/workshops" className="atlas-btn-secondary">
                All 6 Exhibits
              </Link>
            </div>
          </div>
        </header>

        {/* Full Live Interactive Exhibit Copied Cleanly onto Standalone Final Workshop Page */}
        <section className="atlas-detail-interactive" aria-label="Interactive Clinical Simulation">
          {renderLiveExhibit()}
        </section>

        <section className="atlas-detail-ledger">
          <div>
            <span className="atlas-schematic-tag">Venue</span>
            <p>{workshop.venue}</p>
          </div>
          <div>
            <span className="atlas-schematic-tag">Confirmed Schedule</span>
            <p>{workshop.schedule}</p>
            <p className={isFull ? 'seat-badge--full' : undefined} style={{ marginTop: '0.45rem', fontWeight: 600 }}>
              {feeLabel} · {seatLabel}
            </p>
          </div>
          <div>
            <span className="atlas-schematic-tag">Workshop Highlights</span>
            <ul className="atlas-exhibit__points" style={{ margin: 0 }}>
              {workshop.highlights.map((hl) => (
                <li key={hl}>{hl}</li>
              ))}
            </ul>
          </div>
        </section>

        <p className="atlas-footnote">
          Clinical exhibits are schematic educational previews ahead of supervised in-person sessions led by LTMMC Sion faculty.
        </p>

        <nav className="atlas-detail-stepper" aria-label="Adjacent workshops">
          <Link to={`/workshops/${prevWorkshop.slug}`} className="atlas-text-link">
            <ArrowLeft size={15} />
            <span>{prevWorkshop.title}</span>
          </Link>
          <Link to={`/workshops/${nextWorkshop.slug}`} className="atlas-text-link">
            <span>{nextWorkshop.title}</span>
            <ArrowRight size={15} />
          </Link>
        </nav>
      </main>

      <RegistrationDrawer
        open={regOpen}
        onClose={() => setRegOpen(false)}
        world="atlas"
        initialCode={workshop.code}
        options={WORKSHOPS_DATA.map((w) => ({
          code: w.code,
          title: w.title,
          meta: w.schedule,
        }))}
      />
    </div>
  );
}
