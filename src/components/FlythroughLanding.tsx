import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import { ArrowUpRight } from 'lucide-react';
import { LANDING_SECTIONS, PORTAL_TRACKS } from '../data/trinityData';
import { FlythroughEngine } from '../engine/FlythroughEngine';
import { SectionNavigator } from './SectionNavigator';

export function FlythroughLanding() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<FlythroughEngine | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [is3DActive, setIs3DActive] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState(LANDING_SECTIONS[0].id);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const engine = new FlythroughEngine(host, {
      onModeChange: (active) => {
        setIs3DActive((prev) => (prev === active ? prev : active));
      },
      onActiveSectionChange: (id) => {
        setActiveSectionId((prev) => (prev === id ? prev : id));
      },
    });
    engineRef.current = engine;

    const mountTimer = window.setTimeout(() => {
      engine.mountSections(LANDING_SECTIONS);
    }, 80);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let lenisRaf = 0;

    if (!reduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      const raf = (time: number) => {
        lenis?.raf(time);
        lenisRaf = requestAnimationFrame(raf);
      };
      lenisRaf = requestAnimationFrame(raf);
    }

    const onScroll = () => {
      engine.notifyScroll(window.scrollY);
    };

    let resizeTimer = 0;
    const onResize = () => {
      engine.handleResize();
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        engine.mountSections(LANDING_SECTIONS);
      }, 220);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.clearTimeout(mountTimer);
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(lenisRaf);
      lenis?.destroy();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      engine.dispose();
      engineRef.current = null;
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -72, duration: 1.35 });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="flythrough-shell">
      <div
        ref={canvasHostRef}
        className="flythrough-webgl-canvas"
        style={{ opacity: is3DActive ? 1 : 0 }}
        aria-hidden="true"
      />

      <SectionNavigator
        sections={LANDING_SECTIONS}
        activeId={activeSectionId}
        onSelectSection={scrollToSection}
      />

      <main
        id="main-content"
        className={`flythrough-dom-document ${is3DActive ? 'flythrough-dom-document--3d-active' : ''}`}
      >
        <div className="page-ribbon-column">
          {/* CHAPTER I: MONUMENTAL DASHBOARD HERO */}
          <section id="dashboard-hero" className="editorial-chapter editorial-chapter--deep">
            <div className="chapter-index">Lokmanya Tilak Municipal Medical College · Sion</div>

            <div className="hero-installation">
              <div>
                <h1 className="monumental-heading monumental-heading--gold" data-extrude-heading>
                  TRINITY
                </h1>
                <p className="editorial-lead">
                  Where clinical precision, surgical curiosity, and cultural vanguard converge.
                </p>
                <p className="editorial-body">
                  The flagship annual medical, academic, and cultural summit of LTMMC &amp; Sion Hospital. Scroll through the architectural chronicle below or enter one of our core tracks.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '2.2rem' }}>
                  <button
                    type="button"
                    className="btn-gold"
                    onClick={() => scrollToSection('about-trinity')}
                  >
                    Read the Chronicle
                  </button>
                  <Link to="/events" className="btn-ghost">
                    Explore Events
                  </Link>
                </div>
              </div>

              <div className="museum-plate-wrap">
                <img
                  src="/frames/frame_001.webp"
                  alt="TRINITY sculptural cranium in bone, brushed steel, and golden neural pathways"
                  className="museum-plate-img museum-plate-img--tall"
                  data-elevate-plate
                />
              </div>
            </div>

            <div className="hero-portal-links">
              {PORTAL_TRACKS.map((track) => (
                <Link key={track.id} to={track.route} className="hero-portal-link">
                  <span className="hero-portal-link__title">
                    {track.title}
                    <ArrowUpRight size={16} />
                  </span>
                  <span className="hero-portal-link__meta">{track.meta}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* CHAPTER II: ABOUT TRINITY (ASYMMETRIC MEDIA LEFT) */}
          <section id="about-trinity" className="editorial-chapter editorial-chapter--warm">
            <div className="chapter-index">About TRINITY</div>
            <h2 className="monumental-heading" data-extrude-heading>
              The Summit
            </h2>

            <div className="asymmetric-split asymmetric-split--media-left">
              <div className="museum-plate-wrap">
                <img
                  src="/frames/frame_032.webp"
                  alt="Golden neural illumination unfolding from the sculptural cranium"
                  className="museum-plate-img"
                  data-elevate-plate
                />
              </div>

              <div>
                <p className="editorial-lead">
                  Three days when Mumbai’s medical community steps beyond the wards into discourse, simulation, and art.
                </p>
                <p className="editorial-body">
                  TRINITY is the premier annual inter-collegiate festival of Lokmanya Tilak Municipal Medical College, Sion. Conceived around the triad of Mind, Craft, and Expression, it gathers students and clinicians from across India for diagnostic grand rounds, hands-on trauma workshops, and the stage.
                </p>
              </div>
            </div>
          </section>

          {/* CHAPTER III: ABOUT LTMMC (MONUMENTAL HEADER + ASYMMETRIC ESSAY) */}
          <section id="about-ltmmc" className="editorial-chapter">
            <div className="chapter-index">About LTMMC · Est. 1964</div>
            <h2 className="monumental-heading monumental-heading--gold" data-extrude-heading>
              Sion, 1964
            </h2>

            <div className="asymmetric-split">
              <div>
                <p className="editorial-lead">
                  Six decades of frontline trauma care, municipal public service, and clinical scholarship.
                </p>
                <p className="editorial-body">
                  Established alongside Lokmanya Tilak Municipal General Hospital — known across Maharashtra as Sion Hospital — LTMMC stands among India’s foremost tertiary-care teaching institutions. Serving one of the highest patient volumes in Asia, its wards forge physicians defined by composure, judgment, and service.
                </p>
              </div>

              <div className="museum-plate-wrap">
                <img
                  src="/plates/ltmmc-sion.svg"
                  alt="Architectural emblem of Lokmanya Tilak Municipal Medical College and General Hospital"
                  className="museum-plate-img"
                  data-elevate-plate
                />
              </div>
            </div>
          </section>

          {/* CHAPTER IV: THREE PILLARS (UNBOXED ARCHITECTURAL TRIPTYCH) */}
          <section id="three-pillars" className="editorial-chapter editorial-chapter--warm">
            <div className="chapter-index">Architecture</div>
            <h2 className="monumental-heading" data-extrude-heading>
              Three Pillars
            </h2>
            <p className="editorial-lead">
              Every chapter of TRINITY balances operative rigor with intellectual and artistic inquiry.
            </p>

            <div className="pillars-triptych">
              <article className="pillar-column">
                <div className="pillar-column__num">I</div>
                <h3 className="pillar-column__title">Clinical Mastery</h3>
                <p className="pillar-column__copy">
                  Accredited trauma triage, microsurgical suturing, and bedside diagnostic simulation mentored by LTMMC faculty.
                </p>
              </article>
              <article className="pillar-column">
                <div className="pillar-column__num">II</div>
                <h3 className="pillar-column__title">TEDx &amp; Discourse</h3>
                <p className="pillar-column__copy">
                  Conversations on surgical systems, neuroplasticity, narrative medicine, and ethical healthcare leadership.
                </p>
              </article>
              <article className="pillar-column">
                <div className="pillar-column__num">III</div>
                <h3 className="pillar-column__title">Cultural Vanguard</h3>
                <p className="pillar-column__copy">
                  Amphitheatre concerts, theatrical ensembles, and anatomical fine arts celebrating life beyond the textbook.
                </p>
              </article>
            </div>
          </section>

          {/* CHAPTER V: HORIZON & INSTITUTIONAL SCALE */}
          <section id="institutional-horizon" className="editorial-chapter editorial-chapter--deep">
            <div className="chapter-index">Legacy &amp; Horizon</div>
            <h2 className="monumental-heading monumental-heading--gold" data-extrude-heading>
              The Pulse
            </h2>
            <p className="editorial-lead">
              Welcoming India’s next generation of physicians, researchers, and creators to Sion, Mumbai.
            </p>

            <div className="horizon-metrics">
              <div>
                <div className="horizon-metric__num">60+</div>
                <div className="horizon-metric__label">Years of LTMMC clinical heritage</div>
              </div>
              <div>
                <div className="horizon-metric__num">40+</div>
                <div className="horizon-metric__label">Events, surgical labs &amp; keynotes</div>
              </div>
              <div>
                <div className="horizon-metric__num">8,000+</div>
                <div className="horizon-metric__label">Annual inter-collegiate delegates</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '3.2rem' }}>
              <Link to="/events" className="btn-gold">
                Events
              </Link>
              <Link to="/workshops" className="btn-ghost">
                Workshops
              </Link>
              <Link to="/tedx" className="btn-ghost">
                TEDx LTMMC
              </Link>
            </div>
          </section>
        </div>
      </main>

      <footer className="trinity-footer">
        <span>TRINITY · Lokmanya Tilak Municipal Medical College, Sion, Mumbai</span>
        <span>Mind · Scalpel · Stage</span>
      </footer>
    </div>
  );
}
