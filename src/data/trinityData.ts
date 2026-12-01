export interface SectionMeta {
  id: string;
  label: string;
  anatomyType: 'cranium' | 'neural' | 'spine' | 'axial' | 'horizon';
}

export const LANDING_SECTIONS: SectionMeta[] = [
  {
    id: 'dashboard-hero',
    label: 'TRINITY',
    anatomyType: 'cranium',
  },
  {
    id: 'about-trinity',
    label: 'The Summit',
    anatomyType: 'neural',
  },
  {
    id: 'about-ltmmc',
    label: 'LTMMC 1964',
    anatomyType: 'spine',
  },
  {
    id: 'three-pillars',
    label: 'Pillars',
    anatomyType: 'axial',
  },
  {
    id: 'institutional-horizon',
    label: 'Horizon',
    anatomyType: 'horizon',
  },
];

export interface PortalTrack {
  id: string;
  title: string;
  route: string;
  summary: string;
  meta: string;
}

export const PORTAL_TRACKS: PortalTrack[] = [
  {
    id: 'events',
    title: 'Events',
    route: '/events',
    summary:
      'Diagnostic grand rounds, bioethics parliamentary debates, fine arts salons, and amphitheatre performances.',
    meta: '24 Formats',
  },
  {
    id: 'workshops',
    title: 'Workshops',
    route: '/workshops',
    summary:
      'Hands-on trauma simulation suites, microsurgical suturing labs, and emergency bedside diagnostics.',
    meta: '14 Clinical Labs',
  },
  {
    id: 'tedx',
    title: 'TEDx LTMMC',
    route: '/tedx',
    summary:
      'Independent symposium uniting frontline surgeons, neuroscientists, medical ethicists, and storytellers.',
    meta: '8 Keynotes',
  },
];

export interface EventEntry {
  code: string;
  category: string;
  title: string;
  description: string;
  venue: string;
  schedule: string;
}

export const EVENTS_DATA: EventEntry[] = [
  {
    code: 'EVT-01',
    category: 'Clinical Quiz',
    title: 'Mediquiz: Grand Rounds',
    description:
      'Multi-stage diagnostic showdown testing rapid clinical reasoning across internal medicine, trauma surgery, and pathology.',
    venue: 'LTMMC Main Auditorium',
    schedule: 'Day 01 · 10:00 IST',
  },
  {
    code: 'EVT-02',
    category: 'Literary & Debate',
    title: 'The Hippocratic Forum',
    description:
      'Parliamentary medical ethics debate dissecting AI triage, organ allocation, and frontier bioethics.',
    venue: 'College Council Hall',
    schedule: 'Day 01 · 15:30 IST',
  },
  {
    code: 'EVT-03',
    category: 'Performing Arts',
    title: 'Synapse Stage & Symphony',
    description:
      'Inter-collegiate choreography, classical fusion ensembles, and theatrical showcases beneath the Sion night sky.',
    venue: 'Central Amphitheatre',
    schedule: 'Day 02 · 19:00 IST',
  },
  {
    code: 'EVT-04',
    category: 'Visual & Fine Arts',
    title: 'Anatomia Illustration Salon',
    description:
      'Curated exhibition of anatomical sketching, clinical photography, and medical humanities installations.',
    venue: 'Museum Gallery Wing',
    schedule: 'Day 01–03 · All Day',
  },
];

export const WORKSHOPS_DATA: EventEntry[] = [
  {
    code: 'WRK-01',
    category: 'Emergency & Trauma',
    title: 'Code Red: ATLS Trauma Triage',
    description:
      'High-fidelity polytrauma stabilization, airway management, and rapid shock protocol drills led by Sion Trauma faculty.',
    venue: 'Sion Trauma Simulation Suite',
    schedule: 'Day 01 · 09:00 IST',
  },
  {
    code: 'WRK-02',
    category: 'Surgical Craft',
    title: 'Microsurgical Knot & Suturing Lab',
    description:
      'Hands-on instrument handling, interrupted and subcuticular closure techniques, and vascular anastomosis practice.',
    venue: 'Skill Lab Block B',
    schedule: 'Day 02 · 11:00 IST',
  },
  {
    code: 'WRK-03',
    category: 'Cardiology',
    title: '12-Lead ECG & Arrhythmia Mastery',
    description:
      'Systematic axis interpretation, ischemic localization, and acute lethal rhythm recognition on real case strips.',
    venue: 'Lecture Theatre II',
    schedule: 'Day 02 · 14:30 IST',
  },
  {
    code: 'WRK-04',
    category: 'Point-of-Care',
    title: 'eFAST & Bedside Ultrasound',
    description:
      'Focused bedside sonography for rapid assessment of thoracic and abdominal trauma emergencies.',
    venue: 'Radiology Seminar Room',
    schedule: 'Day 03 · 10:30 IST',
  },
];

export const TEDX_DATA: EventEntry[] = [
  {
    code: 'TDX-01',
    category: 'Trauma & Systems',
    title: 'The Golden Hour at Scale',
    description:
      'Designing high-velocity public trauma corridors that save lives inside India’s busiest municipal emergency wards.',
    venue: 'TEDx Red Circle Stage',
    schedule: 'Keynote Session I',
  },
  {
    code: 'TDX-02',
    category: 'Neuroscience',
    title: 'Mapping the Resilient Mind',
    description:
      'Exploring neuroplasticity, precision neuro-rehabilitation, and the architecture of human recovery.',
    venue: 'TEDx Red Circle Stage',
    schedule: 'Keynote Session II',
  },
  {
    code: 'TDX-03',
    category: 'Humanities & Care',
    title: 'Beyond the Chart: Narrative Medicine',
    description:
      'Why listening remains the sharpest diagnostic instrument in an era of algorithmic clinical decision systems.',
    venue: 'TEDx Red Circle Stage',
    schedule: 'Keynote Session III',
  },
];
