import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import type { WorkshopEntry } from '../../data/trinityData';

gsap.registerPlugin(Flip);

/* ======================================================
   EXHIBIT I — CODE RED: ATLS (Asymmetric Specimen Plate + Marginal Callouts)
   ====================================================== */
const ATLS_STEPS = [
  { key: 'A', zone: 'Cervical & Supraglottic', title: 'Airway & C-Spine', detail: 'Rapid jaw-thrust, oropharyngeal suction, and strict inline cervical immobilization.' },
  { key: 'B', zone: 'Bilateral Hemithorax', title: 'Breathing & Ventilation', detail: 'Immediate tension pneumothorax needle decompression and high-flow O₂ therapy.' },
  { key: 'C', zone: 'Shock & Pelvis', title: 'Circulation & Haemorrhage', detail: 'Two wide-bore IV lines, pelvic binder application, and cross-matched resuscitation.' },
  { key: 'D', zone: 'Neurological Rapid Check', title: 'Disability (GCS)', detail: 'Pupillary symmetry light reflex and rapid Glasgow Coma Scale baseline.' },
  { key: 'E', zone: 'Whole-Body Log Roll', title: 'Exposure & Environment', detail: 'Complete posterior inspection paired with active thermal hypothermia prevention.' },
];

export function AtlsExhibitComposition({
  workshop,
  onRegister,
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
}) {
  const [activeKey, setActiveKey] = useState('A');
  const active = ATLS_STEPS.find((s) => s.key === activeKey) || ATLS_STEPS[0];

  return (
    <div className="atlas-comp-atls">
      <div className="atlas-atls-copy">
        <span className="atlas-schematic-tag">Schematic Demonstration · Marginal Survey</span>
        <p className="atlas-exhibit__copy">{workshop.description}</p>

        <div className="atlas-marginal-callouts" role="tablist" aria-label="ATLS Primary Survey steps">
          {ATLS_STEPS.map((st) => {
            const isActive = st.key === activeKey;
            return (
              <button
                key={st.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`atlas-callout-row ${isActive ? 'atlas-callout-row--active' : ''}`}
                onClick={() => setActiveKey(st.key)}
              >
                <span className="atlas-callout-key">{st.key}</span>
                <span className="atlas-callout-body">
                  <strong>{st.title}</strong>
                  <span>{st.zone}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="atls-callouts">
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.68rem', color: '#E65B3C', textTransform: 'uppercase' }}>
            ACTIVE NODE · {active.key} ({active.zone})
          </div>
          <span style={{ fontSize: '0.94rem', color: '#173C36', lineHeight: 1.55 }}>{active.detail}</span>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <button type="button" className="atlas-btn-primary" onClick={onRegister}>
            Register for {workshop.code}
          </button>
        </div>
      </div>

      <div className="atlas-atls-plate-col">
        <div className="atls-plate-box">
          <img
            src="/atlas/frontispiece-plate.webp"
            alt="ATLS anatomical thoracic and cervical survey engraving"
            className="atlas-plate-img"
          />
          <span className="atlas-plate-caption">
            FIG. I · A–B–C–D–E ANATOMICAL LANDMARKS ({active.key})
          </span>
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT II — MICROSURGICAL SUTURING (Wide Horizontal Macro Seam)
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

  const gap = (1 - tension) * 58;
  const leftEdge = 320 - gap;
  const rightEdge = 320 + gap;
  const sag = (1 - tension) * 32;

  return (
    <div className="atlas-comp-suture">
      <div className="suture-stage-wide">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="atlas-schematic-tag">Schematic Simulation · Macro Tissue Approximation</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', color: '#173C36' }}>
            TENSION INDEX: {Math.round(tension * 100)}%
          </span>
        </div>

        <svg
          ref={svgRef}
          viewBox="0 0 640 190"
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
          <path
            d={`M 0 18 L ${leftEdge} 18 Q ${leftEdge - 8} 95 ${leftEdge} 172 L 0 172 Z`}
            fill="#E4DBD3"
            stroke="#173C36"
            strokeWidth="1.5"
          />
          <path
            d={`M 640 18 L ${rightEdge} 18 Q ${rightEdge + 8} 95 ${rightEdge} 172 L 640 172 Z`}
            fill="#E4DBD3"
            stroke="#173C36"
            strokeWidth="1.5"
          />

          {[42, 76, 114, 148].map((y) => (
            <g key={y}>
              <path
                d={`M ${leftEdge - 42} ${y} Q 320 ${y + sag} ${rightEdge + 42} ${y}`}
                fill="none"
                stroke="#173C36"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx={leftEdge - 42} cy={y} r="3.4" fill="#E65B3C" />
              <circle cx={rightEdge + 42} cy={y} r="2.2" fill="#173C36" />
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
          <span style={{ fontSize: '0.84rem', color: '#173C36' }}>
            {tension > 0.8
              ? 'Edges approximated cleanly without strangulation.'
              : 'Drag horizontally across the wound seam or press Approximate Wound.'}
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
          <button type="button" className="atlas-btn-primary" onClick={onRegister}>
            Register for {workshop.code}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT III — 12-LEAD ECG (Panoramic Strip Behind Oversized Typography)
   ====================================================== */
type RhythmMode = 'sinus' | 'stemi' | 'vtach' | 'chb';

const RHYTHM_MODES: Array<{ id: RhythmMode; label: string; bpm: string; note: string }> = [
  { id: 'sinus', label: 'Normal Sinus', bpm: '72 BPM', note: 'Regular narrow QRS · upright P preceding every QRS complex.' },
  { id: 'stemi', label: 'Anterior STEMI', bpm: '96 BPM', note: 'Pronounced convex ST-segment elevation across precordial V1–V4.' },
  { id: 'vtach', label: 'VTach', bpm: '172 BPM', note: 'Wide-complex monomorphic ventricular tachycardia.' },
  { id: 'chb', label: 'Complete Heart Block', bpm: '38 BPM', note: 'AV dissociation: independent atrial P waves & slow escape rhythm.' },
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

export function EcgExhibitComposition({
  workshop,
  onRegister,
}: {
  workshop: WorkshopEntry;
  onRegister: () => void;
}) {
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
      const midY = ch * 0.62;
      const amp = ch * 0.38;

      ctx.beginPath();
      const step = Math.max(2, Math.floor(cw / 420));
      for (let x = 0; x <= cw; x += step) {
        const t = x / cw + phase;
        const y = midY - sampleRhythmY(t, modeRef.current) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(23, 60, 54, 0.85)';
      ctx.lineWidth = 2.4 * dpr;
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
    <div className="atlas-comp-ecg">
      <div className="ecg-panoramic-hero">
        <canvas ref={canvasRef} className="ecg-panoramic-canvas" />
        <div className="ecg-panoramic-type">
          <span className="atlas-schematic-tag">Schematic Demonstration · Live Strip Behind Display</span>
          <div className="ecg-bpm-display">
            <span>{active.bpm}</span>
            <span className="ecg-bpm-mode">{active.label}</span>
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
          </div>
          <p style={{ margin: '0.85rem 0 0 0', fontSize: '0.94rem', color: '#202522' }}>
            {active.note} — {workshop.description}
          </p>
        </div>

        <button type="button" className="atlas-btn-primary" onClick={onRegister}>
          Register for {workshop.code}
        </button>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT IV — eFAST ULTRASOUND (Side-by-Side Comparative Diptych)
   ====================================================== */
const EFAST_WINDOWS = [
  { id: 'pericardial', label: 'Pericardial', x: 52, y: 37, finding: 'Subxiphoid view inspecting fibrous pericardium for anechoic tamponade collection.' },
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
      {/* Left Diptych Leaf: Surface Anatomy + Live Aperture Lens */}
      <div className="diptych-leaf">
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
      </div>

      {/* Right Diptych Leaf: Comparative Sonographic Window Inspector */}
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

        <div style={{ marginTop: '1.5rem' }}>
          <button type="button" className="atlas-btn-primary" onClick={onRegister}>
            Register for {workshop.code}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT V — ESCAPE ROOM (Centered Intimate Archival Folio + Vermilion Seal)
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
      <div className="folio-envelope">
        <span className="atlas-schematic-tag">Schematic Simulation · Sealed Archival Case Folio</span>
        <p className="atlas-exhibit__copy" style={{ marginTop: '0.75rem', textAlign: 'center', marginInline: 'auto', maxWidth: '52ch' }}>
          {workshop.description}
        </p>

        <div className="folio-card" style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          {!unsealed ? (
            <>
              <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.95rem', color: '#202522' }}>
                Patient vitals and toxicology panel remain sealed under protocol. Break the wax seal to preview the opening bedside finding.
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
              <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.95rem', color: '#173C36', fontWeight: 600 }}>
                Clue 01: BP 84/52 mmHg · HR 128 bpm · Widened mediastinum on upright film.
              </p>
              <p style={{ margin: '0 0 1.2rem 0', fontSize: '0.88rem', color: '#36413D' }}>
                Teams decode sequential diagnostic locks inside the Escape Room to stabilize the patient before time expires.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="atlas-preset-pill"
                  onClick={() => setUnsealed(false)}
                >
                  Re-seal Case Folio
                </button>
                <button type="button" className="atlas-btn-primary" onClick={onRegister}>
                  Register for {workshop.code}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ======================================================
   EXHIBIT VI — ABSTRACT PREP CLINIC (Split Typographic IMRAD Transformation)
   ====================================================== */
const IMRAD_BLOCKS = [
  { tag: '01 · INTRODUCTION', text: 'Clinical rationale & clear hypothesis framing (respecting 500 / 1,000 word limits).' },
  { tag: '02 · AIMS & OBJECTIVES', text: 'Explicit primary & secondary clinical endpoints before data collection.' },
  { tag: '03 · METHODOLOGY', text: 'IEC approval + study design with zero college identifiers under anonymity.' },
  { tag: '04 · RESULTS & CONCLUSION', text: 'Biostatistics summary + numbered Vancouver [1] citations.' },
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
    Flip.from(st, { duration: 0.38, ease: 'power3.out', stagger: 0.04 });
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
        <span className="atlas-schematic-tag">Illustrative Formatting Model · 20 Jan 2027 Deadline</span>
        <blockquote className="clinic-pullquote">
          “Precision in research begins before the podium: anonymised institutions, verified IEC ethics, and disciplined Vancouver referencing.”
        </blockquote>
        <div className="clinic-top-actions">
          <p className="atlas-exhibit__copy" style={{ margin: 0 }}>{workshop.description}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <button
              type="button"
              className="atlas-preset-pill atlas-preset-pill--active"
              onClick={toggle}
            >
              {calibrated ? 'Scatter Draft Notes' : 'Calibrate IMRAD Structure'}
            </button>
            <button type="button" className="atlas-btn-primary" onClick={onRegister}>
              Register for {workshop.code}
            </button>
          </div>
        </div>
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
