import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { WORKSHOPS_DATA } from '../data/trinityData';
import { RegistrationDrawer } from '../components/RegistrationDrawer';
import { NotFoundPage } from './NotFoundPage';
import '../styles/atlas.css';

export function WorkshopDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const idx = WORKSHOPS_DATA.findIndex((w) => w.slug === slug);
  const [regOpen, setRegOpen] = useState(false);

  if (idx === -1) return <NotFoundPage />;

  const workshop = WORKSHOPS_DATA[idx];
  const prevWorkshop = WORKSHOPS_DATA[(idx - 1 + WORKSHOPS_DATA.length) % WORKSHOPS_DATA.length];
  const nextWorkshop = WORKSHOPS_DATA[(idx + 1) % WORKSHOPS_DATA.length];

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

        <header className="atlas-detail-hero">
          <div>
            <div className="atlas-kicker">
              <span className="atlas-kicker__dot" />
              <span>{workshop.plateNumber} · {workshop.category}</span>
            </div>
            <h1 className="atlas-title">{workshop.title}</h1>
            <p className="atlas-lead">{workshop.description}</p>
            <div className="atlas-actions">
              <button
                type="button"
                className="atlas-btn-primary"
                onClick={() => setRegOpen(true)}
              >
                Register for Workshop
                <ArrowUpRight size={16} />
              </button>
              <Link to="/workshops" className="atlas-btn-secondary">
                Inspect All 6 Exhibits
              </Link>
            </div>
          </div>

          <div className="atlas-detail-plate-wrap">
            <img
              src={
                workshop.slug === 'efast-ultrasound'
                  ? '/atlas/efast-surface.webp'
                  : '/atlas/frontispiece-plate.webp'
              }
              alt={`${workshop.title} specimen engraving`}
              className="atlas-plate-img atlas-plate-img--pure"
            />
          </div>
        </header>

        <section className="atlas-detail-ledger">
          <div>
            <span className="atlas-schematic-tag">Venue</span>
            <p>{workshop.venue}</p>
          </div>
          <div>
            <span className="atlas-schematic-tag">Confirmed Schedule</span>
            <p>{workshop.schedule}</p>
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

      <div className="atlas-mobile-bar">
        <span className="atlas-mobile-bar__label">{workshop.plateNumber}</span>
        <div className="atlas-mobile-bar__btns">
          <Link to="/workshops" className="atlas-mobile-bar__btn">
            Atlas
          </Link>
          <button
            type="button"
            className="atlas-mobile-bar__btn atlas-mobile-bar__btn--primary"
            onClick={() => setRegOpen(true)}
          >
            Register
          </button>
        </div>
      </div>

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
