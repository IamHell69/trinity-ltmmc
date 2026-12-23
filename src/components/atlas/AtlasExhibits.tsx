import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ArrowUpRight } from 'lucide-react';
import type { WorkshopEntry } from '../../data/trinityData';

gsap.registerPlugin(Flip);

/* ======================================================
   EXHIBIT I — CODE RED: ATLS (55% Unboxed Specimen + Direct Vermilion Leader Pins)
   ====================================================== */
const ATLS_STEPS = [
  {
    key: 'A',
    pinX: 50,
    pinY: 22,
    labelX: 16,
    labelY: 18,
    zone: 'Cervical & Supraglottic',
    title: 'Airway & C-Spine',
    detail: 'Rapid jaw-thrust, oropharyngeal suction, and strict inline cervical immobilization.',
  },
  {
    key: 'B',
    pinX: 62,
    pinY: 44,
    labelX: 84,
    labelY: 36,
    zone: 'Bilateral Hemithorax',
    title: 'Breathing & Ventilation',
    detail: 'Immediate tension pneumothorax needle decompression and high-flow O₂ therapy.',
  },
  {
    key: 'C',
    pinX: 48,
    pinY: 50,
    labelX: 14,
    labelY: 52,
    zone: 'Central Circulation',
    title: 'Circulation & Haemorrhage',
    detail: 'Two wide-bore IV lines, pelvic binder application, and cross-matched resuscitation.',
  },
  {
    key: 'D',
    pinX: 50,
    pinY: 10,
    labelX: 84,
    labelY: 12,
    zone: 'Cranial / Pupils',
    title: 'Disability (GCS)',
    detail: 'Pupillary symmetry light reflex and rapid Glasgow Coma Scale baseline.',
  },
  {
    key: 'E',
    pinX: 50,
    pinY: 79,
    labelX: 84,
    labelY: 78,
    zone: 'Whole-Body Log Roll',
    title: 'Exposure & Environment',
    detail: 'Complete posterior inspection paired with active thermal hypothermia prevention.',
  },
];

export function AtlsExhibitComposition({
  workshop,
  onRegister,
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
}) {
  const [activeKey, setActiveKey] = useState('C');
  const active = ATLS_STEPS.find((s) => s.key === activeKey) || ATLS_STEPS[0];

  return (
    <div className="atlas-comp-atls">
      <div className="atlas-atls-plate-col">
        <div className="atls-plate-stage">
          <img
            src="/atlas/frontispiece-plate.webp"
            alt="ATLS thoracic and cervical anatomical survey engraving"
            className="atlas-plate-img atlas-plate-img--pure"
          />

          {/* Direct Vermilion Leader Lines anchored cleanly to anatomical landmarks */}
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
                  x1={st.pinX}
                  y1={st.pinY}
                  x2={st.labelX}
                  y2={st.labelY}
                  stroke={isAct ? '#E65B3C' : 'rgba(230, 91, 60, 0.42)'}
                  strokeWidth={isAct ? '0.55' : '0.35'}
                  strokeDasharray={isAct ? undefined : '1.2 1.2'}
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
                style={{ left: `${st.labelX}%`, top: `${st.labelY}%` }}
                onClick={() => setActiveKey(st.key)}
                aria-label={`${st.key}: ${st.title}`}
              >
                {st.key}
              </button>
            );
          })}
        </div>
        <span className="atlas-plate-caption">
          SCHEMATIC DEMONSTRATION · SELECT SURVEY MARKER A–E
        </span>
      </div>

      <div className="atlas-atls-copy">
        <span className="atlas-schematic-tag">Schematic Demonstration · Primary Trauma Survey</span>
        <p className="atlas-exhibit__copy">{workshop.description}</p>

        <div className="atls-active-callout">
          <div className="atls-active-callout__kicker">
            NODE {active.key} · {active.zone}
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
          <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
            <span>View Full Brief</span>
            <ArrowUpRight size={15} />
          </Link>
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
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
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
            <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
              <span>View Full Brief</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT III — SCHEMATIC RHYTHM STRIP (Edge-to-Edge Millimeter Strip + Calipers)
   ====================================================== */
type RhythmMode = 'sinus' | 'stemi' | 'vtach' | 'chb';

const RHYTHM_MODES: Array<{ id: RhythmMode; label: string; rateNote: string; morphology: string }> = [
  { id: 'sinus', label: 'Normal Sinus (Schematic)', rateNote: '~72 bpm · Baseline Rate', morphology: 'Regular narrow QRS · Upright P preceding each QRS complex.' },
  { id: 'stemi', label: 'ST-Elevation Pattern (Schematic)', rateNote: '~96 bpm · Faster R–R', morphology: 'Schematic convex ST-segment elevation morphology (non-localised single trace).' },
  { id: 'vtach', label: 'Wide-Complex Tachycardia', rateNote: '~168 bpm · Rapid Monomorphic', morphology: 'Broad-complex rapid monomorphic rhythm for ACLS pattern recognition.' },
  { id: 'chb', label: 'AV Dissociation (Schematic)', rateNote: '~38 bpm · Escape Ventricular', morphology: 'Independent atrial P waves dissociated from a slow ventricular escape rhythm.' },
];

function sampleRhythmY(xNorm: number, mode: RhythmMode): number {
  if (mode === 'vtach') {
    const c = (xNorm * 6.5) % 1;
    return Math.sin(c * Math.PI * 2) * 0.52 + 0.14 * Math.sin(c * Math.PI * 4);
  }
  if (mode === 'chb') {
    const pCycle = (xNorm * 4.2) % 1;
    const qrsCycle = (xNorm * 1.45 + 0.15) % 1;
    const p = 0.14 * Math.exp(-Math.pow((pCycle - 0.5) / 0.045, 2));
    const qrs =
      0.72 * Math.exp(-Math.pow((qrsCycle - 0.35) / 0.025, 2)) -
      0.24 * Math.exp(-Math.pow((qrsCycle - 0.41) / 0.024, 2));
    return p + qrs;
  }
  const cycles = mode === 'stemi' ? 4.0 : 3.0; // Exact 96:72 = 4:3 R-R frequency scaling
  const c = (xNorm * cycles) % 1;
  const p = 0.1 * Math.exp(-Math.pow((c - 0.18) / 0.032, 2));
  const q = -0.1 * Math.exp(-Math.pow((c - 0.31) / 0.012, 2));
  const r = 0.78 * Math.exp(-Math.pow((c - 0.34) / 0.013, 2));
  const s = -0.22 * Math.exp(-Math.pow((c - 0.375) / 0.013, 2));
  const st =
    mode === 'stemi'
      ? 0.38 * Math.exp(-Math.pow((c - 0.46) / 0.08, 2))
      : 0.18 * Math.exp(-Math.pow((c - 0.56) / 0.055, 2));
  return p + q + r + s + st;
}

export function EcgExhibitComposition({
  workshop,
  onRegister,
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
}) {
  const [mode, setMode] = useState<RhythmMode>('sinus');
  const [caliperX, setCaliperX] = useState(38);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<RhythmMode>(mode);
  modeRef.current = mode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let phase = 0;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(2, Math.floor(canvas.clientWidth * dpr));
      const ch = Math.max(2, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      ctx.clearRect(0, 0, cw, ch);
      const midY = ch * 0.76;
      const amp = ch * 0.28;

      ctx.beginPath();
      const step = Math.max(2, Math.floor(cw / 460));
      for (let x = 0; x <= cw; x += step) {
        const t = x / cw + phase;
        const y = midY - sampleRhythmY(t, modeRef.current) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#173C36';
      ctx.lineWidth = 2.4 * dpr;
      ctx.lineJoin = 'round';
      ctx.stroke();

      if (!reduced) {
        phase += 0.0024;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  const active = RHYTHM_MODES.find((m) => m.id === mode) || RHYTHM_MODES[0];

  return (
    <div className="atlas-comp-ecg">
      <div className="ecg-panoramic-hero">
        <canvas ref={canvasRef} className="ecg-panoramic-canvas" />

        {/* Subtle interactive vermilion R-R reference caliper */}
        <div
          className="ecg-caliper-line"
          style={{ left: `${caliperX}%` }}
          aria-hidden="true"
        >
          <span className="ecg-caliper-cap" />
        </div>

        <div className="ecg-panoramic-type">
          <span className="atlas-schematic-tag">Schematic Rhythm Strip · Educational Morphology</span>
          <div className="ecg-bpm-display">
            <span>{active.label}</span>
            <span className="ecg-bpm-mode">{active.rateNote}</span>
          </div>
        </div>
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
              className="atlas-preset-pill"
              onClick={() => setCaliperX((x) => (x > 65 ? 24 : x + 14))}
              title="Move vermilion caliper marker across strip"
            >
              Shift Vermilion Caliper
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
          <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
            <span>View Full Brief</span>
            <ArrowUpRight size={15} />
          </Link>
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
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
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
          <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
            <span>View Full Brief</span>
            <ArrowUpRight size={15} />
          </Link>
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
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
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
              <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
                <span>View Full Brief</span>
                <ArrowUpRight size={15} />
              </Link>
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
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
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
            <Link to={`/workshops/${workshop.slug}`} className="atlas-text-link">
              <span>View Full Brief</span>
              <ArrowUpRight size={15} />
            </Link>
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
