import { ATLS_LANDMARKS, ATLS_VIEWBOX } from '../../data/atlsLandmarks';

interface OverlayProps {
  paused?: boolean;
}

/**
 * A — Airway & C-Spine Protection (atls-airway.svg)
 * Registered directly against cervical (y: 487..631) and upper mediastinal (y: 668..835) landmarks.
 */
export function AtlsAirwaySvg({ paused }: OverlayProps) {
  const { cx } = ATLS_LANDMARKS.neck;
  return (
    <svg
      viewBox={ATLS_VIEWBOX}
      className={`atls-svg-overlay ${paused ? 'atls-svg-overlay--paused' : ''}`}
      aria-hidden="true"
    >
      {/* Inline C-Spine Stabilization Lateral Rails */}
      <g stroke="#173C36" strokeWidth="3.5" strokeDasharray="10 8" fill="none" opacity="0.72">
        <line x1={cx - 102} y1="455" x2={cx - 102} y2="645" />
        <line x1={cx + 102} y1="455" x2={cx + 102} y2="645" />
        <rect x={cx - 88} y="482" width="176" height="150" rx="18" fill="rgba(23, 60, 54, 0.08)" stroke="rgba(23, 60, 54, 0.45)" strokeWidth="2.5" strokeDasharray="none" />
      </g>

      {/* Naso-oropharyngeal airway curve + Tracheal Conduit down to Carina */}
      <path
        d={`M ${cx} 352 Q ${cx - 18} 405 ${cx} 468 L ${cx} 798`}
        fill="none"
        stroke="#E65B3C"
        strokeWidth="22"
        strokeLinecap="round"
        opacity="0.22"
      />
      <path
        d={`M ${cx - 13} 472 L ${cx - 13} 792 L ${cx - 72} 848 M ${cx + 13} 472 L ${cx + 13} 792 L ${cx + 72} 848`}
        fill="none"
        stroke="#E65B3C"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Tracheal Cartilage Rings */}
      {[498, 524, 550, 576, 602, 628, 654, 680, 706, 732, 758, 780].map((ry) => (
        <line
          key={ry}
          x1={cx - 13}
          y1={ry}
          x2={cx + 13}
          y2={ry}
          stroke="#C8371E"
          strokeWidth="3"
        />
      ))}

      {/* Gentle Airway Patency Flow Pulse */}
      <circle cx={cx} cy="560" r="8" fill="#E65B3C" className="atls-anim-pulse" />
    </svg>
  );
}

/**
 * B — Breathing & Ventilation (atls-breathing.svg)
 * Registered strictly inside left/right pleural ribcage boundaries (y: 650..1075).
 */
export function AtlsBreathingSvg({ paused }: OverlayProps) {
  const { cx } = ATLS_LANDMARKS.thorax;
  return (
    <svg
      viewBox={ATLS_VIEWBOX}
      className={`atls-svg-overlay ${paused ? 'atls-svg-overlay--paused' : ''}`}
      aria-hidden="true"
    >
      {/* Conducting Trachea + Mainstem Bronchi */}
      <path
        d={`M ${cx} 540 V 795 M ${cx} 795 L ${cx - 88} 855 M ${cx} 795 L ${cx + 88} 855`}
        fill="none"
        stroke="#173C36"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Anatomical Right & Left Pulmonary Silhouettes with Restrained Breath Excursion */}
      <g className="atls-anim-breathe" style={{ transformOrigin: `${cx}px 855px` }}>
        {/* Anatomical Right Lung (viewer's left) — shorter basal liver dome */}
        <path
          d={`M ${cx - 42} 662
              C ${cx - 95} 658, ${cx - 178} 728, ${cx - 210} 835
              C ${cx - 232} 918, ${cx - 228} 1005, ${cx - 215} 1046
              Q ${cx - 125} 1008 ${cx - 45} 1032
              C ${cx - 34} 935, ${cx - 28} 772, ${cx - 42} 662 Z`}
          fill="rgba(23, 60, 54, 0.22)"
          stroke="#173C36"
          strokeWidth="4.5"
        />
        {/* Anatomical Right Oblique & Horizontal Fissures */}
        <path
          d={`M ${cx - 196} 830 Q ${cx - 120} 845 ${cx - 46} 870`}
          fill="none"
          stroke="#E65B3C"
          strokeWidth="2.8"
          strokeDasharray="8 6"
        />

        {/* Anatomical Left Lung (viewer's right) — cardiac notch relief */}
        <path
          d={`M ${cx + 42} 662
              C ${cx + 95} 658, ${cx + 178} 728, ${cx + 210} 835
              C ${cx + 232} 918, ${cx + 228} 1018, ${cx + 215} 1062
              Q ${cx + 138} 1036 ${cx + 92} 1018
              C ${cx + 88} 948, ${cx + 45} 918, ${cx + 38} 855
              C ${cx + 34} 785, ${cx + 36} 725, ${cx + 42} 662 Z`}
          fill="rgba(23, 60, 54, 0.22)"
          stroke="#173C36"
          strokeWidth="4.5"
        />
        {/* Bilateral Pleural Decompression Landmarks (2nd ICS MCL / 4th–5th ICS) */}
        <circle cx={cx - 135} cy="770" r="9" fill="#E65B3C" />
        <circle cx={cx + 135} cy="770" r="9" fill="#E65B3C" />
      </g>
    </svg>
  );
}

/**
 * C — Circulation & Haemorrhage Control (atls-circulation.svg)
 * Registered across aortic arch, subclavian/brachial trunks, descending aorta, iliac/femoral bifurcation & pelvic compression axis.
 */
export function AtlsCirculationSvg({ paused }: OverlayProps) {
  const { cx } = ATLS_LANDMARKS.thorax;
  return (
    <svg
      viewBox={ATLS_VIEWBOX}
      className={`atls-svg-overlay ${paused ? 'atls-svg-overlay--paused' : ''}`}
      aria-hidden="true"
    >
      {/* Major Arterial & Pelvic Perfusing Tree */}
      <g fill="none" stroke="#C8371E" strokeLinecap="round" strokeLinejoin="round">
        {/* Aortic Arch + Ascending Root */}
        <path d={`M ${cx + 6} 825 V 742 Q ${cx - 8} 704 ${cx + 24} 735 V 1345`} strokeWidth="13" opacity="0.88" />
        {/* Bilateral Carotids */}
        <path d={`M ${cx - 14} 726 L ${cx - 26} 475 M ${cx + 22} 724 L ${cx + 28} 475`} strokeWidth="5.5" />
        {/* Subclavian -> Axillary -> Brachial into slightly abducted humeri */}
        <path d={`M ${cx - 22} 726 Q ${cx - 155} 675 ${cx - 320} 772 L ${cx - 365} 1125`} strokeWidth="6" />
        <path d={`M ${cx + 24} 728 Q ${cx + 155} 675 ${cx + 320} 772 L ${cx + 365} 1125`} strokeWidth="6" />
        {/* Iliac & Femoral Bifurcation terminated cleanly inside proximal femora */}
        <path d={`M ${cx} 1345 L ${cx - 155} 1590 L ${cx - 182} 1785`} strokeWidth="8.5" />
        <path d={`M ${cx} 1345 L ${cx + 155} 1590 L ${cx + 182} 1785`} strokeWidth="8.5" />
      </g>

      {/* Heart Cutaway Chamber Pulse */}
      <g className="atls-anim-pulse" style={{ transformOrigin: `${cx + 18}px 895px` }}>
        <path
          d={`M ${cx - 22} 812
              C ${cx - 48} 865, ${cx - 26} 945, ${cx + 16} 975
              C ${cx + 68} 996, ${cx + 98} 965, ${cx + 88} 912
              C ${cx + 76} 855, ${cx + 42} 795, ${cx - 22} 812 Z`}
          fill="rgba(200, 55, 30, 0.34)"
          stroke="#C8371E"
          strokeWidth="4.5"
        />
      </g>

      {/* Pelvic Ring Stabilization Line (Greater Trochanter Level) */}
      <rect
        x="458"
        y="1572"
        width="620"
        height="72"
        rx="8"
        fill="rgba(23, 60, 54, 0.14)"
        stroke="#173C36"
        strokeWidth="3.5"
        strokeDasharray="14 8"
      />
    </svg>
  );
}

/**
 * D — Disability / Neurological Evaluation (atls-disability.svg)
 * Registered strictly inside cranial vault (minY: 124..345), orbital pupils (y: 274), and spinal canal.
 */
export function AtlsDisabilitySvg({ paused }: OverlayProps) {
  const { cx } = ATLS_LANDMARKS.cranial;
  const { leftX, rightX, y: orbitY } = ATLS_LANDMARKS.orbits;

  return (
    <svg
      viewBox={ATLS_VIEWBOX}
      className={`atls-svg-overlay ${paused ? 'atls-svg-overlay--paused' : ''}`}
      aria-hidden="true"
    >
      {/* Brain Silhouette Inside Cranial Vault */}
      <path
        d={`M ${cx} 152
            C ${cx - 98} 152, ${cx - 122} 225, ${cx - 102} 288
            Q ${cx - 65} 324 ${cx - 14} 322
            Q ${cx + 65} 324 ${cx + 102} 288
            C ${cx + 122} 225, ${cx + 98} 152, ${cx} 152 Z`}
        fill="rgba(23, 60, 54, 0.24)"
        stroke="#173C36"
        strokeWidth="4"
      />

      {/* Descending Brainstem & Spinal Cord to Conus Medullaris */}
      <path
        d={`M ${cx} 322 V 1315`}
        fill="none"
        stroke="#E65B3C"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* Paired Nerve Root Filaments */}
      {[510, 575, 650, 740, 835, 930, 1025, 1120, 1215].map((ny) => (
        <g key={ny} stroke="rgba(230, 91, 60, 0.65)" strokeWidth="2.8" fill="none">
          <path d={`M ${cx} ${ny} Q ${cx - 58} ${ny + 22} ${cx - 98} ${ny + 42}`} />
          <path d={`M ${cx} ${ny} Q ${cx + 58} ${ny + 22} ${cx + 98} ${ny + 42}`} />
        </g>
      ))}

      {/* Bilateral Pupillary Light Reflex Target Rings Aligned to Orbits */}
      {[rightX, leftX].map((ox) => (
        <g key={ox} className="atls-anim-pulse">
          <circle cx={ox} cy={orbitY} r="18" fill="rgba(230, 91, 60, 0.18)" stroke="#E65B3C" strokeWidth="3.5" />
          <circle cx={ox} cy={orbitY} r="5.5" fill="#E65B3C" />
        </g>
      ))}
    </svg>
  );
}
