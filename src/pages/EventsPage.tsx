import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Layers, X } from 'lucide-react';
import {
  EVENTS_DATA,
  SCHEDULE_DAYS,
  SUBMISSION_STANDARDS,
  type EventCategory,
  type EventEntry,
} from '../data/trinityData';
import { ArenaTectonics } from '../components/arena/ArenaTectonics';
import { RegistrationDrawer } from '../components/RegistrationDrawer';
import { formatInrFromPaise, useAvailability } from '../hooks/useAvailability';
import '../styles/arena.css';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Quizzes',
  'Presentations',
  'Debate & Panel',
  'Interactive & MUN',
];

export function EventsPage() {
  const navigate = useNavigate();
  const { byCode } = useAvailability();

  const [selectedCat, setSelectedCat] = useState<'All' | EventCategory>('All');
  const [activeSlug, setActiveSlug] = useState<string>(EVENTS_DATA[0].slug);
  const [allDrawerOpen, setAllDrawerOpen] = useState(false);
  const [regOpen, setRegOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const shaftRef = useRef<HTMLDivElement>(null);
  const rulerBtnsRef = useRef<Record<string, HTMLButtonElement | null>>({});

  const filteredEvents =
    selectedCat === 'All'
      ? EVENTS_DATA
      : EVENTS_DATA.filter((e) => e.category === selectedCat);

  const activeEvent: EventEntry =
    EVENTS_DATA.find((e) => e.slug === activeSlug) || EVENTS_DATA[0];
  const activeAvail = byCode[activeEvent.code];
  const activeIsFull = Boolean(activeAvail?.is_full);
  const activePriceLabel = formatInrFromPaise(activeAvail?.price_paise ?? 15000);
  const activeSeatLabel = activeIsFull
    ? `Event is Filled (${activeAvail?.seat_cap ?? 100}/${activeAvail?.seat_cap ?? 100})`
    : `${activeAvail?.remaining_seats ?? 100} / ${activeAvail?.seat_cap ?? 100} Seats Open`;

  // Auto-scroll active tick in mobile horizontal ruler cleanly into view
  useEffect(() => {
    const btn = rulerBtnsRef.current[activeEvent.slug];
    if (btn && window.innerWidth <= 960) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeEvent.slug]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (shaftRef.current) {
        gsap.to(shaftRef.current, {
          xPercent: -22,
          scrollTrigger: {
            trigger: '.arena-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>('.arena-reveal').forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Lock body scroll & Escape handler when All 12 Index Drawer opens
  useEffect(() => {
    if (!allDrawerOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAllDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [allDrawerOpen]);

  const scrollToProgramme = useCallback(() => {
    document.getElementById('arena-programme')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div ref={rootRef} className="arena-root">
      {/* MONUMENTAL HERO */}
      <header className="arena-hero">
        <div ref={shaftRef} className="arena-light-shaft" aria-hidden="true" />
        <div className="arena-hero__inner">
          <div className="arena-eyebrow">
            <span className="arena-eyebrow__pill">TRINITY · EVENTS</span>
            <span>LTMMC SION, MUMBAI · 4–6 FEBRUARY 2027</span>
          </div>

          <h1 className="arena-monument-title">
            THE ARENA
            <span className="arena-monument-title__sub">TWELVE DISCIPLINES</span>
          </h1>

          <div className="arena-hero__row">
            <p className="arena-hero__lead">
              Twelve competitive clinical, research, debate, and diagnostic formats across the LTMMC Auditorium and PLT.
            </p>
            <div className="arena-hero__actions">
              <button
                type="button"
                className="arena-btn-primary"
                onClick={() => setRegOpen(true)}
              >
                Register Delegate
                <ArrowUpRight size={17} />
              </button>
              <button
                type="button"
                className="arena-btn-secondary"
                onClick={scrollToProgramme}
              >
                3-Day Schedule
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* FULL-BLEED 100vw 5-LAYER ARCHITECTURAL STAGE + TRANSLUCENT MONOLITH RULER */}
      <main id="main-content" className="arena-spatial-band">
        <div className="arena-controls-wrap">
          <div className="arena-filter-bar">
            <div className="arena-tabs" role="tablist" aria-label="Filter disciplines">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCat === cat}
                  className={`arena-tab ${selectedCat === cat ? 'arena-tab--active' : ''}`}
                  onClick={() => {
                    setSelectedCat(cat);
                    const first =
                      cat === 'All'
                        ? EVENTS_DATA[0]
                        : EVENTS_DATA.find((e) => e.category === cat);
                    if (first) setActiveSlug(first.slug);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="arena-all-index-btn"
              onClick={() => setAllDrawerOpen(true)}
            >
              <Layers size={14} />
              <span>All 12 Disciplines</span>
            </button>
          </div>

          {/* Translucent Monolith Ruler (01–12 Architectural Numbered Ticks) */}
          <nav className="arena-ruler" aria-label="Select event monolith">
            {filteredEvents.map((ev) => {
              const isActive = ev.slug === activeEvent.slug;
              return (
                <button
                  key={ev.code}
                  ref={(el) => {
                    rulerBtnsRef.current[ev.slug] = el;
                  }}
                  type="button"
                  className={`arena-ruler__tick ${isActive ? 'arena-ruler__tick--active' : ''}`}
                  onClick={() => setActiveSlug(ev.slug)}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <span className="arena-ruler__num">{ev.index}</span>
                  <span className="arena-ruler__name">{ev.title.split('—')[0].trim()}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* 5-Layer Borderless Stage Canvas */}
        <section className="arena-stage-fullbleed" aria-live="polite">
          {/* Layer 04: Directional Cobalt Volumetric Beam */}
          <div className="arena-stage-beam" aria-hidden="true" />
          {/* Layer 01 & 02: Ground Horizon Coordinate & Cast Contact Shadow */}
          <div className="arena-stage-horizon" aria-hidden="true" />

          <div className="arena-stage-grid">
            {/* Layer 05: Unboxed Editorial Foreground */}
            <div className="arena-stage-editorial">
              <div className="arena-stage-meta">
                <span>DISCIPLINE {activeEvent.index} / 12</span>
                <span>·</span>
                <span>{activeEvent.category}</span>
                <span>·</span>
                <span>{activeEvent.dayTag}</span>
              </div>

              <h2 className="arena-stage-title">{activeEvent.title}</h2>
              <p className="arena-stage-desc">{activeEvent.description}</p>

              <dl className="arena-stage-specs">
                <div>
                  <dt>Venue</dt>
                  <dd>{activeEvent.venue}</dd>
                </div>
                <div>
                  <dt>Schedule</dt>
                  <dd>{activeEvent.schedule}</dd>
                </div>
                <div>
                  <dt>Fee &amp; Seats</dt>
                  <dd className={activeIsFull ? 'seat-badge--full' : undefined}>
                    {activePriceLabel} · {activeSeatLabel}
                  </dd>
                </div>
              </dl>

              <div className="arena-stage-actions">
                <Link
                  to={`/events/${activeEvent.slug}`}
                  className="arena-btn-primary"
                >
                  <span>View Event</span>
                  <ArrowRight size={16} />
                </Link>
                <button
                  type="button"
                  className="arena-btn-subtle"
                  onClick={() => setRegOpen(true)}
                >
                  {activeIsFull ? 'Event is Filled · Other Events' : `Register · ${activePriceLabel}`}
                </button>
              </div>
            </div>

            {/* Layer 03: Heavy Sculptural Monument */}
            <div className="arena-stage-sculpture">
              <ArenaTectonics event={activeEvent} />
            </div>
          </div>
        </section>
      </main>

      {/* HAIRLINE ARCHITECTURAL 3-DAY CHRONOLOGICAL PROGRAMME */}
      <section id="arena-programme" className="arena-programme arena-reveal">
        <div className="arena-eyebrow">
          <span className="arena-eyebrow__pill">SUBMISSIONS &amp; TIMETABLE</span>
          <span>4–6 FEBRUARY 2027 · LTMMC SION</span>
        </div>

        <h2 className="arena-programme__heading">3-Day Chronological Programme</h2>

        <div className="deadlines-strip arena-deadlines-hairline">
          {SUBMISSION_STANDARDS.map((std) => (
            <div key={std.label}>
              <div className="arena-tectonic-code" style={{ color: '#A3A9B8' }}>
                {std.label}
              </div>
              <div className="arena-deadline-val">{std.value}</div>
              <p className="arena-deadline-detail">{std.detail}</p>
            </div>
          ))}
        </div>

        <div className="arena-programme__grid">
          {SCHEDULE_DAYS.map((slot) => (
            <div key={slot.day} className="arena-day-column">
              <div className="arena-day-block__head">
                <span className="arena-day-block__title">{slot.day}</span>
                <span className="arena-day-block__date">{slot.date}</span>
              </div>

              <div className="arena-day-venue">Auditorium</div>
              <ul className="arena-day-slots">
                {slot.audi.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>

              <div className="arena-day-venue">PLT</div>
              <ul className="arena-day-slots">
                {slot.plt.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>

              {slot.extra && slot.extra.length > 0 && (
                <>
                  <div className="arena-day-venue">Exhibition Venue</div>
                  <ul className="arena-day-slots">
                    {slot.extra.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ALL 12 DISCIPLINES SLIDE-OVER INDEX DRAWER */}
      {allDrawerOpen && (
        <div
          className="arena-index-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="All 12 Disciplines Index"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAllDrawerOpen(false);
          }}
        >
          <aside className="arena-index-drawer">
            <div className="arena-index-drawer__head">
              <div>
                <span className="arena-tectonic-code">TRINITY · THE ARENA</span>
                <h3>All 12 Disciplines</h3>
              </div>
              <button
                type="button"
                className="reg-drawer__close"
                onClick={() => setAllDrawerOpen(false)}
                aria-label="Close disciplines index"
              >
                <X size={18} />
              </button>
            </div>
            <div className="arena-index-list">
              {EVENTS_DATA.map((ev) => (
                <div key={ev.code} className="arena-index-item">
                  <button
                    type="button"
                    className={`arena-index-select ${ev.slug === activeEvent.slug ? 'arena-index-select--active' : ''}`}
                    onClick={() => {
                      setActiveSlug(ev.slug);
                      setAllDrawerOpen(false);
                    }}
                  >
                    <span className="arena-index-num">{ev.index}</span>
                    <span>
                      <strong>{ev.title}</strong>
                      <span>
                        {ev.category} · {ev.dayTag}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="arena-index-open"
                    onClick={() => {
                      setAllDrawerOpen(false);
                      navigate(`/events/${ev.slug}`);
                    }}
                  >
                    Dossier →
                  </button>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      <RegistrationDrawer
        open={regOpen}
        onClose={() => setRegOpen(false)}
        world="arena"
        initialCode={activeEvent.code}
        options={EVENTS_DATA.map((e) => ({
          code: e.code,
          title: e.title,
          meta: e.schedule,
        }))}
      />
    </div>
  );
}
