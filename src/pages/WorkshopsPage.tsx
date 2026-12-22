import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import {
  SCHEDULE_DAYS,
  SUBMISSION_STANDARDS,
  WORKSHOPS_DATA,
} from '../data/trinityData';
import {
  AtlsExhibitVisual,
  EcgExhibitVisual,
  EfastExhibitVisual,
  EscapeFolioVisual,
  ManuscriptFlipVisual,
  SuturingExhibitVisual,
} from '../components/atlas/AtlasExhibits';
import { RegistrationDrawer } from '../components/RegistrationDrawer';
import '../styles/atlas.css';

gsap.registerPlugin(ScrollTrigger);

const PIN_POSITIONS = [
  { x: 50, y: 26, label: 'I' },
  { x: 35, y: 42, label: 'II' },
  { x: 54, y: 49, label: 'III' },
  { x: 66, y: 58, label: 'IV' },
  { x: 42, y: 69, label: 'V' },
  { x: 52, y: 81, label: 'VI' },
];

export function WorkshopsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const [activeIndex, setActiveIndex] = useState(0);
  const [regOpen, setRegOpen] = useState(false);
  const [regCode, setRegCode] = useState(WORKSHOPS_DATA[0].code);

  const rootRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const scrollToExhibit = useCallback(
    (idx: number) => {
      const target = WORKSHOPS_DATA[idx];
      if (!target) return;
      const el = document.getElementById(`exhibit-${target.slug}`);
      el?.scrollIntoView({ behavior: 'smooth' });
      navigate(`/workshops/${target.slug}`, { replace: true });
    },
    [navigate]
  );

  useEffect(() => {
    if (slug) {
      const idx = WORKSHOPS_DATA.findIndex((w) => w.slug === slug);
      if (idx >= 0) {
        setActiveIndex(idx);
        const el = document.getElementById(`exhibit-${slug}`);
        if (el) {
          window.setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
        }
      }
    }
  }, [slug]);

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

      // Signature "Annotation Detachment" on Frontispiece scroll
      const validPins = pinRefs.current.filter(Boolean);
      if (validPins.length > 0) {
        gsap.to(validPins, {
          x: -90,
          y: (i) => i * 18,
          opacity: 0,
          stagger: 0.04,
          scrollTrigger: {
            trigger: '.atlas-frontispiece',
            start: 'center center',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>('.atlas-reveal').forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.55,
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

  const renderInteractiveExhibit = (slugKey: string) => {
    switch (slugKey) {
      case 'code-red-atls':
        return <AtlsExhibitVisual />;
      case 'microsurgical-suturing':
        return <SuturingExhibitVisual />;
      case 'ecg-arrhythmia-mastery':
        return <EcgExhibitVisual />;
      case 'efast-ultrasound':
        return <EfastExhibitVisual />;
      case 'medical-escape-room':
        return <EscapeFolioVisual />;
      case 'abstract-prep-clinic':
        return <ManuscriptFlipVisual />;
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

        <div className="atlas-plate-stage">
          <img
            src="/atlas/frontispiece-plate.webp"
            alt="Museum engraving of thoracic ribcage, heart, and cervical spine"
            className="atlas-plate-img"
          />
          {PIN_POSITIONS.map((pin, idx) => (
            <button
              key={pin.label}
              ref={(el) => {
                pinRefs.current[idx] = el;
              }}
              type="button"
              className="atlas-pin"
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              onClick={() => scrollToExhibit(idx)}
              aria-label={`Jump to ${WORKSHOPS_DATA[idx].title}`}
            >
              {pin.label}
            </button>
          ))}
        </div>
      </header>

      {/* MARGINAL INDEX RAIL + SIX INTERACTIVE EXHIBITS */}
      <div id="main-content" className="atlas-body-layout">
        <aside className="atlas-marginal-rail" aria-label="Workshop exhibits index">
          {WORKSHOPS_DATA.map((w, idx) => (
            <button
              key={w.code}
              type="button"
              className={`atlas-rail-item ${activeIndex === idx ? 'atlas-rail-item--active' : ''}`}
              onClick={() => scrollToExhibit(idx)}
            >
              <span className="atlas-rail-item__num">{PIN_POSITIONS[idx].label}</span>
              <span className="atlas-rail-item__title">{w.title}</span>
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

              <div className="atlas-exhibit__grid">
                <div>
                  <p className="atlas-exhibit__copy">{w.description}</p>
                  <ul className="atlas-exhibit__points">
                    {w.highlights.map((hl) => (
                      <li key={hl}>{hl}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="atlas-btn-primary"
                    onClick={() => {
                      setRegCode(w.code);
                      setRegOpen(true);
                    }}
                  >
                    Register for {w.code}
                  </button>
                </div>

                <div>{renderInteractiveExhibit(w.slug)}</div>
              </div>
            </section>
          ))}

          {/* SUBMISSION STANDARDS & 3-DAY SCHEDULE SUMMARY */}
          <section id="atlas-schedule" className="atlas-exhibit atlas-reveal" style={{ borderBottom: 'none' }}>
            <div className="atlas-kicker">
              <span className="atlas-kicker__dot" />
              <span>ACADEMIC STANDARDS &amp; MASTER TIMETABLE</span>
            </div>
            <h2 className="atlas-exhibit__title" style={{ marginBottom: '2rem' }}>
              Submission &amp; Lab Schedule
            </h2>

            <div className="deadlines-strip" style={{ borderColor: '#D9DFDC' }}>
              {SUBMISSION_STANDARDS.map((std) => (
                <div key={std.label}>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.7rem', color: '#E65B3C', textTransform: 'uppercase' }}>
                    {std.label}
                  </div>
                  <div style={{ fontFamily: 'Cormorant Garamond, Georgia, serif', fontSize: '1.65rem', fontWeight: 600, color: '#173C36', margin: '0.25rem 0' }}>
                    {std.value}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: '#36413D' }}>{std.detail}</p>
                </div>
              ))}
            </div>

            <div className="schedule-grid">
              {SCHEDULE_DAYS.map((slot) => (
                <div
                  key={slot.day}
                  style={{
                    padding: '1.35rem',
                    background: '#EAE9E1',
                    borderTop: '2px solid #173C36',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.9rem', borderBottom: '1px solid #C9D2CE', paddingBottom: '0.5rem' }}>
                    <strong style={{ fontFamily: 'Cormorant Garamond, Georgia, serif', fontSize: '1.35rem', color: '#173C36' }}>
                      {slot.day}
                    </strong>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.74rem', color: '#4F635E' }}>
                      {slot.date}
                    </span>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.86rem', color: '#202522', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {slot.audi.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                    {slot.plt.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                    {slot.extra?.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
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
