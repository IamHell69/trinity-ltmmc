import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { LANDING_SECTIONS, PORTAL_TRACKS } from '../data/trinityData';
import { SectionNavigator } from './SectionNavigator';

export function FlythroughLanding() {
  const [activeSectionId, setActiveSectionId] = useState(LANDING_SECTIONS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: 0,
      }
    );

    LANDING_SECTIONS.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 72;
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  return (
    <div className="flythrough-shell">
      <SectionNavigator
        sections={LANDING_SECTIONS}
        activeId={activeSectionId}
        onSelectSection={scrollToSection}
      />

      <main id="main-content" className="flythrough-dom-document">
        <div className="page-ribbon-column">
          {/* CHAPTER I: MONUMENTAL DASHBOARD HERO */}
          <section id="dashboard-hero" className="editorial-chapter editorial-chapter--deep">
            <div className="chapter-index">Lokmanya Tilak Municipal Medical College · Sion</div>

            <div className="hero-installation">
              <div>
                <h1 className="monumental-heading monumental-heading--gold">TRINITY</h1>
                <p className="editorial-lead">
                  Where clinical precision, surgical curiosity, and cultural vanguard converge.
                </p>
                <p className="editorial-body">
                  The flagship annual medical, academic, and cultural summit of LTMMC &amp; Sion Hospital. Scroll through the chronicle below or enter one of our core tracks.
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

          {/* CHAPTER II: ABOUT TRINITY */}
          <section id="about-trinity" className="editorial-chapter editorial-chapter--warm">
            <div className="chapter-index">About TRINITY</div>
            <h2 className="monumental-heading">The Summit</h2>

            <div className="asymmetric-split asymmetric-split--media-left">
              <div className="museum-plate-wrap">
                <img
                  src="/frames/frame_032.webp"
                  alt="Golden neural illumination unfolding from the sculptural cranium"
                  className="museum-plate-img"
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

          {/* CHAPTER III: ABOUT LTMMC */}
          <section id="about-ltmmc" className="editorial-chapter">
            <div className="chapter-index">About LTMMC · Est. 1964</div>
            <h2 className="monumental-heading monumental-heading--gold">Sion, 1964</h2>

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
                />
              </div>
            </div>
          </section>

          {/* CHAPTER IV: THREE PILLARS */}
          <section id="three-pillars" className="editorial-chapter editorial-chapter--warm">
            <div className="chapter-index">Architecture</div>
            <h2 className="monumental-heading">Three Pillars</h2>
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
            <h2 className="monumental-heading monumental-heading--gold">The Pulse</h2>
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
