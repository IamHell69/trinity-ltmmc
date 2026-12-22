import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

/* ======================================================
   EXHIBIT I — ATLS TRAUMA PRIMARY SURVEY
   ====================================================== */
const ATLS_STEPS = [
  { key: 'A', title: 'Airway & C-Spine', detail: 'Rapid jaw-thrust, suction & cervical inline immobilization.' },
  { key: 'B', title: 'Breathing & Ventilation', detail: 'Tension pneumothorax decompression & high-flow O₂.' },
  { key: 'C', title: 'Circulation & Haemorrhage', detail: 'Two wide-bore IV lines, pelvic binder & cross-matched transfusion.' },
  { key: 'D', title: 'Disability (GCS)', detail: 'Pupillary light reflex & rapid Glasgow Coma Scale check.' },
  { key: 'E', title: 'Exposure & Environment', detail: 'Full log-roll inspection with active hypothermia prevention.' },
];

export function AtlsExhibitVisual() {
  const [activeKey, setActiveKey] = useState('A');
  const active = ATLS_STEPS.find((s) => s.key === activeKey) || ATLS_STEPS[0];

  return (
    <div className="atlas-instrument">
      <div className="atls-plate-box">
        <img
          src="/atlas/frontispiece-plate.webp"
          alt="ATLS anatomical survey plate"
          className="atlas-plate-img"
        />
      </div>
      <div className="atlas-preset-row">
        {ATLS_STEPS.map((st) => (
          <button
            key={st.key}
            type="button"
            className={`atlas-preset-pill ${activeKey === st.key ? 'atlas-preset-pill--active' : ''}`}
            onClick={() => setActiveKey(st.key)}
          >
            {st.key} · {st.title.split(' ')[0]}
          </button>
        ))}
      </div>
      <div className="atls-callouts">
        <strong style={{ color: '#173C36', fontSize: '0.94rem' }}>
          {active.key} — {active.title}
        </strong>
        <span style={{ fontSize: '0.88rem', color: '#202522' }}>{active.detail}</span>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT II — PROCEDURAL CATENARY SUTURE THREAD PHYSICS
   ====================================================== */
export function SuturingExhibitVisual() {
  const [tension, setTension] = useState(0.28); // 0 = open wound margins, 1 = approximated
  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef(false);

  const updateFromPointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const norm = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    setTension(norm);
  };

  const gap = (1 - tension) * 44; // half-gap in SVG coords around center x=200
  const leftEdge = 200 - gap;
  const rightEdge = 200 + gap;
  const sag = (1 - tension) * 26;

  return (
    <div className="suture-stage">
      <svg
        ref={svgRef}
        viewBox="0 0 400 180"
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
        {/* Left & Right Tissue Margins */}
        <path
          d={`M 0 20 L ${leftEdge} 20 Q ${leftEdge - 6} 90 ${leftEdge} 160 L 0 160 Z`}
          fill="#E4DBD3"
          stroke="#173C36"
          strokeWidth="1.5"
        />
        <path
          d={`M 400 20 L ${rightEdge} 20 Q ${rightEdge + 6} 90 ${rightEdge} 160 L 400 160 Z`}
          fill="#E4DBD3"
          stroke="#173C36"
          strokeWidth="1.5"
        />

        {/* Procedural Catenary Suture Stitches */}
        {[48, 90, 132].map((y) => (
          <path
            key={y}
            d={`M ${leftEdge - 28} ${y} Q 200 ${y + sag} ${rightEdge + 28} ${y}`}
            fill="none"
            stroke="#173C36"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        ))}

        {/* Knot Indicator */}
        {[48, 90, 132].map((y) => (
          <circle
            key={`k-${y}`}
            cx={leftEdge - 28}
            cy={y}
            r="3.2"
            fill="#E65B3C"
          />
        ))}
      </svg>

      <div className="atlas-preset-row">
        <button
          type="button"
          className={`atlas-preset-pill ${tension < 0.4 ? 'atlas-preset-pill--active' : ''}`}
          onClick={() => setTension(0.15)}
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

      <div className="suture-seam-reveal">
        {tension > 0.78
          ? 'Margins approximated — subcuticular & simple interrupted closure locked cleanly.'
          : 'Drag across the tissue seam or tap “Approximate Wound” to pull suture tension.'}
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT III — FULL-BLEED 60FPS 12-LEAD ECG CANVAS
   ====================================================== */
type RhythmMode = 'sinus' | 'stemi' | 'vtach' | 'chb';

const RHYTHM_MODES: Array<{ id: RhythmMode; label: string; note: string }> = [
  { id: 'sinus', label: 'Normal Sinus', note: 'Regular narrow QRS · upright P before every QRS · 72 bpm.' },
  { id: 'stemi', label: 'Anterior STEMI', note: 'Pronounced convex ST-segment elevation across V1–V4.' },
  { id: 'vtach', label: 'VTach', note: 'Wide-complex monomorphic tachycardia at ~170 bpm.' },
  { id: 'chb', label: 'Complete Heart Block', note: 'AV dissociation: independent atrial P waves & slow ventricular escape.' },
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
  const c = (xNorm * 3.0) % 1;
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

export function EcgExhibitVisual() {
  const [mode, setMode] = useState<RhythmMode>('sinus');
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
      const midY = ch * 0.58;
      const amp = ch * 0.42;

      ctx.beginPath();
      const step = Math.max(2, Math.floor(cw / 420));
      for (let x = 0; x <= cw; x += step) {
        const t = x / cw + phase;
        const y = midY - sampleRhythmY(t, modeRef.current) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#173C36';
      ctx.lineWidth = 2.2 * dpr;
      ctx.lineJoin = 'round';
      ctx.stroke();

      if (!reduced) {
        phase += 0.0028;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  const active = RHYTHM_MODES.find((m) => m.id === mode) || RHYTHM_MODES[0];

  return (
    <div>
      <div className="ecg-exhibit-banner">
        <canvas ref={canvasRef} className="ecg-exhibit-canvas" />
      </div>
      <div className="atlas-preset-row">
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
      </div>
      <p style={{ margin: '0.85rem 0 0 0', fontSize: '0.88rem', color: '#36413D' }}>
        {active.note}
      </p>
    </div>
  );
}

/* ======================================================
   EXHIBIT IV — eFAST DUAL-LAYER ACOUSTIC APERTURE LENS
   ====================================================== */
const EFAST_WINDOWS = [
  { id: 'pericardial', label: 'Pericardial', x: 52, y: 37 },
  { id: 'morison', label: 'Morison’s Pouch', x: 38, y: 47 },
  { id: 'splenorenal', label: 'Splenorenal', x: 64, y: 49 },
  { id: 'pelvic', label: 'Pelvic', x: 50, y: 72 },
  { id: 'lung', label: 'Lung Sliding', x: 38, y: 31 },
];

export function EfastExhibitVisual() {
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

  return (
    <div className="atlas-instrument">
      <div
        ref={stageRef}
        className="efast-lens-stage"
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
            clipPath: `circle(68px at ${lens.x}% ${lens.y}%)`,
          }}
        />
        <div
          className="efast-ring"
          style={{ left: `${lens.x}%`, top: `${lens.y}%` }}
          aria-hidden="true"
        />
        <span className="efast-badge">Schematic Demonstration</span>
      </div>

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
    </div>
  );
}

/* ======================================================
   EXHIBIT V — SEALED CLINICAL CASE FOLIO (ESCAPE ROOM)
   ====================================================== */
export function EscapeFolioVisual() {
  const [unsealed, setUnsealed] = useState(false);

  return (
    <div className="folio-card">
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.68rem', color: '#E65B3C', marginBottom: '0.5rem' }}>
        CASE FOLIO · TRIAGE CHALLENGE
      </div>
      {!unsealed ? (
        <>
          <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.94rem', color: '#202522' }}>
            Patient vitals and toxicology panel remain sealed under protocol. Break the wax seal to preview the first clue.
          </p>
          <button
            type="button"
            className="folio-seal-btn"
            onClick={() => setUnsealed(true)}
          >
            Break Vermilion Seal
          </button>
        </>
      ) : (
        <>
          <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.92rem', color: '#173C36', fontWeight: 600 }}>
            Clue 01: BP 84/52 mmHg · HR 128 bpm · Widened mediastinum on upright film.
          </p>
          <p style={{ margin: '0 0 1rem 0', fontSize: '0.86rem', color: '#36413D' }}>
            Teams solve sequential clinical diagnostics inside the Escape Room to stabilize the case before time expires.
          </p>
          <button
            type="button"
            className="atlas-preset-pill"
            onClick={() => setUnsealed(false)}
          >
            Re-seal Case Folio
          </button>
        </>
      )}
    </div>
  );
}

/* ======================================================
   EXHIBIT VI — GSAP FLIP MANUSCRIPT CALIBRATION
   ====================================================== */
const IMRAD_BLOCKS = [
  { tag: '01 · INTRODUCTION', text: 'Clinical rationale & hypothesis framing (500 / 1,000 word limits).' },
  { tag: '02 · AIMS & OBJECTIVES', text: 'Primary & secondary outcome endpoints.' },
  { tag: '03 · METHODOLOGY', text: 'IEC approval + study design with zero college identifiers.' },
  { tag: '04 · RESULTS & CONCLUSION', text: 'Biostatistics summary + Vancouver [1] citations.' },
];

export function ManuscriptFlipVisual() {
  const [calibrated, setCalibrated] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<Flip.FlipState | null>(null);

  useLayoutEffect(() => {
    if (!flipRef.current) return;
    const st = flipRef.current;
    flipRef.current = null;
    Flip.from(st, { duration: 0.38, ease: 'power3.out', stagger: 0.04 });
  }, [calibrated]);

  const toggle = () => {
    if (gridRef.current) {
      flipRef.current = Flip.getState(gridRef.current.children);
    }
    setCalibrated((v) => !v);
  };

  return (
    <div className="atlas-instrument">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.7rem', color: '#173C36' }}>
          DEADLINE · 20 JAN 2027 · VANCOUVER [1]
        </span>
        <button
          type="button"
          className="atlas-preset-pill atlas-preset-pill--active"
          onClick={toggle}
        >
          {calibrated ? 'Scatter Draft' : 'Calibrate IMRAD'}
        </button>
      </div>

      <div
        ref={gridRef}
        className={`manuscript-grid ${calibrated ? 'manuscript-grid--aligned' : ''}`}
      >
        {IMRAD_BLOCKS.map((b) => (
          <div key={b.tag} className="manuscript-block">
            <span className="manuscript-block__tag">{b.tag}</span>
            <span>{b.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
