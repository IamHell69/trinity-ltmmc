import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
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
import '../styles/atlas.css';

gsap.registerPlugin(ScrollTrigger);

const INDEX_LABELS = [
  'Code Red: ATLS',
  'Microsurgical Suturing',
  'ECG Mastery',
  'eFAST Ultrasound',
  'Medical Escape Room',
  'Research Clinic',
];

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

export function WorkshopsPage() {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [regOpen, setRegOpen] = useState(false);
  const [regCode, setRegCode] = useState(WORKSHOPS_DATA[0].code);

  const rootRef = useRef<HTMLDivElement>(null);

  const scrollToExhibit = useCallback((idx: number) => {
    const target = WORKSHOPS_DATA[idx];
    if (!target) return;
    const el = document.getElementById(`exhibit-${target.slug}`);
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idxStr = entry.target.getAttribute('data-exhibit-idx');
            if (idxStr !== null) setActiveIndex(Number(idxStr));
          }
        }
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: 0 }
    );

    WORKSHOPS_DATA.forEach((w) => {
      const el = document.getElementById(`exhibit-${w.slug}`);
      if (el) observer.observe(el);
    });

    const ctx = gsap.context(() => {
      if (reduced) return;

      gsap.utils.toArray<HTMLElement>('.atlas-reveal').forEach((el) => {
        gsap.from(el, {
          y: 20,
          opacity: 0,
          duration: 0.5,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, root);

    return () => {
      observer.disconnect();
      ctx.revert();
    };
  }, []);

  const renderInteractiveExhibit = (w: WorkshopEntry) => {
    const onReg = () => {
      setRegCode(w.code);
      setRegOpen(true);
    };
    switch (w.slug) {
      case 'code-red-atls':
        return <AtlsExhibitComposition workshop={w} onRegister={onReg} />;
      case 'microsurgical-suturing':
        return <SuturingExhibitComposition workshop={w} onRegister={onReg} />;
      case 'ecg-arrhythmia-mastery':
        return <EcgExhibitComposition workshop={w} onRegister={onReg} />;
      case 'efast-ultrasound':
        return <EfastExhibitComposition workshop={w} onRegister={onReg} />;
      case 'medical-escape-room':
        return <EscapeExhibitComposition workshop={w} onRegister={onReg} />;
      case 'abstract-prep-clinic':
        return <ClinicExhibitComposition workshop={w} onRegister={onReg} />;
      default:
        return null;
    }
  };

  return (
    <div ref={rootRef} className="atlas-root">
      {/* SCIENTIFIC FRONTISPIECE */}
      <header className="atlas-frontispiece">
        <div>
          <div className="atlas-kicker">
            <span className="atlas-kicker__dot" />
            <span>TRINITY · WORKSHOPS · THE LIVING ATLAS</span>
          </div>
          <h1 className="atlas-title">
            Clinical Craft,
            <br />
            Examined.
          </h1>
          <p className="atlas-lead">
            Six tactile surgical, diagnostic, and academic exhibits curated by LTMMC Sion faculty. Explore each anatomical plate at your own pace, or proceed straight to registration.
          </p>
          <div className="atlas-actions">
            <button
              type="button"
              className="atlas-btn-primary"
              onClick={() => {
                setRegCode(WORKSHOPS_DATA[activeIndex].code);
                setRegOpen(true);
              }}
            >
              Register for Workshops
              <ArrowUpRight size={16} />
            </button>
            <button
              type="button"
              className="atlas-btn-secondary"
              onClick={() => scrollToExhibit(0)}
            >
              Inspect Exhibits
            </button>
          </div>
        </div>

        <div className="atlas-frontispiece-visual">
          <div className="atlas-plate-stage">
            <img
              src="/atlas/frontispiece-plate.webp"
              alt="Museum engraving of thoracic ribcage, heart, and cervical spine"
              className="atlas-plate-img atlas-plate-img--pure"
            />
          </div>

          <nav className="atlas-frontispiece-index" aria-label="Workshop exhibits index">
            {WORKSHOPS_DATA.map((w, idx) => (
              <button
                key={w.code}
                type="button"
                className="atlas-index-row"
                onClick={() => scrollToExhibit(idx)}
              >
                <span className="atlas-index-row__roman">{ROMAN_NUMERALS[idx]}</span>
                <span className="atlas-index-row__label">{INDEX_LABELS[idx]}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* NARROW 72px ROMAN MARGINAL INDEX + SIX ASYMMETRIC EXHIBITS */}
      <div id="main-content" className="atlas-body-layout">
        <aside className="atlas-marginal-rail" aria-label="Section scroll tracker">
          {WORKSHOPS_DATA.map((w, idx) => (
            <button
              key={w.code}
              type="button"
              className={`atlas-rail-item ${activeIndex === idx ? 'atlas-rail-item--active' : ''}`}
              onClick={() => scrollToExhibit(idx)}
              title={w.title}
            >
              <span className="atlas-rail-item__num">{ROMAN_NUMERALS[idx]}</span>
              <span className="atlas-rail-item__pip" aria-hidden="true" />
            </button>
          ))}
        </aside>

        <main className="atlas-exhibits">
          {WORKSHOPS_DATA.map((w, idx) => (
            <section
              key={w.code}
              id={`exhibit-${w.slug}`}
              data-exhibit-idx={idx}
              className="atlas-exhibit atlas-reveal"
            >
              <div className="atlas-exhibit__head">
                <div>
                  <div className="atlas-kicker">
                    <span className="atlas-kicker__dot" />
                    <span>
                      {w.plateNumber} · {w.category}
                    </span>
                  </div>
                  <h2 className="atlas-exhibit__title">{w.title}</h2>
                </div>

                <div className="atlas-exhibit__meta">
                  <div>{w.venue}</div>
                  <div>{w.schedule}</div>
                </div>
              </div>

              <div>{renderInteractiveExhibit(w)}</div>
            </section>
          ))}

          {/* SEPARATED WORKSHOP BENCH SCHEDULE (No Competitive Event Clutter) */}
          <section id="atlas-schedule" className="atlas-exhibit atlas-reveal" style={{ borderBottom: 'none' }}>
            <div className="atlas-kicker">
              <span className="atlas-kicker__dot" />
              <span>WORKSHOP BENCH &amp; LAB SCHEDULE</span>
            </div>
            <h2 className="atlas-exhibit__title" style={{ marginBottom: '1.75rem' }}>
              Confirmed Lab Directory
            </h2>

            <div className="atlas-bench-ledger">
              {WORKSHOPS_DATA.map((w) => (
                <div key={w.code} className="atlas-bench-row">
                  <span className="atlas-bench-plate">{w.plateNumber}</span>
                  <div>
                    <strong className="atlas-bench-title">{w.title}</strong>
                    <span className="atlas-bench-venue">{w.venue}</span>
                  </div>
                  <span className="atlas-bench-sched">{w.schedule}</span>
                  <button
                    type="button"
                    className="atlas-text-link"
                    onClick={() => navigate(`/workshops/${w.slug}`)}
                  >
                    <span>Brief</span>
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              ))}
            </div>

            <p className="atlas-footnote">
              Looking for academic abstract submission deadlines (20 Jan 2027) or the Incepto online screening (22 Jan 2027)?{' '}
              <button
                type="button"
                className="atlas-inline-btn"
                onClick={() => navigate('/events')}
              >
                Open The Arena Programme →
              </button>
            </p>
          </section>
        </main>
      </div>

      {/* MOBILE COMPACT BOTTOM PILL */}
      <div className="atlas-mobile-bar">
        <span className="atlas-mobile-bar__label">
          6 LABS · {WORKSHOPS_DATA[activeIndex]?.plateNumber}
        </span>
        <div className="atlas-mobile-bar__btns">
          <button
            type="button"
            className="atlas-mobile-bar__btn"
            onClick={() => document.getElementById('atlas-schedule')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Schedule
          </button>
          <button
            type="button"
            className="atlas-mobile-bar__btn atlas-mobile-bar__btn--primary"
            onClick={() => {
              setRegCode(WORKSHOPS_DATA[activeIndex].code);
              setRegOpen(true);
            }}
          >
            Register
          </button>
        </div>
      </div>

      <RegistrationDrawer
        open={regOpen}
        onClose={() => setRegOpen(false)}
        world="atlas"
        initialCode={regCode}
        options={WORKSHOPS_DATA.map((w) => ({
          code: w.code,
          title: w.title,
          meta: w.schedule,
        }))}
      />
    </div>
  );
}
