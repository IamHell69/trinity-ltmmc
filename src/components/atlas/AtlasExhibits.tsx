import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ArrowUpRight } from 'lucide-react';
import type { WorkshopEntry } from '../../data/trinityData';
import { ATLS_LANDMARKS } from '../../data/atlsLandmarks';

gsap.registerPlugin(Flip);

/* ======================================================
   EXHIBIT I — CODE RED: ATLS (Museum Copperplate Plates A–D Registered + E Full-Body Exposure)
   ====================================================== */
type AtlsStepKey = 'A' | 'B' | 'C' | 'D' | 'E';

interface AtlsStepSpec {
  key: AtlsStepKey;
  plateSrc: string;
  plateAlt: string;
  anchorX: number;
  anchorY: number;
  badgeX: number;
  badgeY: number;
  zone: string;
  title: string;
  detail: string;
}

const PCT_CX = (ATLS_LANDMARKS.overall.cx / 1536) * 100; // 50%

const ATLS_STEPS: AtlsStepSpec[] = [
  {
    key: 'A',
    plateSrc: '/atlas/atls-airway.webp',
    plateAlt: 'Copperplate anatomical engraving isolating nasopharynx, larynx, ringed trachea, bronchi, and C-spine alignment',
    anchorX: PCT_CX,
    anchorY: (((ATLS_LANDMARKS.neck.minY + ATLS_LANDMARKS.neck.maxY) / 2) / 2048) * 100,
    badgeX: 12,
    badgeY: 26,
    zone: 'Airway & Cervical Protection',
    title: 'Airway & C-Spine',
    detail: 'Assess airway patency, clear secretions, apply jaw-thrust where indicated, and maintain inline cervical spine protection.',
  },
  {
    key: 'B',
    plateSrc: '/atlas/atls-breathing.webp',
    plateAlt: 'Copperplate anatomical engraving isolating right and left pulmonary lobes, fissures, bronchial tree, and diaphragm behind the ribcage',
    anchorX: ((ATLS_LANDMARKS.overall.cx + 135) / 1536) * 100,
    anchorY: (835 / 2048) * 100,
    badgeX: 88,
    badgeY: 38,
    zone: 'Thoracic Ventilation & Oxygenation',
    title: 'Breathing & Ventilation',
    detail: 'Evaluate bilateral chest rise, air entry, and oxygenation; treat immediate life-threatening thoracic pathology without delay.',
  },
  {
    key: 'C',
    plateSrc: '/atlas/atls-circulation.webp',
    plateAlt: 'Copperplate anatomical engraving isolating the heart, coronary vessels, aortic arch, brachial, renal, and iliac-femoral arterial trees',
    anchorX: ((ATLS_LANDMARKS.overall.cx + 18) / 1536) * 100,
    anchorY: (900 / 2048) * 100,
    badgeX: 12,
    badgeY: 50,
    zone: 'Perfusion & Haemorrhage Control',
    title: 'Circulation & Haemorrhage',
    detail: 'Identify external or internal bleeding sources, establish vascular access, apply pelvic stabilisation where indicated, and guide balanced resuscitation.',
  },
  {
    key: 'D',
    plateSrc: '/atlas/atls-disability.webp',
    plateAlt: 'Copperplate anatomical engraving exposing coronal cerebrum, ventricles, brainstem, spinal cord, brachial plexus, and nerve roots',
    anchorX: PCT_CX,
    anchorY: (((ATLS_LANDMARKS.cranial.minY + ATLS_LANDMARKS.cranial.maxY) / 2) / 2048) * 100,
    badgeX: 88,
    badgeY: 16,
    zone: 'Baseline Neurological Evaluation',
    title: 'Disability',
    detail: 'Record Glasgow Coma Scale, pupillary size and light reactivity, lateralising signs, and blood glucose to screen reversible neuro deterioration.',
  },
  {
    key: 'E',
    plateSrc: '/atlas/atls-exposure.webp',
    plateAlt: 'Full-body anterior orthographic copperplate anatomical specimen for systematic exposure and hypothermia prevention',
    anchorX: PCT_CX,
    anchorY: (1240 / 2048) * 100,
    badgeX: 88,
    badgeY: 74,
    zone: 'Systematic Whole-Body Inspection',
    title: 'Exposure & Environment',
    detail: 'Undress systematically for complete head-to-toe assessment following workshop-faculty protocol while actively preventing hypothermia.',
  },
];

export function AtlsExhibitComposition({
  workshop,
  onRegister,
  hideDetailLink = false,
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
  hideDetailLink?: boolean;
}) {
  const [activeKey, setActiveKey] = useState<AtlsStepKey>('A');
  const [inViewport, setInViewport] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const active = ATLS_STEPS.find((s) => s.key === activeKey) || ATLS_STEPS[0];

  return (
    <div className="atlas-comp-atls">
      <div className="atlas-atls-plate-col">
        <div ref={stageRef} className="atls-plate-stage atls-plate-stage--locked">
          {/* Museum-grade Copperplate Layers A–D (pixel-registered 1536x2048) & E (full-body) */}
          {ATLS_STEPS.map((st) => {
            const isAct = st.key === activeKey;
            return (
              <img
                key={st.key}
                src={st.plateSrc}
                alt={st.plateAlt}
                width={1536}
                height={2048}
                className={`atls-raster-layer ${isAct ? 'atls-raster-layer--full' : 'atls-raster-layer--hidden'} ${
                  isAct && (st.key === 'B' || st.key === 'C') && inViewport ? 'atls-raster-layer--vital' : ''
                }`}
              />
            );
          })}

          {/* Subtle Vermilion Survey Leader Anchors */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="atls-leaders-svg"
            aria-hidden="true"
          >
            {ATLS_STEPS.map((st) => {
              const isAct = st.key === activeKey;
              return (
                <line
                  key={st.key}
                  x1={st.anchorX}
                  y1={st.anchorY}
                  x2={st.badgeX}
                  y2={st.badgeY}
                  stroke={isAct ? '#E65B3C' : 'rgba(230, 91, 60, 0.22)'}
                  strokeWidth={isAct ? '0.38' : '0.22'}
                  strokeDasharray={isAct ? undefined : '1 1.2'}
                />
              );
            })}
          </svg>

          {ATLS_STEPS.map((st) => {
            const isAct = st.key === activeKey;
            return (
              <button
                key={st.key}
                type="button"
                className={`atls-leader-pin ${isAct ? 'atls-leader-pin--active' : ''}`}
                style={{ left: `${st.badgeX}%`, top: `${st.badgeY}%` }}
                onClick={() => setActiveKey(st.key)}
                aria-pressed={isAct}
                aria-label={`${st.key}: ${st.title}`}
              >
                {st.key}
              </button>
            );
          })}
        </div>
        <span className="atlas-plate-caption">
          SCHEMATIC DEMONSTRATION · SELECT PRIMARY SURVEY PLATE A–E
        </span>
      </div>

      <div className="atlas-atls-copy">
        <span className="atlas-schematic-tag">Schematic Demonstration · Primary Trauma Survey</span>
        <p className="atlas-exhibit__copy">{workshop.description}</p>

        {/* Keyboard-friendly Synchronized Stepper Selector (Desktop & Mobile) */}
        <div className="atlas-preset-row" role="tablist" aria-label="ATLS A to E sequence" style={{ marginBottom: '1.15rem' }}>
          {ATLS_STEPS.map((st) => (
            <button
              key={st.key}
              type="button"
              role="tab"
              aria-selected={activeKey === st.key}
              className={`atlas-preset-pill ${activeKey === st.key ? 'atlas-preset-pill--active' : ''}`}
              onClick={() => setActiveKey(st.key)}
            >
              {st.key} · {st.title.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="atls-active-callout">
          <div className="atls-active-callout__kicker">
            {active.key} · {active.zone}
          </div>
          <strong className="atls-active-callout__title">{active.title}</strong>
          <p className="atls-active-callout__text">{active.detail}</p>
        </div>

        <ul className="atlas-exhibit__points">
          {workshop.highlights.map((hl) => (
            <li key={hl}>{hl}</li>
          ))}
        </ul>

        <div className="atlas-exhibit__cta-row">
          <button type="button" className="atlas-btn-primary" onClick={onRegister}>
            Register for Workshop
          </button>
          {!hideDetailLink && (
            <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
              <span>View Full Brief</span>
              <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT II — MICROSURGICAL SUTURING (Wide Macro Horizontal Seam)
   ====================================================== */
export function SuturingExhibitComposition({
  workshop,
  onRegister,
  hideDetailLink = false,
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
  hideDetailLink?: boolean;
}) {
  const [tension, setTension] = useState(0.26);
  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef(false);

  const updateFromPointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const norm = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    setTension(norm);
  };

  const gap = (1 - tension) * 68;
  const leftEdge = 360 - gap;
  const rightEdge = 360 + gap;
  const sag = (1 - tension) * 34;

  return (
    <div className="atlas-comp-suture">
      <div className="suture-stage-wide">
        <div className="suture-stage-top">
          <span className="atlas-schematic-tag">Schematic Demonstration · Macro Dermal Closure</span>
          <span className="suture-tension-readout">
            TENSION {Math.round(tension * 100)}%
          </span>
        </div>

        <svg
          ref={svgRef}
          viewBox="0 0 720 190"
          className="suture-svg"
          role="slider"
          aria-label="Suture tension control"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(tension * 100)}
          onPointerDown={(e) => {
            draggingRef.current = true;
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
            updateFromPointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) updateFromPointer(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
        >
          {/* Left & Right Tissue Lips Deforming with Tension */}
          <path
            d={`M 0 18 L ${leftEdge} 18 Q ${leftEdge - 10 + tension * 8} 95 ${leftEdge} 172 L 0 172 Z`}
            fill="#E7DCD2"
            stroke="#173C36"
            strokeWidth="1.5"
          />
          <path
            d={`M 720 18 L ${rightEdge} 18 Q ${rightEdge + 10 - tension * 8} 95 ${rightEdge} 172 L 720 172 Z`}
            fill="#E7DCD2"
            stroke="#173C36"
            strokeWidth="1.5"
          />

          {[38, 76, 114, 152].map((y) => (
            <g key={y}>
              <path
                d={`M ${leftEdge - 48} ${y} Q 360 ${y + sag} ${rightEdge + 48} ${y}`}
                fill="none"
                stroke="#173C36"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Vermilion surgical knot & anchor points */}
              <circle cx={leftEdge - 48} cy={y} r={3.2 + tension * 1.1} fill="#E65B3C" />
              <circle cx={rightEdge + 48} cy={y} r="2.2" fill="#173C36" />
            </g>
          ))}
        </svg>

        <div className="suture-controls-bar">
          <div className="atlas-preset-row" style={{ marginTop: 0 }}>
            <button
              type="button"
              className={`atlas-preset-pill ${tension < 0.4 ? 'atlas-preset-pill--active' : ''}`}
              onClick={() => setTension(0.16)}
            >
              Release Margins
            </button>
            <button
              type="button"
              className={`atlas-preset-pill ${tension >= 0.85 ? 'atlas-preset-pill--active' : ''}`}
              onClick={() => setTension(0.96)}
            >
              Approximate Wound
            </button>
          </div>
          <span className="suture-feedback-note">
            {tension > 0.8
              ? 'Margins approximated evenly along dermal plane.'
              : 'Drag across the tissue seam or tap Approximate Wound.'}
          </span>
        </div>
      </div>

      <div className="suture-notes-row">
        <p className="atlas-exhibit__copy" style={{ margin: 0 }}>{workshop.description}</p>
        <div className="suture-notes-right">
          <ul className="atlas-exhibit__points" style={{ margin: 0 }}>
            {workshop.highlights.map((hl) => (
              <li key={hl}>{hl}</li>
            ))}
          </ul>
          <div className="atlas-exhibit__cta-row">
            <button type="button" className="atlas-btn-primary" onClick={onRegister}>
              Register for Workshop
            </button>
            {!hideDetailLink && (
              <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
                <span>View Full Brief</span>
                <ArrowUpRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT III — SCHEMATIC RHYTHM STRIP (75 BPM · 800 MS · 25 MM/S COORDINATE SYNC)
   ====================================================== */
type RhythmMode = 'sinus' | 'stemi' | 'vtach' | 'chb';

interface RhythmProfile {
  id: RhythmMode;
  label: string;
  bpm: number;
  rrMs: number;
  morphology: string;
}

const SVG_WIDTH = 1000;
const SVG_HEIGHT = 210;
const SMALL_SQ = 16; // 1 mm square = 40 ms horizontal at 25 mm/s
const LARGE_SQ = SMALL_SQ * 5; // 80 px = 5 mm = 200 ms

const RHYTHM_MODES: RhythmProfile[] = [
  {
    id: 'sinus',
    label: 'Normal Sinus Rhythm',
    bpm: 75,
    rrMs: 800,
    morphology: 'Sinus P wave before each narrow QRS · 4 large squares (20 small squares) R–R at 25 mm/s.',
  },
  {
    id: 'stemi',
    label: 'ST-Elevation Pattern (Schematic)',
    bpm: 75,
    rrMs: 800,
    morphology: 'Schematic convex ST-segment elevation morphology (non-localised single trace).',
  },
  {
    id: 'vtach',
    label: 'Wide-Complex Tachycardia',
    bpm: 150,
    rrMs: 400,
    morphology: 'Monomorphic broad-complex rapid ventricular rhythm (2 large squares R–R).',
  },
  {
    id: 'chb',
    label: 'AV Dissociation (Schematic)',
    bpm: 37.5,
    rrMs: 1600,
    morphology: 'Independent atrial P waves (~75 bpm) dissociated from slow ventricular escape (~37.5 bpm).',
  },
];

function pxPerMs(): number {
  return SMALL_SQ / 40; // 16 px / 40 ms = 0.4 px/ms -> 800 ms = 320 px = 4.0 large squares!
}

function buildCalibratedStripData(profile: RhythmProfile) {
  const scale = pxPerMs();
  const rrPx = profile.rrMs * scale;
  const baselineY = 128;
  const firstPeakOffsetMs = 360;
  // Generate 2x SVG width so horizontal translation by rrPx wraps seamlessly with zero seam!
  const totalWidth = SVG_WIDTH + Math.ceil(rrPx);

  const rPeaks: number[] = [];
  for (let peakMs = firstPeakOffsetMs; peakMs * scale < SVG_WIDTH - 40; peakMs += profile.rrMs) {
    rPeaks.push(peakMs * scale);
  }

  const parts: string[] = [];
  const stepPx = 2;
  for (let x = 0; x <= totalWidth; x += stepPx) {
    const tMs = x / scale;
    let yOffset = 0;

    if (profile.id === 'vtach') {
      const cycle = ((tMs - firstPeakOffsetMs) / profile.rrMs + 10) % 1;
      yOffset = 38 * Math.sin(cycle * Math.PI * 2) + 10 * Math.sin(cycle * Math.PI * 4);
    } else if (profile.id === 'chb') {
      const pDist = (((tMs - 200) % 800) + 800) % 800;
      const p = 11 * Math.exp(-Math.pow((pDist - 120) / 26, 2));
      const vDist = (((tMs - firstPeakOffsetMs) % profile.rrMs) + profile.rrMs) % profile.rrMs;
      const qrs =
        54 * Math.exp(-Math.pow((vDist - 0) / 22, 2)) -
        18 * Math.exp(-Math.pow((vDist - 42) / 18, 2)) +
        14 * Math.exp(-Math.pow((vDist - 210) / 48, 2));
      yOffset = p + qrs;
    } else {
      const localMs =
        (((tMs - firstPeakOffsetMs) % profile.rrMs) + profile.rrMs) % profile.rrMs;
      const rel = localMs > profile.rrMs / 2 ? localMs - profile.rrMs : localMs;
      const p = 9.5 * Math.exp(-Math.pow((rel + 160) / 26, 2));
      const q = -9 * Math.exp(-Math.pow((rel + 28) / 10, 2));
      const r = 68 * Math.exp(-Math.pow(rel / 11, 2));
      const s = -18 * Math.exp(-Math.pow((rel - 28) / 11, 2));
      const t =
        profile.id === 'stemi'
          ? 34 * Math.exp(-Math.pow((rel - 110) / 56, 2))
          : 17 * Math.exp(-Math.pow((rel - 210) / 45, 2));
      yOffset = p + q + r + s + t;
    }

    const y = baselineY - yOffset;
    parts.push(`${x === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return {
    pathD: parts.join(' '),
    rPeaks,
    rrPx,
    largeSquares: Math.round((rrPx / LARGE_SQ) * 10) / 10,
    smallSquares: Math.round((rrPx / SMALL_SQ) * 10) / 10,
  };
}

export function EcgExhibitComposition({
  workshop,
  onRegister,
  hideDetailLink = false,
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
  hideDetailLink?: boolean;
}) {
  const [mode, setMode] = useState<RhythmMode>('sinus');
  const [showCaliper, setShowCaliper] = useState(true);
  const [frozen, setFrozen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const waveGroupRef = useRef<SVGGElement>(null);
  const offsetRef = useRef(0);
  const inViewRef = useRef(true);

  const active = RHYTHM_MODES.find((m) => m.id === mode) || RHYTHM_MODES[0];
  const strip = buildCalibratedStripData(active);
  // Pick the R-R pair whose shifted bracket [r1 - shift, r2 - shift] stays completely unclipped across the 0..rrPx loop
  const canUseSecondPair =
    strip.rPeaks.length >= 3 &&
    strip.rPeaks[1] - strip.rrPx >= 115 &&
    strip.rPeaks[2] <= SVG_WIDTH - 20;
  const r1 = canUseSecondPair ? strip.rPeaks[1] : (strip.rPeaks[0] ?? 144);
  const r2 = canUseSecondPair ? strip.rPeaks[2] : (strip.rPeaks[1] ?? r1 + strip.rrPx);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // True physiological 25 mm/s live sweep (400 svg-units/sec = 1 large 80px box every 200ms),
  // wrapping cleanly by strip.rrPx with zero layout thrash & zero React re-renders per frame!
  useEffect(() => {
    const g = waveGroupRef.current;
    if (!g) return undefined;
    if (frozen || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      offsetRef.current = 0;
      g.setAttribute('transform', 'translate(0, 0)');
      return undefined;
    }

    let rafId = 0;
    let lastTime = performance.now();
    const pxPerSec = pxPerMs() * 1000; // exact 400 px/s = 25 mm/s real-time beat speed

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (inViewRef.current) {
        offsetRef.current = (offsetRef.current + dt * pxPerSec) % strip.rrPx;
        g.setAttribute('transform', `translate(${-offsetRef.current.toFixed(2)}, 0)`);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [frozen, strip.rrPx, mode]);

  return (
    <div ref={stageRef} className="atlas-comp-ecg">
      <div className="ecg-panoramic-hero">
        <div className="ecg-panoramic-type">
          <span className="atlas-schematic-tag">
            SCHEMATIC RHYTHM STRIP · {active.bpm} BPM · {frozen ? 'FROZEN FOR CALIPER' : 'LIVE 25 MM/S SWEEP'}
          </span>
          <div className="ecg-bpm-display">
            <span>{active.label}</span>
            <span className="ecg-bpm-mode">
              {active.bpm} bpm · {active.rrMs} ms · 25 mm/s
            </span>
          </div>
        </div>

        {/* Synchronized Millimeter Grid + Seamless Real-Time Gliding Waveform + Coordinate-Derived Caliper */}
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="ecg-calibrated-svg"
          role="img"
          aria-label={`${active.label} calibrated at ${active.bpm} bpm and ${active.rrMs} milliseconds R to R`}
        >
          <defs>
            <pattern id="ecg-small" width={SMALL_SQ} height={SMALL_SQ} patternUnits="userSpaceOnUse">
              <path
                d={`M ${SMALL_SQ} 0 L 0 0 0 ${SMALL_SQ}`}
                fill="none"
                stroke="rgba(230, 91, 60, 0.14)"
                strokeWidth="0.7"
              />
            </pattern>
            <pattern id="ecg-large" width={LARGE_SQ} height={LARGE_SQ} patternUnits="userSpaceOnUse">
              <rect width={LARGE_SQ} height={LARGE_SQ} fill="url(#ecg-small)" />
              <path
                d={`M ${LARGE_SQ} 0 L 0 0 0 ${LARGE_SQ}`}
                fill="none"
                stroke="rgba(230, 91, 60, 0.34)"
                strokeWidth="1.15"
              />
            </pattern>
            <clipPath id="ecg-viewport-clip">
              <rect width={SVG_WIDTH} height={SVG_HEIGHT} />
            </clipPath>
          </defs>

          <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill="url(#ecg-large)" />

          {/* Moving / Freezable Waveform + Matched R-R Caliper */}
          <g clipPath="url(#ecg-viewport-clip)">
            <g ref={waveGroupRef}>
              {showCaliper && strip.rPeaks.length >= 2 && (
                <g className="ecg-caliper-group">
                  <line x1={r1} y1="22" x2={r1} y2="176" stroke="#E65B3C" strokeWidth="1.4" strokeDasharray="3 3" />
                  <line x1={r2} y1="22" x2={r2} y2="176" stroke="#E65B3C" strokeWidth="1.4" strokeDasharray="3 3" />
                  <line x1={r1} y1="28" x2={r2} y2="28" stroke="#E65B3C" strokeWidth="1.8" />
                  <rect
                    x={(r1 + r2) / 2 - 115}
                    y="14"
                    width="230"
                    height="22"
                    rx="2"
                    fill="#F1F0EA"
                    stroke="#E65B3C"
                    strokeWidth="1"
                  />
                  <text
                    x={(r1 + r2) / 2}
                    y="29"
                    textAnchor="middle"
                    fill="#173C36"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    R–R = {active.rrMs} ms ({strip.largeSquares} large / {strip.smallSquares} small sq)
                  </text>
                </g>
              )}

              <path
                d={strip.pathD}
                fill="none"
                stroke="#173C36"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </svg>

        <p className="ecg-disclaimer">
          Illustrative schematic trace sweeping in real time at 25 mm/s grid scale (1 large box = 200 ms, 1 small box = 40 ms). Educational preview only.
        </p>
      </div>

      <div className="ecg-footer-row">
        <div>
          <div className="atlas-preset-row" style={{ marginTop: 0 }}>
            {RHYTHM_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`atlas-preset-pill ${mode === m.id ? 'atlas-preset-pill--active' : ''}`}
                onClick={() => setMode(m.id)}
              >
                {m.label}
              </button>
            ))}
            <button
              type="button"
              className={`atlas-preset-pill ${frozen ? 'atlas-preset-pill--active' : ''}`}
              onClick={() => setFrozen((v) => !v)}
            >
              {frozen ? 'Resume Live Sweep' : 'Freeze Strip'}
            </button>
            <button
              type="button"
              className={`atlas-preset-pill ${showCaliper ? 'atlas-preset-pill--active' : ''}`}
              onClick={() => setShowCaliper((v) => !v)}
            >
              {showCaliper ? 'Hide R–R Caliper' : 'Measure R–R Caliper'}
            </button>
          </div>
          <p style={{ margin: '0.85rem 0 0 0', fontSize: '0.94rem', color: '#202522' }}>
            {active.morphology} — {workshop.description}
          </p>
        </div>

        <div className="atlas-exhibit__cta-row">
          <button type="button" className="atlas-btn-primary" onClick={onRegister}>
            Register for Workshop
          </button>
          {!hideDetailLink && (
            <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
              <span>View Full Brief</span>
              <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT IV — eFAST & BEDSIDE ULTRASOUND (~1.5x Scaled Dual-Layer Aperture)
   ====================================================== */
const EFAST_WINDOWS = [
  { id: 'pericardial', label: 'Pericardial', x: 52, y: 37, finding: 'Subxiphoid window inspecting fibrous pericardium for anechoic tamponade collection.' },
  { id: 'morison', label: 'Morison’s Pouch', x: 38, y: 47, finding: 'RUQ hepatorenal recess: most sensitive supine intraperitoneal dependent pocket.' },
  { id: 'splenorenal', label: 'Splenorenal', x: 64, y: 49, finding: 'LUQ perisplenic and subdiaphragmatic interface assessing free fluid tracking.' },
  { id: 'pelvic', label: 'Pelvic', x: 50, y: 72, finding: 'Suprapubic longitudinal & transverse views posterior to bladder dome.' },
  { id: 'lung', label: 'Lung Sliding', x: 38, y: 31, finding: 'Anterior pleural seashore vs barcode sign excluding traumatic pneumothorax.' },
];

export function EfastExhibitComposition({
  workshop,
  onRegister,
  hideDetailLink = false,
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
  hideDetailLink?: boolean;
}) {
  const [lens, setLens] = useState({ x: 52, y: 37 });
  const [activeId, setActiveId] = useState('pericardial');
  const stageRef = useRef<HTMLDivElement>(null);

  const moveLens = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.min(88, Math.max(12, ((clientX - r.left) / Math.max(1, r.width)) * 100));
    const y = Math.min(88, Math.max(12, ((clientY - r.top) / Math.max(1, r.height)) * 100));
    setLens({ x, y });
    setActiveId('custom');
  };

  const activeWindow =
    EFAST_WINDOWS.find((w) => w.id === activeId) || EFAST_WINDOWS[0];

  return (
    <div className="atlas-comp-diptych">
      {/* ~1.5x Scaled Dual-Layer Acoustic Aperture Preserving Original Core Interaction */}
      <div className="diptych-leaf">
        <div
          ref={stageRef}
          className="efast-lens-stage efast-lens-stage--expanded"
          onPointerMove={(e) => {
            if (e.buttons > 0 || e.pointerType === 'mouse') {
              moveLens(e.clientX, e.clientY);
            }
          }}
          onPointerDown={(e) => moveLens(e.clientX, e.clientY)}
        >
          <img
            src="/atlas/efast-surface.webp"
            alt="Anterior torso anatomical surface contour"
            className="efast-layer"
          />
          <img
            src="/atlas/efast-ultrasound.webp"
            alt="eFAST internal ultrasound schematic cross-section"
            className="efast-layer"
            style={{
              clipPath: `circle(84px at ${lens.x}% ${lens.y}%)`,
            }}
          />
          <div
            className="efast-ring efast-ring--expanded"
            style={{ left: `${lens.x}%`, top: `${lens.y}%` }}
            aria-hidden="true"
          />
          <span className="efast-badge">Schematic Demonstration</span>
        </div>
      </div>

      <div className="diptych-leaf diptych-leaf--panel">
        <span className="atlas-schematic-tag">Comparative Imaging · Acoustic Windows</span>
        <p className="atlas-exhibit__copy">{workshop.description}</p>

        <div className="atlas-preset-row">
          {EFAST_WINDOWS.map((w) => (
            <button
              key={w.id}
              type="button"
              className={`atlas-preset-pill ${activeId === w.id ? 'atlas-preset-pill--active' : ''}`}
              onClick={() => {
                setActiveId(w.id);
                setLens({ x: w.x, y: w.y });
              }}
            >
              {w.label}
            </button>
          ))}
        </div>

        <div className="atls-callouts" style={{ marginTop: '1.25rem' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.68rem', color: '#E65B3C', textTransform: 'uppercase' }}>
            WINDOW FOCUS · {activeId === 'custom' ? `FREE PROBE (${Math.round(lens.x)}%, ${Math.round(lens.y)}%)` : activeWindow.label}
          </div>
          <span style={{ fontSize: '0.92rem', color: '#173C36', lineHeight: 1.55 }}>
            {activeId === 'custom'
              ? 'Drag across the surface plate or tap any named window pill to lock onto standard acoustic landmarks.'
              : activeWindow.finding}
          </span>
        </div>

        <div className="atlas-exhibit__cta-row" style={{ marginTop: '1.5rem' }}>
          <button type="button" className="atlas-btn-primary" onClick={onRegister}>
            Register for Workshop
          </button>
          {!hideDetailLink && (
            <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
              <span>View Full Brief</span>
              <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT V — THE MEDICAL ESCAPE ROOM (Physical Embossed Vermilion Wax Seal + Twine)
   ====================================================== */
export function EscapeExhibitComposition({
  workshop,
  onRegister,
  hideDetailLink = false,
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
  hideDetailLink?: boolean;
}) {
  const [unsealed, setUnsealed] = useState(false);

  return (
    <div className="atlas-comp-folio">
      <div className={`wax-envelope ${unsealed ? 'wax-envelope--unsealed' : ''}`}>
        {/* Crisp archival vermilion cord across the envelope */}
        <svg viewBox="0 0 600 90" className="wax-twine-svg" aria-hidden="true">
          <line
            x1="0"
            y1="45"
            x2={unsealed ? '245' : '300'}
            y2={unsealed ? '22' : '45'}
            stroke="#C8371E"
            strokeWidth="2.2"
          />
          <line
            x1={unsealed ? '355' : '300'}
            y1={unsealed ? '68' : '45'}
            x2="600"
            y2="45"
            stroke="#C8371E"
            strokeWidth="2.2"
          />
          <path d="M0 16 L300 72 L600 16" fill="none" stroke="rgba(23,60,54,0.2)" strokeWidth="1.2" />
        </svg>

        <div className="wax-envelope__body">
          <span className="atlas-schematic-tag">Schematic Simulation · Sealed Archival Case Folio</span>
          <p className="atlas-exhibit__copy" style={{ marginInline: 'auto', maxWidth: '48ch' }}>
            {workshop.description}
          </p>

          {!unsealed ? (
            <div className="wax-seal-stage">
              <button
                type="button"
                className="wax-seal-trigger"
                onClick={() => setUnsealed(true)}
                aria-label="Break physical vermilion wax seal to inspect the case clue"
              >
                <svg viewBox="0 0 120 120" className="wax-seal-svg" aria-hidden="true">
                  <defs>
                    <radialGradient id="cinnabar-wax" cx="38%" cy="34%" r="64%">
                      <stop offset="0%" stopColor="#F06848" />
                      <stop offset="52%" stopColor="#D13C21" />
                      <stop offset="88%" stopColor="#9A220E" />
                      <stop offset="100%" stopColor="#6D1508" />
                    </radialGradient>
                  </defs>
                  {/* Irregular organic melted wax edge */}
                  <path
                    d="M60 7 C74 6 88 14 99 23 C111 33 114 48 112 63 C110 78 104 94 92 103 C79 113 62 115 47 111 C32 107 16 99 10 85 C4 70 7 52 13 38 C20 23 38 9 60 7 Z"
                    fill="url(#cinnabar-wax)"
                  />
                  {/* Recessed wax impression ring */}
                  <circle cx="60" cy="60" r="34" fill="none" stroke="rgba(90,15,6,0.55)" strokeWidth="2.4" />
                  <circle cx="60" cy="60" r="31" fill="none" stroke="rgba(255,190,170,0.28)" strokeWidth="1" />
                  <text
                    x="60"
                    y="67"
                    textAnchor="middle"
                    fill="rgba(255,234,226,0.88)"
                    fontSize="24"
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    fontWeight="700"
                    letterSpacing="2"
                  >
                    T·M
                  </text>
                </svg>
                <span className="wax-seal-caption">Press Wax Seal to Unseal Folio</span>
              </button>
            </div>
          ) : (
            <div className="wax-revealed-sheet">
              <div className="wax-cracked-remnant" aria-hidden="true">
                <span>SEAL FRACTURED · FOLIO UNLOCKED</span>
              </div>
              <p className="wax-clue-headline">
                Clue 01: BP 84/52 mmHg · HR 128 bpm · Widened mediastinum on upright film.
              </p>
              <p style={{ margin: '0 0 1.15rem 0', fontSize: '0.88rem', color: '#36413D' }}>
                Teams decode sequential diagnostic locks inside the Escape Room to stabilize the patient before time expires.
              </p>
              <button
                type="button"
                className="atlas-preset-pill"
                onClick={() => setUnsealed(false)}
              >
                Re-seal Case Folio
              </button>
            </div>
          )}

          {/* Non-blocking always-available Workshop highlights & registration */}
          <div className="wax-accessible-footer">
            <ul className="atlas-exhibit__points" style={{ textAlign: 'left', margin: 0 }}>
              {workshop.highlights.map((hl) => (
                <li key={hl}>{hl}</li>
              ))}
            </ul>
            <div className="atlas-exhibit__cta-row" style={{ justifyContent: 'center' }}>
              <button type="button" className="atlas-btn-primary" onClick={onRegister}>
                Register for Workshop
              </button>
              {!hideDetailLink && (
                <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
                  <span>View Full Brief</span>
                  <ArrowUpRight size={15} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT VI — RESEARCH CLINIC (Raw Margin Markups -> Structured Manuscript)
   ====================================================== */
const MANUSCRIPT_STEPS = [
  {
    tag: '01 · INTRODUCTION',
    rawNote: 'Unfocused background · missing rationale',
    text: 'Focused clinical rationale & hypothesis framing (within competition limits: 500 / 1,000 words).',
  },
  {
    tag: '02 · AIMS & OBJECTIVES',
    rawNote: 'Mixed outcomes · unclear endpoints',
    text: 'Explicit primary & secondary clinical endpoints defined before data analysis.',
  },
  {
    tag: '03 · METHODOLOGY',
    rawNote: 'College name leaked on slide 4 (!)',
    text: 'IEC approval + study design stripped of every institutional identifier.',
  },
  {
    tag: '04 · RESULTS & REFERENCES',
    rawNote: 'APA citations · raw spreadsheets',
    text: 'Concise biostatistics summary + uniform Vancouver [1] referencing.',
  },
];

export function ClinicExhibitComposition({
  workshop,
  onRegister,
  hideDetailLink = false,
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
  hideDetailLink?: boolean;
}) {
  const [calibrated, setCalibrated] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<Flip.FlipState | null>(null);

  useLayoutEffect(() => {
    if (!flipRef.current) return;
    const st = flipRef.current;
    flipRef.current = null;
    Flip.from(st, { duration: 0.36, ease: 'power3.out', stagger: 0.04 });
  }, [calibrated]);

  const toggle = () => {
    if (gridRef.current) {
      flipRef.current = Flip.getState(gridRef.current.children);
    }
    setCalibrated((v) => !v);
  };

  return (
    <div className="atlas-comp-clinic">
      <div className="clinic-manifesto-top">
        <span className="atlas-schematic-tag">Editorial Manuscript Critique · 20 Jan 2027 Deadline</span>
        <blockquote className="clinic-pullquote">
          “Precision begins before the podium: anonymised institutions, verified IEC ethics, and disciplined Vancouver referencing.”
        </blockquote>
        <div className="clinic-top-actions">
          <p className="atlas-exhibit__copy" style={{ margin: 0 }}>{workshop.description}</p>
          <div className="atlas-exhibit__cta-row">
            <button
              type="button"
              className="atlas-preset-pill atlas-preset-pill--active"
              onClick={toggle}
            >
              {calibrated ? 'View Vermilion Markups' : 'Apply Editorial Structure'}
            </button>
            <button type="button" className="atlas-btn-primary" onClick={onRegister}>
              Register for Workshop
            </button>
            {!hideDetailLink && (
              <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
                <span>View Full Brief</span>
                <ArrowUpRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </div>

      <div
        ref={gridRef}
        className={`manuscript-grid ${calibrated ? 'manuscript-grid--aligned' : ''}`}
      >
        {MANUSCRIPT_STEPS.map((b) => (
          <div key={b.tag} className={`manuscript-block ${calibrated ? 'manuscript-block--clean' : ''}`}>
            <span className="manuscript-block__tag">{b.tag}</span>
            {!calibrated && (
              <div className="manuscript-raw-note">
                ✗ {b.rawNote}
              </div>
            )}
            <span>{b.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
