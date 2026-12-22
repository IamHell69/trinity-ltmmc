import { useState } from 'react';
import type { EventEntry } from '../../data/trinityData';

interface ArenaTectonicsProps {
  event: EventEntry;
}

/**
 * Architectural Monumentality Stage (Zero-WebGL):
 * All 12 disciplines possess distinct axonometric silhouettes with unified
 * upper-right Electric Cobalt directional lighting, Alabaster rim edges,
 * and cast ground shadows.
 */
export function ArenaTectonics({ event }: ArenaTectonicsProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setTilt({ x: nx, y: ny });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const rigStyle = {
    transform: `perspective(1100px) rotateX(${-tilt.y * 2.2}deg) rotateY(${tilt.x * 2.6}deg)`,
  };

  const renderArchitecture = () => {
    switch (event.tectonic) {
      /* 01. SYMPOSIUM — Step-terrace Brutalist Lectern Podium + Anonymity Baffle */
      case 'podium':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Symposium monumental podium architecture"
          >
            <defs>
              <linearGradient id="pod-cobalt" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3D5AFE" />
                <stop offset="100%" stopColor="#16299C" />
              </linearGradient>
              <linearGradient id="pod-stone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#262C3D" />
                <stop offset="100%" stopColor="#0D1018" />
              </linearGradient>
            </defs>
            {/* Floor shadow projection */}
            <polygon points="90,196 470,196 430,218 65,212" fill="rgba(5,7,12,0.72)" />
            {/* Stepped Base Plinth */}
            <polygon points="105,176 455,176 440,196 90,196" fill="#181D2B" stroke="rgba(238,236,229,0.18)" strokeWidth="1" />
            {/* Rear Obsidian Anonymity Baffle Monolith */}
            <polygon points="365,34 438,44 438,176 365,176" fill="#0B0E16" stroke="rgba(238,236,229,0.22)" strokeWidth="1" />
            <polygon points="365,34 385,24 456,34 438,44" fill="#1C2233" />
            <line x1="382" y1="68" x2="422" y2="72" stroke="#233FE8" strokeWidth="2.5" />
            <text x="401" y="114" textAnchor="middle" fill="#A3A9B8" fontSize="9.5" fontFamily="JetBrains Mono" letterSpacing="2">
              SEALED ID
            </text>
            {/* Left Flanking Cross-Exam Turret (+05:00 Q&A) */}
            <polygon points="122,92 198,84 198,176 122,176" fill="url(#pod-stone)" stroke="rgba(238,236,229,0.25)" strokeWidth="1" />
            <polygon points="122,92 142,80 214,74 198,84" fill="#2E354A" />
            <text x="160" y="132" textAnchor="middle" fill="#EEECE5" fontSize="22" fontFamily="Barlow Condensed" fontWeight="700">
              +05:00
            </text>
            <text x="160" y="150" textAnchor="middle" fill="#A3A9B8" fontSize="8.5" fontFamily="JetBrains Mono">
              Q&amp;A JURY
            </text>
            {/* Hero Central Cobalt Lectern (20:00) */}
            <polygon points="218,46 336,46 336,176 218,176" fill="url(#pod-cobalt)" stroke="#8DA0FF" strokeWidth="1.2" />
            <polygon points="218,46 242,32 356,32 336,46" fill="#526DFF" />
            <polygon points="336,46 356,32 356,162 336,176" fill="#13227D" />
            <text x="277" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="34" fontFamily="Barlow Condensed" fontWeight="800">
              20:00
            </text>
            <text x="277" y="128" textAnchor="middle" fill="rgba(255,255,255,0.85)" fontSize="9" fontFamily="JetBrains Mono" letterSpacing="1.6">
              SYMPOSIUM CLOCK
            </text>
          </svg>
        );

      /* 02. SYNTAX — Interlocking 3D Orthogonal Research Lattice */
      case 'lattice':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Syntax interlocking research lattice geometry"
          >
            {/* Cast Ground Shadow */}
            <ellipse cx="280" cy="202" rx="165" ry="12" fill="rgba(4,6,11,0.75)" />
            {/* Isometric Cube Frame Back Layer */}
            <g stroke="rgba(163,169,184,0.34)" strokeWidth="1.2" fill="none">
              <polygon points="280,26 408,74 408,162 280,206 152,162 152,74" />
              <line x1="280" y1="26" x2="280" y2="206" />
              <line x1="152" y1="74" x2="408" y2="162" />
              <line x1="408" y1="74" x2="152" y2="162" />
            </g>
            {/* Suspended Solid Voxel Cores (Interlocking Statistical Nodes) */}
            <g>
              <polygon points="184,78 232,60 280,78 232,96" fill="#3D5AFE" />
              <polygon points="184,78 232,96 232,142 184,124" fill="#233FE8" />
              <polygon points="232,96 280,78 280,124 232,142" fill="#152791" />
            </g>
            <g>
              <polygon points="292,54 344,36 392,54 344,72" fill="#EEECE5" />
              <polygon points="292,54 344,72 344,122 292,104" fill="#C9C7BE" />
              <polygon points="344,72 392,54 392,104 344,122" fill="#8C8D94" />
            </g>
            <g>
              <polygon points="240,122 296,102 348,122 296,142" fill="#283148" stroke="#A3A9B8" strokeWidth="1" />
              <polygon points="240,122 296,142 296,184 240,164" fill="#181D2B" stroke="rgba(238,236,229,0.2)" strokeWidth="1" />
              <polygon points="296,142 348,122 348,164 296,184" fill="#0E121C" />
            </g>
            <text x="148" y="48" fill="#A3A9B8" fontSize="9" fontFamily="JetBrains Mono" letterSpacing="1.6">
              P &lt; 0.05 · COHORT MATRIX
            </text>
            <text x="415" y="185" textAnchor="end" fill="#EEECE5" fontSize="10" fontFamily="JetBrains Mono" letterSpacing="1.4">
              METHODOLOGY × BIOSTATS
            </text>
          </svg>
        );

      /* 03. GLENMARK PANEL DISCUSSION — Five Converging Assembly Pylons + Central Light Plinth */
      case 'assembly':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Glenmark converging panel assembly architecture"
          >
            {/* Central Spotlight Cone */}
            <polygon points="225,18 335,18 375,194 185,194" fill="rgba(35,63,232,0.14)" />
            <ellipse cx="280" cy="194" rx="145" ry="14" fill="#0A0D14" stroke="rgba(35,63,232,0.45)" strokeWidth="1" />
            {/* 5 Radial Pylons Angled Toward Focal Plinth */}
            {[
              { x: 96, h: 122, w: 32, skew: 10, fill: '#1B2133', accent: false },
              { x: 158, h: 146, w: 34, skew: 6, fill: '#222A40', accent: false },
              { x: 261, h: 160, w: 38, skew: 0, fill: '#233FE8', accent: true },
              { x: 368, h: 146, w: 34, skew: -6, fill: '#222A40', accent: false },
              { x: 432, h: 122, w: 32, skew: -10, fill: '#1B2133', accent: false },
            ].map((pylon, idx) => (
              <g key={idx}>
                <polygon
                  points={`${pylon.x},${190 - pylon.h} ${pylon.x + pylon.w},${190 - pylon.h + pylon.skew} ${pylon.x + pylon.w},190 ${pylon.x},190`}
                  fill={pylon.fill}
                  stroke={pylon.accent ? '#8FA2FF' : 'rgba(238,236,229,0.28)'}
                  strokeWidth="1.2"
                />
                <polygon
                  points={`${pylon.x},${190 - pylon.h} ${pylon.x + 12},${182 - pylon.h} ${pylon.x + pylon.w + 12},${182 - pylon.h + pylon.skew} ${pylon.x + pylon.w},${190 - pylon.h + pylon.skew}`}
                  fill={pylon.accent ? '#5872FF' : '#2D354D'}
                />
              </g>
            ))}
            <text x="280" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily="Barlow Condensed" fontWeight="700" letterSpacing="2">
              PANEL
            </text>
            <text x="280" y="216" textAnchor="middle" fill="#A3A9B8" fontSize="9.5" fontFamily="JetBrains Mono" letterSpacing="1.8">
              FIVE CONVERGING VOICES · 1,000-WORD SELECTION
            </text>
          </svg>
        );

      /* 04. INCEPTO — Three Perspective Portal Gateways (22 Jan Online -> PLT -> Audi) */
      case 'gateways':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Incepto sequential portal gateways architecture"
          >
            {/* Runway Perspective Floor */}
            <polygon points="75,204 485,204 420,166 140,166" fill="#0B0E16" stroke="rgba(238,236,229,0.14)" strokeWidth="1" />
            {/* Gate I — Distant Portal */}
            <g>
              <path d="M108,186 V74 H196 V186 H178 V94 H126 V186 Z" fill="#181D2B" stroke="rgba(238,236,229,0.28)" strokeWidth="1.2" />
              <text x="152" y="138" textAnchor="middle" fill="#A3A9B8" fontSize="11" fontFamily="Barlow Condensed" fontWeight="700">
                GATE I · 22 JAN
              </text>
              <text x="152" y="152" textAnchor="middle" fill="#A3A9B8" fontSize="8" fontFamily="JetBrains Mono">
                ONLINE
              </text>
            </g>
            {/* Gate II — Mid PLT Portal */}
            <g>
              <path d="M232,192 V56 H328 V192 H306 V78 H254 V192 Z" fill="#21283B" stroke="rgba(238,236,229,0.38)" strokeWidth="1.2" />
              <text x="280" y="132" textAnchor="middle" fill="#EEECE5" fontSize="13" fontFamily="Barlow Condensed" fontWeight="700">
                GATE II · PLT
              </text>
              <text x="280" y="148" textAnchor="middle" fill="#A3A9B8" fontSize="8.5" fontFamily="JetBrains Mono">
                08:00 SCREEN
              </text>
            </g>
            {/* Gate III — Foreground Illuminated Electric Cobalt Portal */}
            <g>
              <path d="M362,198 V34 H468 V198 H442 V60 H388 V198 Z" fill="#233FE8" stroke="#8FA2FF" strokeWidth="1.4" />
              <polygon points="388,60 442,60 442,198 388,198" fill="rgba(35,63,232,0.18)" />
              <text x="415" y="128" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontFamily="Barlow Condensed" fontWeight="800">
                GATE III
              </text>
              <text x="415" y="146" textAnchor="middle" fill="#EEECE5" fontSize="9" fontFamily="JetBrains Mono">
                AUDITORIUM
              </text>
            </g>
          </svg>
        );

      /* 05. GENXYS — Monumental Opposing Cantilevered Tribunes Across Razor Chasm */
      case 'tribunes':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Genxys opposing debate tribunes architecture"
          >
            {/* Chasm Shadow */}
            <polygon points="268,20 292,20 286,214 274,214" fill="#05070C" />
            {/* Left Tribune — FOR (Electric Cobalt Extruded Cantilever) */}
            <g>
              <polygon points="56,36 258,66 258,186 56,198" fill="#233FE8" stroke="#8DA0FF" strokeWidth="1.2" />
              <polygon points="56,36 86,22 272,50 258,66" fill="#4C68FF" />
              <polygon points="258,66 272,50 272,172 258,186" fill="#13227D" />
              <text x="92" y="114" fill="#FFFFFF" fontSize="42" fontFamily="Barlow Condensed" fontWeight="800" letterSpacing="2">
                FOR
              </text>
              <text x="92" y="156" fill="rgba(255,255,255,0.85)" fontSize="9.5" fontFamily="JetBrains Mono">
                AFFIRMATIVE · ≤1,000 WORDS
              </text>
            </g>
            {/* Right Tribune — AGAINST (Alabaster Concrete Extruded Cantilever) */}
            <g>
              <polygon points="302,66 504,36 504,198 302,186" fill="#EEECE5" stroke="#FFFFFF" strokeWidth="1.2" />
              <polygon points="288,50 474,22 504,36 302,66" fill="#FFFFFF" />
              <polygon points="288,50 302,66 302,186 288,172" fill="#A9A8A1" />
              <text x="468" y="114" textAnchor="end" fill="#10131C" fontSize="42" fontFamily="Barlow Condensed" fontWeight="800" letterSpacing="2">
                AGAINST
              </text>
              <text x="468" y="156" textAnchor="end" fill="#2B3040" fontSize="9.5" fontFamily="JetBrains Mono">
                NEGATIVE · VANCOUVER [1]
              </text>
            </g>
          </svg>
        );

      /* 06. MUN — Semicircular Tiered Diplomatic Amphitheatre */
      case 'chamber':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="MUN semicircular deliberative chamber architecture"
          >
            {/* Concentric Stepped Tiered Semi-Circular Seating Arcs */}
            <path d="M 88 186 A 192 142 0 0 1 472 186" fill="none" stroke="rgba(238,236,229,0.22)" strokeWidth="16" strokeDasharray="34 6" />
            <path d="M 130 186 A 150 108 0 0 1 430 186" fill="none" stroke="rgba(163,169,184,0.34)" strokeWidth="14" strokeDasharray="28 5" />
            <path d="M 174 186 A 106 74 0 0 1 386 186" fill="none" stroke="#233FE8" strokeWidth="12" strokeDasharray="22 4" />
            {/* Central Diplomatic Dias & Meridian Wireframe */}
            <circle cx="280" cy="176" r="34" fill="#141824" stroke="#EEECE5" strokeWidth="1.4" />
            <ellipse cx="280" cy="176" rx="14" ry="34" fill="none" stroke="#233FE8" strokeWidth="1.2" />
            <line x1="246" y1="176" x2="314" y2="176" stroke="rgba(238,236,229,0.45)" strokeWidth="1" />
            <text x="280" y="34" textAnchor="middle" fill="#EEECE5" fontSize="12" fontFamily="Barlow Condensed" fontWeight="700" letterSpacing="3">
              DELIBERATIVE ASSEMBLY · PLT 10:00–17:00
            </text>
          </svg>
        );

      /* 07. DIAGKNOWS — Extruded 19-Subject Brutalist Relief Cassette Wall */
      case 'matrix':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Diagknows 19 MBBS subjects relief matrix"
          >
            <polygon points="85,196 475,196 458,214 68,214" fill="rgba(5,7,12,0.75)" />
            {Array.from({ length: 20 }).map((_, idx) => {
              const col = idx % 5;
              const row = Math.floor(idx / 5);
              const x = 104 + col * 72;
              const y = 26 + row * 42;
              const isAll19 = idx === 19;
              const isRaised = idx % 4 === 0 || isAll19;
              const w = 62;
              const h = 32;
              const dz = isRaised ? 8 : 3;
              return (
                <g key={idx} transform={`translate(${isRaised ? -dz : 0}, ${isRaised ? -dz : 0})`}>
                  <polygon
                    points={`${x},${y + h} ${x + w},${y + h} ${x + w + dz},${y + h + dz} ${x + dz},${y + h + dz}`}
                    fill="#080A11"
                  />
                  <polygon
                    points={`${x + w},${y} ${x + w + dz},${y + dz} ${x + w + dz},${y + h + dz} ${x + w},${y + h}`}
                    fill={isRaised ? '#142694' : '#121622'}
                  />
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    fill={isRaised ? '#233FE8' : '#191E2D'}
                    stroke={isRaised ? '#8EA1FF' : 'rgba(238,236,229,0.22)'}
                    strokeWidth="1"
                  />
                  <text
                    x={x + w / 2}
                    y={y + 20}
                    textAnchor="middle"
                    fill={isRaised ? '#FFFFFF' : '#A3A9B8'}
                    fontSize={isAll19 ? '10' : '11'}
                    fontFamily="JetBrains Mono"
                    fontWeight={isRaised ? '700' : '500'}
                  >
                    {isAll19 ? 'ALL 19' : String(idx + 1).padStart(2, '0')}
                  </text>
                </g>
              );
            })}
          </svg>
        );

      /* 08. PAPER PRESENTATION — Staggered Standing Alabaster Manuscript Folios */
      case 'manuscript':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Paper presentation layered manuscript planes"
          >
            <polygon points="105,198 460,198 442,214 88,214" fill="rgba(5,7,12,0.75)" />
            {[
              { x: 112, y: 50, h: 146, bg: '#1B2133', txt: '#A3A9B8', tag: 'IMRAD' },
              { x: 174, y: 40, h: 156, bg: '#262F48', txt: '#EEECE5', tag: 'IEC' },
              { x: 238, y: 30, h: 166, bg: '#233FE8', txt: '#FFFFFF', tag: 'UG PAPER' },
              { x: 304, y: 36, h: 160, bg: '#EEECE5', txt: '#10131C', tag: 'PG PAPER' },
              { x: 370, y: 46, h: 150, bg: '#202638', txt: '#A3A9B8', tag: 'VANCOUVER' },
            ].map((folio, idx) => (
              <g key={idx}>
                <polygon
                  points={`${folio.x},${folio.y} ${folio.x + 76},${folio.y + 10} ${folio.x + 76},${folio.y + folio.h} ${folio.x},${folio.y + folio.h}`}
                  fill={folio.bg}
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1"
                />
                <line
                  x1={folio.x + 12}
                  y1={folio.y + 38}
                  x2={folio.x + 62}
                  y2={folio.y + 44}
                  stroke={folio.txt}
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
                <line
                  x1={folio.x + 12}
                  y1={folio.y + 52}
                  x2={folio.x + 54}
                  y2={folio.y + 58}
                  stroke={folio.txt}
                  strokeOpacity="0.3"
                  strokeWidth="1.5"
                />
                <text
                  x={folio.x + 12}
                  y={folio.y + 26}
                  fill={folio.txt}
                  fontSize="9.5"
                  fontFamily="JetBrains Mono"
                  fontWeight="700"
                >
                  {folio.tag}
                </text>
              </g>
            ))}
          </svg>
        );

      /* 09. POSTER PRESENTATION — Perspective Exhibition Colonnade */
      case 'gallery':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Poster presentation perspective exhibition gallery"
          >
            {/* Gallery Floor Plane */}
            <polygon points="75,204 485,204 435,168 125,168" fill="#0B0E16" />
            {/* 4 Angled Exhibition Bays in Perspective */}
            {[
              { x1: 88, x2: 170, topY1: 38, topY2: 52, accent: false, title: 'UG I' },
              { x1: 186, x2: 266, topY1: 52, topY2: 64, accent: true, title: 'SCI-BOARD' },
              { x1: 294, x2: 374, topY1: 64, topY2: 52, accent: false, title: 'PG II' },
              { x1: 390, x2: 472, topY1: 52, topY2: 38, accent: false, title: 'EXHIBIT' },
            ].map((panel, i) => (
              <g key={i}>
                {/* Floor Spotlight Pool */}
                <ellipse cx={(panel.x1 + panel.x2) / 2} cy="196" rx="34" ry="6" fill={panel.accent ? 'rgba(35,63,232,0.45)' : 'rgba(238,236,229,0.08)'} />
                <polygon
                  points={`${panel.x1},${panel.topY1} ${panel.x2},${panel.topY2} ${panel.x2},184 ${panel.x1},192`}
                  fill={panel.accent ? '#233FE8' : '#181E2E'}
                  stroke={panel.accent ? '#8EA1FF' : 'rgba(238,236,229,0.28)'}
                  strokeWidth="1.2"
                />
                <rect
                  x={panel.x1 + 12}
                  y={Math.max(panel.topY1, panel.topY2) + 18}
                  width="54"
                  height="42"
                  fill={panel.accent ? '#EEECE5' : 'rgba(238,236,229,0.12)'}
                />
                <text
                  x={(panel.x1 + panel.x2) / 2}
                  y={166}
                  textAnchor="middle"
                  fill={panel.accent ? '#FFFFFF' : '#A3A9B8'}
                  fontSize="9"
                  fontFamily="JetBrains Mono"
                >
                  {panel.title}
                </text>
              </g>
            ))}
          </svg>
        );

      /* 10. CASE PRESENTATION — Elevated Clinical Evidence Tomography Planes */
      case 'evidence':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Case presentation diagnostic evidence strata"
          >
            {/* Bottom Shadow & Plinth */}
            <polygon points="150,184 375,184 420,208 110,208" fill="rgba(5,7,12,0.8)" />
            {/* 4 Inclined Diagnostic Slice Strata */}
            {[
              { dy: 148, fill: '#171C2A', stroke: 'rgba(238,236,229,0.24)', lbl: 'HISTORY & VITALS' },
              { dy: 112, fill: '#1E2538', stroke: 'rgba(238,236,229,0.34)', lbl: 'IMAGING & LABS' },
              { dy: 76, fill: '#233FE8', stroke: '#8EA1FF', lbl: 'DIFFERENTIAL DX' },
              { dy: 40, fill: '#EEECE5', stroke: '#FFFFFF', lbl: 'JURY DEFENSE', darkTxt: true },
            ].map((slice, i) => (
              <g key={i}>
                <polygon
                  points={`165,${slice.dy} 395,${slice.dy - 14} 430,${slice.dy + 10} 135,${slice.dy + 24}`}
                  fill={slice.fill}
                  stroke={slice.stroke}
                  strokeWidth="1.2"
                />
                <text
                  x="282"
                  y={slice.dy + 9}
                  textAnchor="middle"
                  fill={slice.darkTxt ? '#10131C' : '#FFFFFF'}
                  fontSize="10"
                  fontFamily="JetBrains Mono"
                  fontWeight="700"
                  letterSpacing="1.5"
                >
                  {slice.lbl}
                </text>
              </g>
            ))}
          </svg>
        );

      /* 11. MEDINOVA — Exploded Modular Healthcare Innovation Pavilions */
      case 'modular':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Medinova expanding modular architecture"
          >
            <ellipse cx="280" cy="204" rx="150" ry="11" fill="rgba(5,7,12,0.75)" />
            {/* Expansion Axes */}
            <line x1="120" y1="114" x2="440" y2="114" stroke="rgba(238,236,229,0.22)" strokeDasharray="4 4" />
            <line x1="280" y1="22" x2="280" y2="196" stroke="rgba(35,63,232,0.55)" strokeDasharray="4 4" />
            {/* Left Exploded Module */}
            <rect x="108" y="84" width="94" height="62" fill="#1C2233" stroke="rgba(238,236,229,0.34)" strokeWidth="1.2" />
            <text x="155" y="119" textAnchor="middle" fill="#A3A9B8" fontSize="9.5" fontFamily="JetBrains Mono">
              CLINICAL NEED
            </text>
            {/* Central Elevated Cobalt Core */}
            <polygon points="222,64 338,64 338,162 222,162" fill="#233FE8" stroke="#8FA2FF" strokeWidth="1.4" />
            <polygon points="222,64 244,48 358,48 338,64" fill="#506BFF" />
            <polygon points="338,64 358,48 358,146 338,162" fill="#152791" />
            <text x="280" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontFamily="Barlow Condensed" fontWeight="800" letterSpacing="1.5">
              PROTOTYPE
            </text>
            <text x="280" y="130" textAnchor="middle" fill="#EEECE5" fontSize="8.5" fontFamily="JetBrains Mono">
              MEDINOVA CORE
            </text>
            {/* Right Exploded Module */}
            <rect x="364" y="84" width="94" height="62" fill="#EEECE5" stroke="#FFFFFF" strokeWidth="1.2" />
            <text x="411" y="119" textAnchor="middle" fill="#10131C" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="700">
              IMPACT PITCH
            </text>
          </svg>
        );

      /* 12. THE MEDICAL ESCAPE ROOM — Sealed Blast Vault Separating Along Cobalt Fissure */
      case 'vault':
        return (
          <svg
            viewBox="0 0 560 230"
            className="tectonic-svg"
            role="img"
            aria-label="Medical Escape Room separating architectural vault doors"
          >
            {/* Illuminated Electric Cobalt Pressurized Fissure Behind Vault Doors */}
            <defs>
              <linearGradient id="vault-beam" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="rgba(35,63,232,0)" />
                <stop offset="50%" stopColor="rgba(110,140,255,0.95)" />
                <stop offset="100%" stopColor="rgba(35,63,232,0)" />
              </linearGradient>
            </defs>
            <rect x="244" y="22" width="72" height="184" fill="url(#vault-beam)" />
            {/* Left Heavy Slab */}
            <g>
              <polygon points="88,28 266,28 266,198 88,198" fill="#151926" stroke="rgba(238,236,229,0.28)" strokeWidth="1.2" />
              <line x1="112" y1="68" x2="266" y2="68" stroke="#233FE8" strokeWidth="3" />
              <line x1="112" y1="158" x2="266" y2="158" stroke="#233FE8" strokeWidth="3" />
              <text x="176" y="118" textAnchor="middle" fill="#A3A9B8" fontSize="14" fontFamily="Barlow Condensed" fontWeight="700" letterSpacing="2">
                CHAMBER SEAL
              </text>
            </g>
            {/* Central Razor Light Gap */}
            <rect x="275" y="22" width="10" height="184" fill="#FFFFFF" />
            {/* Right Heavy Slab */}
            <g>
              <polygon points="294,28 472,28 472,198 294,198" fill="#191E2E" stroke="rgba(238,236,229,0.28)" strokeWidth="1.2" />
              <line x1="294" y1="68" x2="448" y2="68" stroke="#EEECE5" strokeWidth="2.5" strokeOpacity="0.6" />
              <line x1="294" y1="158" x2="448" y2="158" stroke="#EEECE5" strokeWidth="2.5" strokeOpacity="0.6" />
              <text x="383" y="118" textAnchor="middle" fill="#EEECE5" fontSize="14" fontFamily="Barlow Condensed" fontWeight="700" letterSpacing="2">
                TIMED TRIAGE
              </text>
            </g>
          </svg>
        );
    }
  };

  return (
    <div
      className="tectonic-assembly"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <div className="tectonic-stage-rig" style={rigStyle}>
        {renderArchitecture()}
      </div>
    </div>
  );
}
