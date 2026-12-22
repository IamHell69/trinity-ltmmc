import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import {
  EVENTS_DATA,
  SCHEDULE_DAYS,
  SUBMISSION_STANDARDS,
  type EventCategory,
  type EventEntry,
} from '../data/trinityData';
import { ArenaTectonics } from '../components/arena/ArenaTectonics';
import { RegistrationDrawer } from '../components/RegistrationDrawer';
import '../styles/arena.css';

gsap.registerPlugin(Flip, ScrollTrigger);

const CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Quizzes',
  'Presentations',
  'Debate & Panel',
  'Interactive & MUN',
];

export function EventsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const initialEvent =
    (slug && EVENTS_DATA.find((e) => e.slug === slug)) || EVENTS_DATA[0];

  const [selectedCat, setSelectedCat] = useState<'All' | EventCategory>('All');
  const [activeSlug, setActiveSlug] = useState<string>(initialEvent.slug);
  const [dossierExpanded, setDossierExpanded] = useState<boolean>(Boolean(slug));
  const [regOpen, setRegOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const dossierRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const shaftRef = useRef<HTMLDivElement>(null);

  const filteredEvents =
    selectedCat === 'All'
      ? EVENTS_DATA
      : EVENTS_DATA.filter((e) => e.category === selectedCat);

  const activeEvent: EventEntry =
    EVENTS_DATA.find((e) => e.slug === activeSlug) || EVENTS_DATA[0];

  // Sync URL param changes (browser back/forward or shared link)
  useEffect(() => {
    if (slug) {
      const match = EVENTS_DATA.find((e) => e.slug === slug);
      if (match) {
        setActiveSlug(match.slug);
        setDossierExpanded(true);
      }
    }
  }, [slug]);

  // Dynamic scroll reveal + Electric Cobalt directional shaft scrub
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (shaftRef.current) {
        gsap.to(shaftRef.current, {
          xPercent: -24,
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
          y: 28,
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

  // GSAP Flip transition (< 400ms) when toggling between Tectonic Stage and Alabaster Dossier
  useLayoutEffect(() => {
    if (!flipStateRef.current || !dossierRef.current) return;
    const state = flipStateRef.current;
    flipStateRef.current = null;
    Flip.from(state, {
      duration: 0.36,
      ease: 'power3.out',
      absolute: false,
      nested: true,
    });
  }, [dossierExpanded, activeSlug]);

  const selectEvent = useCallback(
    (ev: EventEntry, expandDossier = false) => {
      if (dossierRef.current) {
        flipStateRef.current = Flip.getState(dossierRef.current);
      }
      setActiveSlug(ev.slug);
      if (expandDossier) setDossierExpanded(true);
      navigate(`/events/${ev.slug}`, { replace: false });
    },
    [navigate]
  );

  const toggleDossier = useCallback(() => {
    if (dossierRef.current) {
      flipStateRef.current = Flip.getState(dossierRef.current);
    }
    setDossierExpanded((v) => !v);
  }, []);

  const scrollToProgramme = useCallback(() => {
    const el = document.getElementById('arena-programme');
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div ref={rootRef} className="arena-root">
      {/* STATE A — THE MONUMENT (IMMEDIATE ARRIVAL, ZERO LOADING GATE) */}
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
                <ArrowUpRight size={18} />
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

      {/* STATE B & C — ARCHITECTURAL SPINE + DISCIPLINE TECTONICS + ALABASTER DOSSIER */}
      <main id="main-content" className="arena-workspace">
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
                  if (first) selectEvent(first, false);
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', color: '#A3A9B8' }}>
            ACTIVE: {activeEvent.index} / 12 · {activeEvent.dayTag}
          </span>
        </div>

        <div className="arena-spine-layout">
          {/* Continuous Architectural Spine (12 Monolith Fins) */}
          <nav className="arena-spine" aria-label="Event disciplines">
            {filteredEvents.map((ev) => {
              const active = ev.slug === activeEvent.slug;
              return (
                <button
                  key={ev.code}
                  type="button"
                  className={`arena-fin ${active ? 'arena-fin--active' : ''}`}
                  onClick={() => selectEvent(ev, false)}
                >
                  <span className="arena-fin__idx">{ev.index}</span>
                  <span>
                    <span className="arena-fin__title">{ev.title}</span>
                    <span className="arena-fin__meta">
                      {ev.category} · {ev.division}
                    </span>
                  </span>
                  <span className="arena-fin__day">{ev.dayTag}</span>
                </button>
              );
            })}
          </nav>

          {/* Interactive Tectonic Stage + Expandable GSAP Flip Dossier */}
          <div ref={dossierRef} className="arena-stage-card">
            <div className="arena-tectonic-stage">
              <div className="arena-tectonic-header">
                <div>
                  <span className="arena-tectonic-code">
                    {activeEvent.code} · {activeEvent.category} · {activeEvent.venue}
                  </span>
                </div>
                <span className="arena-tectonic-code">{activeEvent.schedule}</span>
              </div>

              <div className="arena-tectonic-canvas">
                <ArenaTectonics event={activeEvent} />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                <span className="arena-tectonic-code">{activeEvent.teamSize}</span>
                <button
                  type="button"
                  className="arena-btn-primary"
                  onClick={toggleDossier}
                  aria-expanded={dossierExpanded}
                >
                  <FileText size={16} />
                  <span>{dossierExpanded ? 'Collapse Dossier' : 'Open Official Dossier'}</span>
                  {dossierExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>
            </div>

            {dossierExpanded ? (
              <div className="arena-dossier">
                <div className="arena-dossier__top">
                  <div>
                    <span className="arena-dossier__spec-lbl">
                      OFFICIAL DOSSIER · {activeEvent.code} · {activeEvent.division}
                    </span>
                    <h2 className="arena-dossier__title">{activeEvent.title}</h2>
                    <p className="arena-dossier__desc">{activeEvent.description}</p>
                  </div>
                </div>

                <div className="arena-dossier__specs">
                  <div>
                    <span className="arena-dossier__spec-lbl">Schedule</span>
                    <span className="arena-dossier__spec-val">{activeEvent.schedule}</span>
                  </div>
                  <div>
                    <span className="arena-dossier__spec-lbl">Venue</span>
                    <span className="arena-dossier__spec-val">{activeEvent.venue}</span>
                  </div>
                  <div>
                    <span className="arena-dossier__spec-lbl">Eligibility</span>
                    <span className="arena-dossier__spec-val">{activeEvent.eligibility}</span>
                  </div>
                  <div>
                    <span className="arena-dossier__spec-lbl">Entry Format</span>
                    <span className="arena-dossier__spec-val">{activeEvent.teamSize}</span>
                  </div>
                  {activeEvent.deadline && (
                    <div>
                      <span className="arena-dossier__spec-lbl">Key Deadline</span>
                      <span className="arena-dossier__spec-val" style={{ color: '#233FE8' }}>
                        {activeEvent.deadline}
                      </span>
                    </div>
                  )}
                </div>

                <div className="arena-dossier__rules">
                  <h3>Rules &amp; Regulations</h3>
                  <ul>
                    {activeEvent.rules.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>

                {activeEvent.dayOfRequirements && activeEvent.dayOfRequirements.length > 0 && (
                  <div className="arena-dossier__rules">
                    <h3>Day-of-Competition Requirements</h3>
                    <ul>
                      {activeEvent.dayOfRequirements.map((req, i) => (
                        <li key={i}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="arena-dossier__actions">
                  <button
                    type="button"
                    className="arena-btn-dossier"
                    onClick={() => setRegOpen(true)}
                  >
                    Register for {activeEvent.title}
                  </button>
                  <button
                    type="button"
                    className="arena-btn-dossier-ghost"
                    onClick={toggleDossier}
                  >
                    Return to Stage View
                  </button>
                </div>
              </div>
            ) : (
              <div className="arena-dossier arena-dossier--collapsed">
                <div>
                  <span className="arena-dossier__spec-lbl">
                    {activeEvent.code} · {activeEvent.division}
                  </span>
                  <strong style={{ fontSize: '1.15rem', display: 'block', marginTop: '0.2rem' }}>
                    {activeEvent.title} — {activeEvent.rules.length} Official Rules Ready
                  </strong>
                </div>
                <button
                  type="button"
                  className="arena-btn-dossier"
                  onClick={toggleDossier}
                >
                  Inspect Rules &amp; Register
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* DEADLINES + 3-DAY CHRONOLOGICAL PROGRAMME */}
      <section id="arena-programme" className="arena-programme arena-reveal">
        <div className="arena-eyebrow">
          <span className="arena-eyebrow__pill">SUBMISSIONS &amp; TIMETABLE</span>
          <span>4–6 FEBRUARY 2027 · LTMMC SION</span>
        </div>

        <h2
          style={{
            fontFamily: 'Barlow Condensed, sans-serif',
            fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)',
            fontWeight: 800,
            textTransform: 'uppercase',
            margin: '0 0 1.75rem 0',
            color: '#FFFFFF',
          }}
        >
          3-Day Chronological Programme
        </h2>

        <div className="deadlines-strip" style={{ borderColor: 'rgba(238,236,229,0.14)' }}>
          {SUBMISSION_STANDARDS.map((std) => (
            <div key={std.label}>
              <div className="arena-tectonic-code" style={{ color: '#A3A9B8' }}>
                {std.label}
              </div>
              <div
                style={{
                  fontFamily: 'Barlow Condensed, sans-serif',
                  fontSize: '1.85rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  margin: '0.25rem 0',
                }}
              >
                {std.value}
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#A3A9B8', lineHeight: 1.5 }}>
                {std.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="arena-programme__grid">
          {SCHEDULE_DAYS.map((slot) => (
            <div key={slot.day} className="arena-day-block">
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

      {/* MOBILE SINGLE COMPACT BOTTOM COMMAND BAR */}
      <div className="arena-mobile-bar">
        <span className="arena-mobile-bar__status">
          EVENT {activeEvent.index}/12 · {activeEvent.dayTag}
        </span>
        <div className="arena-mobile-bar__btns">
          <button
            type="button"
            className="arena-mobile-bar__btn"
            onClick={scrollToProgramme}
          >
            Index
          </button>
          <button
            type="button"
            className="arena-mobile-bar__btn arena-mobile-bar__btn--primary"
            onClick={() => setRegOpen(true)}
          >
            Register
          </button>
        </div>
      </div>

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
