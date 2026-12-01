import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { TEDX_CONFIG } from '../data/tedxConfig';
import { TedxScene3D, type TedxScrollState } from '../components/tedx/TedxScene3D';
import { TedxXNavigator } from '../components/tedx/TedxXNavigator';
import '../styles/tedx.css';

gsap.registerPlugin(ScrollTrigger);

export function TedxPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const scrollStateRef = useRef<TedxScrollState>({ progress: 0, settled: 0 });
  const inactivityTimerRef = useRef<number | null>(null);

  const [activeSectionIdx, setActiveSectionIdx] = useState(0);

  // Refs for GSAP-scrubbed DOM choreography
  const arrivalIdRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const xWipeRef = useRef<HTMLDivElement>(null);

  const ideaLine1Ref = useRef<HTMLSpanElement>(null);
  const ideaLine2Ref = useRef<HTMLSpanElement>(null);
  const ideaLine3Ref = useRef<HTMLSpanElement>(null);
  const ideaPunchRef = useRef<HTMLDivElement>(null);
  const ideaSubRef = useRef<HTMLParagraphElement>(null);

  const editionMaskRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const voicesTrackRef = useRef<HTMLDivElement>(null);
  const stageCtaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    const lenis = new Lenis({
      duration: reducedMotion ? 0.01 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reducedMotion,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    // 3,000ms inactivity settle behavior matching TRINITY landing page
    let settleTween: gsap.core.Tween | null = null;
    const triggerInactivityTimer = () => {
      if (settleTween) {
        settleTween.kill();
        settleTween = null;
      }
      if (scrollStateRef.current.settled > 0) {
        gsap.to(scrollStateRef.current, {
          settled: 0,
          duration: 0.55,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
      if (inactivityTimerRef.current !== null) {
        window.clearTimeout(inactivityTimerRef.current);
      }
      inactivityTimerRef.current = window.setTimeout(() => {
        settleTween = gsap.to(scrollStateRef.current, {
          settled: 1,
          duration: 0.95,
          ease: 'power3.inOut',
        });
      }, 3000);
    };

    const onNativeScroll = () => {
      triggerInactivityTimer();
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    const ctx = gsap.context(() => {
      // Master scroll progress tracker across the entire page
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
        },
      });

      // Active section tracking for X-motif navigator
      TEDX_CONFIG.sections.forEach((sec, idx) => {
        const el = document.getElementById(sec.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setActiveSectionIdx(idx),
          onEnterBack: () => setActiveSectionIdx(idx),
        });
      });

      if (reducedMotion) {
        scrollStateRef.current.settled = 1;
        return;
      }

      // 01 — The Arrival choreography
      const tlArrival = gsap.timeline({
        scrollTrigger: {
          trigger: '#tedx-arrival',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
        },
      });

      if (scrollCueRef.current) {
        tlArrival.to(scrollCueRef.current, { opacity: 0, duration: 0.2 }, 0);
      }
      if (arrivalIdRef.current) {
        tlArrival.to(
          arrivalIdRef.current,
          { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' },
          0.18
        );
        tlArrival.to(
          arrivalIdRef.current,
          { opacity: 0, y: -24, duration: 0.16 },
          0.8
        );
      }
      if (xWipeRef.current) {
        tlArrival.to(xWipeRef.current, { opacity: 1, scale: 1.15, duration: 0.22 }, 0.72);
        tlArrival.to(xWipeRef.current, { opacity: 0, scale: 1.65, duration: 0.18 }, 0.9);
      }

      // 02 — The Idea: Fragmented spatial planes align into crisp typographic lockup
      const spreadX = isMobile ? 48 : 180;
      const spreadY = isMobile ? 28 : 54;

      if (ideaLine1Ref.current && ideaLine2Ref.current && ideaLine3Ref.current) {
        gsap.set(ideaLine1Ref.current, { x: -spreadX, y: -spreadY, z: 140, opacity: 0.25 });
        gsap.set(ideaLine2Ref.current, { x: spreadX * 1.1, y: 0, z: -180, opacity: 0.25 });
        gsap.set(ideaLine3Ref.current, { x: -spreadX * 0.7, y: spreadY, z: 90, opacity: 0.25 });

        const tlIdea = gsap.timeline({
          scrollTrigger: {
            trigger: '#tedx-idea',
            start: 'top 65%',
            end: 'bottom 85%',
            scrub: 0.85,
          },
        });

        tlIdea
          .to(
            [ideaLine1Ref.current, ideaLine2Ref.current, ideaLine3Ref.current],
            {
              x: 0,
              y: 0,
              z: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.06,
              ease: 'power3.out',
            },
            0
          )
          .to(ideaPunchRef.current, { opacity: 1, y: 0, duration: 0.3 }, 0.45)
          .to(ideaSubRef.current, { opacity: 1, duration: 0.3 }, 0.55);
      }

      // 03 — The Inaugural Edition: Progressive mask line reveals as 01 orbits
      const validMasks = editionMaskRefs.current.filter(Boolean);
      if (validMasks.length > 0) {
        gsap.to(validMasks, {
          y: '0%',
          stagger: 0.14,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#tedx-edition',
            start: 'top 55%',
            end: 'center center',
            scrub: 0.7,
          },
        });
      }

      // 04 — The Voices: Horizontal scroll track when speakers are announced
      if (TEDX_CONFIG.speakersAnnounced && voicesTrackRef.current) {
        const track = voicesTrackRef.current;
        const dist = Math.max(0, track.scrollWidth - window.innerWidth + 160);
        if (dist > 0) {
          gsap.to(track, {
            x: -dist,
            ease: 'none',
            scrollTrigger: {
              trigger: '#tedx-voices',
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.9,
            },
          });
        }
      }

      // 05 — The Stage: Final CTA appears after spotlight illuminates the red circular platform
      if (stageCtaRef.current) {
        gsap.to(stageCtaRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#tedx-stage',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.7,
          },
        });
      }
    }, root);

    return () => {
      window.removeEventListener('scroll', onNativeScroll);
      if (inactivityTimerRef.current !== null) {
        window.clearTimeout(inactivityTimerRef.current);
      }
      settleTween?.kill();
      ctx.revert();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const jumpToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.25 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div ref={rootRef} className="tedx-root">
      {/* Persistent Single R3F Canvas for all 5 TEDx Spatial Chapters */}
      <TedxScene3D scrollStateRef={scrollStateRef} />

      {/* Recurring X-Motif Minimal Floating Chapter Indicator */}
      <TedxXNavigator
        sections={TEDX_CONFIG.sections}
        activeIndex={activeSectionIdx}
        onSelect={jumpToSection}
      />

      <main id="main-content" className="tedx-scroll-content">
        {/* SECTION 01 — THE ARRIVAL */}
        <section id="tedx-arrival" className="tedx-section tedx-arrival">
          <div className="tedx-sticky">
            <div ref={scrollCueRef} className="tedx-scroll-cue">
              Scroll to Reveal
            </div>

            <div ref={arrivalIdRef} className="tedx-arrival__identity">
              <h1 className="tedx-wordmark">
                TED<span className="tedx-wordmark__x">x</span>LTMMC
              </h1>
              <p className="tedx-tagline">
                x = independently organized TED event · {TEDX_CONFIG.editionTitle}
              </p>
              <div className="tedx-meta-line">
                <span>Edition {TEDX_CONFIG.editionNumber}</span>
                <span>{TEDX_CONFIG.dateStatus}</span>
                <span>{TEDX_CONFIG.venue}</span>
              </div>
            </div>

            <div ref={xWipeRef} className="tedx-x-wipe" aria-hidden="true">
              <span className="tedx-x-wipe__arm tedx-x-wipe__arm--a" />
              <span className="tedx-x-wipe__arm tedx-x-wipe__arm--b" />
            </div>
          </div>
        </section>

        {/* SECTION 02 — THE IDEA */}
        <section id="tedx-idea" className="tedx-section tedx-idea">
          <div className="tedx-sticky tedx-idea__stage">
            <div className="tedx-idea__lines">
              <span ref={ideaLine1Ref} className="tedx-idea__line">
                Ideas don’t
              </span>
              <span ref={ideaLine2Ref} className="tedx-idea__line">
                change the world.
              </span>
              <span ref={ideaLine3Ref} className="tedx-idea__line">
                People do.
              </span>
            </div>

            <div ref={ideaPunchRef} className="tedx-idea__punch">
              THE POWER OF AN IDEA.
            </div>
            <p ref={ideaSubRef} className="tedx-idea__sub">
              Born inside Lokmanya Tilak Municipal Medical College, TEDxLTMMC brings thinkers, clinicians, and creators onto one stage where a single unfiltered idea reshapes how we heal, build, and live.
            </p>
          </div>
        </section>

        {/* SECTION 03 — THE INAUGURAL EDITION */}
        <section id="tedx-edition" className="tedx-section tedx-edition">
          <div className="tedx-sticky tedx-edition__stage">
            <div className="tedx-edition__copy">
              <div className="tedx-kicker-red">
                Edition {TEDX_CONFIG.editionNumber} · {TEDX_CONFIG.editionTitle}
              </div>
              <h2 className="tedx-section-title">
                <span className="tedx-mask-line">
                  <span
                    ref={(el) => {
                      editionMaskRefs.current[0] = el;
                    }}
                    className="tedx-mask-inner"
                  >
                    The First X
                  </span>
                </span>
                <span className="tedx-mask-line">
                  <span
                    ref={(el) => {
                      editionMaskRefs.current[1] = el;
                    }}
                    className="tedx-mask-inner"
                  >
                    at LTMMC.
                  </span>
                </span>
              </h2>
              <div className="tedx-mask-line">
                <span
                  ref={(el) => {
                    editionMaskRefs.current[2] = el;
                  }}
                  className="tedx-mask-inner tedx-body-copy"
                >
                  Every institution carries stories that outgrow its lecture halls. Edition 01 establishes an inaugural independent forum in Sion—uniting medicine, science, ethics, and human narrative under one roof for the very first time.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 04 — THE VOICES */}
        <section id="tedx-voices" className="tedx-section tedx-voices">
          <div className="tedx-sticky tedx-voices__stage">
            {!TEDX_CONFIG.speakersAnnounced || TEDX_CONFIG.speakers.length === 0 ? (
              <div className="tedx-voices__announcement">
                <div className="tedx-kicker-red">04 · The Voices</div>
                <h2 className="tedx-section-title">
                  Speaker Lineup
                  <br />
                  Forthcoming.
                </h2>
                <p className="tedx-body-copy">
                  Our inaugural speaker roster is currently being curated across surgery, neuroscience, medical humanities, and creative leadership. Confirmed speakers and talk titles will be unveiled here shortly.
                </p>
              </div>
            ) : (
              <div className="tedx-voices__track-wrap">
                <div className="tedx-kicker-red" style={{ marginBottom: '2rem' }}>
                  04 · The Voices
                </div>
                <div ref={voicesTrackRef} className="tedx-voices__track">
                  {TEDX_CONFIG.speakers.map((sp) => (
                    <article key={sp.id} className="tedx-speaker-item">
                      <img
                        src={sp.imageUrl}
                        alt={sp.name}
                        className="tedx-speaker-portrait"
                      />
                      <h3 className="tedx-speaker-name">{sp.name}</h3>
                      <p className="tedx-speaker-role">{sp.designation}</p>
                      <p className="tedx-speaker-talk">{sp.talkTitle}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 05 — THE STAGE */}
        <section id="tedx-stage" className="tedx-section tedx-stage-sec">
          <div className="tedx-sticky tedx-stage-sec__sticky">
            <div ref={stageCtaRef} className="tedx-stage-cta">
              <h2 className="tedx-stage-headline">Take your seat.</h2>
              <p className="tedx-stage-sub">Be part of the beginning.</p>
              <div className="tedx-reg-badge">
                <span className="tedx-reg-badge__x">X</span>
                <span>{TEDX_CONFIG.registrationStatus}</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="tedx-footer-bar">
        <span>
          {TEDX_CONFIG.eventName} · {TEDX_CONFIG.hostInstitution}
        </span>
        <Link to="/">← Return to TRINITY Dashboard</Link>
      </footer>
    </div>
  );
}
