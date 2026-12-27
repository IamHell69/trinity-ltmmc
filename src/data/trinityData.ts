export interface SectionMeta {
  id: string;
  label: string;
}

export const LANDING_SECTIONS: SectionMeta[] = [
  { id: 'dashboard-hero', label: 'TRINITY' },
  { id: 'about-trinity', label: 'The Summit' },
  { id: 'about-ltmmc', label: 'LTMMC 1964' },
  { id: 'three-pillars', label: 'Pillars' },
  { id: 'institutional-horizon', label: 'Horizon' },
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
      'Quizzes, Symposium, Paper/Poster/Case presentations, Genxys debate, Glenmark panel, Medinova, MUN, and The Medical Escape Room.',
    meta: '12 Flagship Formats',
  },
  {
    id: 'workshops',
    title: 'Workshops',
    route: '/workshops',
    summary:
      'Hands-on trauma simulation suites, microsurgical suturing labs, escape-room triage, and academic abstract clinics.',
    meta: '6 Interactive Exhibits',
  },
  {
    id: 'tedx',
    title: 'TEDx LTMMC',
    route: '/tedx',
    summary:
      'Independent symposium uniting frontline surgeons, neuroscientists, medical ethicists, and storytellers.',
    meta: 'Edition 01 · The First X',
  },
];

export type EventCategory =
  | 'Quizzes'
  | 'Presentations'
  | 'Debate & Panel'
  | 'Interactive & MUN';

export type TectonicArchetype =
  | 'podium'
  | 'lattice'
  | 'assembly'
  | 'gateways'
  | 'tribunes'
  | 'chamber'
  | 'matrix'
  | 'manuscript'
  | 'gallery'
  | 'evidence'
  | 'modular'
  | 'vault';

export interface EventEntry {
  code: string;
  slug: string;
  index: string;
  category: EventCategory;
  tectonic: TectonicArchetype;
  tectonicLabel: string;
  title: string;
  division: string;
  description: string;
  venue: string;
  schedule: string;
  dayTag: 'Day 01 · 4 Feb' | 'Day 02 · 5 Feb' | 'Day 03 · 6 Feb' | 'Forthcoming';
  eligibility: string;
  teamSize: string;
  deadline?: string;
  rules: string[];
  dayOfRequirements?: string[];
}

export const EVENTS_DATA: EventEntry[] = [
  {
    code: 'EVT-01',
    slug: 'symposium',
    index: '01',
    category: 'Presentations',
    tectonic: 'podium',
    tectonicLabel: 'Monumental Podium · 20:00 + 05:00 · Anonymity Lock',
    title: 'Symposium',
    division: 'UG, Interns & Post-Interns',
    description:
      'Flagship multi-speaker medical symposium where teams present original medically relevant clinical, paraclinical, laboratory, or community research under strict anonymity.',
    venue: 'Auditorium (Slot 1 & Slot 2)',
    schedule: 'Day 01 · 4 Feb 2027 · 8:00–11:00 & 14:00–17:00',
    dayTag: 'Day 01 · 4 Feb',
    eligibility: 'UG students, interns & post-interns with valid college ID at registration confirmation',
    teamSize: '8–12 members (up to 6 speakers)',
    rules: [
      'Topic must be medically relevant (clinical, paraclinical, laboratory, community, or allied subjects).',
      'Abstract sections: Introduction, Aims, Objectives, Methodology, Results, Conclusion.',
      'Length & formatting: maximum 500 words (references excluded), Sans Serif font size 12, PDF format.',
      'References: Vancouver style only. File naming: <team leader><topic><event name>.',
      'Strict anonymity: revealing your college identity in the abstract, presentation, or speeches (advertently or inadvertently) leads to disqualification with no refund.',
      'No plagiarism and no reading directly from a page or slide while presenting. Any rule violation by a team member can disqualify the whole team.',
      'Judged on: Choice of topic & relevance, Speeches, Audio-Visual Support, Groundwork, Merit & Impact of Research/Interventions, and Q&A Round.',
      'Timing: 20 minutes presentation + 5 minutes Q&A with jury; 5 minutes tech setup beforehand. Warning bell at 19 min, final bell at 20 min, then every 30s.',
    ],
    dayOfRequirements: [
      'Hard copy of the abstract signed by the primary investigator.',
      'Soft copy / hard copy of the IEC approval.',
      'Microsoft PowerPoint (2007 and up) saved in compatibility mode. Own laptops allowed via VGA (video) and 3.5mm jack (audio); bring extra adapters if needed.',
      '3 mics and 1 stage mic will be provided.',
    ],
  },
  {
    code: 'EVT-02',
    slug: 'syntax',
    index: '02',
    category: 'Quizzes',
    tectonic: 'lattice',
    tectonicLabel: 'Interlocking Research Lattice · Methodology & Biostatistics',
    title: 'Syntax — Research Quiz',
    division: 'UG Batches 2022–2026',
    description:
      'High-speed analytical quiz testing Research Methodology and Biostatistics across two offline elimination stages.',
    venue: 'PLT',
    schedule: 'Day 01 · 4 Feb 2027 · Screening 8:00–9:00 · Final 14:00–16:00',
    dayTag: 'Day 01 · 4 Feb',
    eligibility: 'UG students only (batches 2022, 2023, 2024, 2025, and 2026)',
    teamSize: '2 members from the same institution',
    rules: [
      'Syllabus: Research Methodology and Biostatistics.',
      'Preceded by an offline screening round on the day of the quiz (4/2/2027, 8:00–9:00 AM at PLT).',
      'Final round held offline on the same day (4/2/2027, 2:00–4:00 PM at PLT).',
      'Results declared after the screening round shall be final and binding for all teams.',
      'Any form of malpractice will lead to immediate disqualification of the concerned team.',
    ],
  },
  {
    code: 'EVT-03',
    slug: 'glenmark-panel-discussion',
    index: '03',
    category: 'Debate & Panel',
    tectonic: 'assembly',
    tectonicLabel: 'Converging Assembly · 1,000-Word Abstract Selection',
    title: 'Glenmark Panel Discussion',
    division: 'UG, Interns & Post-Interns',
    description:
      'Individual academic panel discussion selected through rigorous long-form abstract evaluation.',
    venue: 'Auditorium',
    schedule: 'Day 01 · 4 Feb 2027 · 11:00–13:00',
    dayTag: 'Day 01 · 4 Feb',
    eligibility: 'Undergraduate students, interns & post-interns',
    teamSize: 'Individual entries only',
    deadline: '20/01/2027',
    rules: [
      'Individual entries only; open to UG students, interns, and post-interns.',
      'Panel theme and topic will be announced by the organising committee.',
      'Maximum 1,000 words (references excluded), submitted in Arial font, size 12, as a PDF.',
      'PDF file naming format: <participant name><event name>.',
      'References must be in Vancouver style only.',
      'Any form of plagiarism will NOT be permitted. Judges’ decision is final and binding.',
      'Last date for submitting abstracts: 20/01/2027.',
    ],
  },
  {
    code: 'EVT-04',
    slug: 'incepto',
    index: '04',
    category: 'Quizzes',
    tectonic: 'gateways',
    tectonicLabel: 'Sequential Gateways · Online 22 Jan → PLT → Auditorium',
    title: 'Incepto — Pre & Para-Clinical Quiz',
    division: 'UG & 2021 Intern Batch',
    description:
      'Foundational medical sciences quiz spanning 1st & 2nd year MBBS disciplines across online and offline stages.',
    venue: 'Screening: PLT · Final: Auditorium',
    schedule: 'Online Screen: 22 Jan 2027 · Day 02 (5 Feb 2027): Screen 8:00–9:00 · Final 14:00–17:00',
    dayTag: 'Day 02 · 5 Feb',
    eligibility: 'UG medical students & interns (2021 batch, max 1 intern per team); at least 1 student from 2024/2025 batch',
    teamSize: '3 members from the same college',
    deadline: '22/01/2027 (Online Screening)',
    rules: [
      'Syllabus: 1st Year MBBS (Anatomy, Physiology, Biochemistry) & 2nd Year MBBS (Pharmacology, Pathology, Microbiology).',
      'Preceded by 2 screening rounds: Screening Round 1 (Online) on 22/1/2027; selected teams advance to Screening Round 2 (Offline) on 5/2/2027.',
      'Final quiz conducted offline on Friday, 5th February 2027 in the Auditorium (2:00–5:00 PM).',
      'Results after the screening round are final and binding; any malpractice leads to immediate disqualification.',
    ],
  },
  {
    code: 'EVT-05',
    slug: 'genxys',
    index: '05',
    category: 'Debate & Panel',
    tectonic: 'tribunes',
    tectonicLabel: 'Opposing Tribunes · FOR (#233FE8) vs AGAINST (#EEECE5)',
    title: 'Genxys — Doctor–Student Debate',
    division: 'UG, Interns & Post-Interns',
    description:
      'Structured medical dialectic debating contemporary healthcare controversies FOR or AGAINST the motion.',
    venue: 'Auditorium',
    schedule: 'Day 02 · 5 Feb 2027 · 11:00–13:00',
    dayTag: 'Day 02 · 5 Feb',
    eligibility: 'Undergraduate students, interns, and post-interns only',
    teamSize: 'Individual entries only',
    deadline: '20/01/2027',
    rules: [
      'Individual entries only; panel participants are selected on the basis of their submitted abstract.',
      'Abstract topic: To be announced. May be written either FOR or AGAINST the topic.',
      'Maximum 1,000 words only (references excluded), Times New Roman, size 12, PDF format.',
      'PDF file naming format: <participant name> <event name>.',
      'References must be cited in Vancouver style only.',
      'No plagiarism permitted. The judges’ verdict shall be final and binding.',
      'Last date for submitting abstracts: 20/01/2027.',
    ],
  },
  {
    code: 'EVT-06',
    slug: 'mun',
    index: '06',
    category: 'Interactive & MUN',
    tectonic: 'chamber',
    tectonicLabel: 'Deliberative Chamber · Full-Day Diplomatic Session',
    title: 'MUN — Model United Nations',
    division: 'Inter-Collegiate',
    description:
      'Full-day diplomatic & global health policy simulation debating international healthcare mandates.',
    venue: 'PLT',
    schedule: 'Day 02 · 5 Feb 2027 · 10:00–17:00',
    dayTag: 'Day 02 · 5 Feb',
    eligibility: 'Inter-collegiate delegates',
    teamSize: 'Individual / Delegation (details forthcoming)',
    rules: [
      'Full-day session hosted in PLT from 10:00 AM to 5:00 PM on Day 02.',
      'Committee agendas and delegate handbook to be announced.',
    ],
  },
  {
    code: 'EVT-07',
    slug: 'diagknows',
    index: '07',
    category: 'Quizzes',
    tectonic: 'matrix',
    tectonicLabel: 'Diagnostic Matrix · All 19 MBBS Subjects',
    title: 'Diagknows — Clinical Quiz',
    division: 'UG & 2021 Intern Batch',
    description:
      'Comprehensive diagnostic championship covering all 19 MBBS subjects, culminating on the Auditorium stage.',
    venue: 'Screening: PLT · Final: Auditorium',
    schedule: 'Day 03 · 6 Feb 2027 · Screening 8:00–9:00 · Final 14:00–17:00',
    dayTag: 'Day 03 · 6 Feb',
    eligibility: 'UG students & 2021 intern batch; at least 1 member from 3rd minor (2024) and/or 3rd major (2022 or 2023)',
    teamSize: '3 members from the same institution',
    rules: [
      'Syllabus: All 19 MBBS subjects.',
      'Preceded by one offline screening round on the day of the quiz (6/2/2027, 8:00–9:00 AM at PLT).',
      'Final round held offline on the same day (6/2/2027, 2:00–5:00 PM in Auditorium).',
      'Screening results are final and binding; any malpractice results in immediate disqualification.',
    ],
  },
  {
    code: 'EVT-08',
    slug: 'paper-presentation',
    index: '08',
    category: 'Presentations',
    tectonic: 'manuscript',
    tectonicLabel: 'Layered Manuscript Planes · UG & PG Divisions',
    title: 'Paper Presentation (UG & PG)',
    division: 'UG & PG Tracks',
    description:
      'Original research paper presentations adjudicated separately across Undergraduate and Postgraduate medical tracks.',
    venue: 'PLT',
    schedule: 'Day 03 · 6 Feb 2027 · 9:00–12:00',
    dayTag: 'Day 03 · 6 Feb',
    eligibility: 'Separate UG and PG categories',
    teamSize: 'Individual / Co-author rules per track',
    rules: [
      'Hosted at PLT on Day 03 from 9:00 AM to 12:00 PM across dedicated UG & PG segments.',
      'Abstract guidelines and Vancouver referencing format apply; detailed rubric forthcoming.',
    ],
  },
  {
    code: 'EVT-09',
    slug: 'poster-presentation',
    index: '09',
    category: 'Presentations',
    tectonic: 'gallery',
    tectonicLabel: 'Exhibition Gallery Elevation · UG & PG Visual Boards',
    title: 'Poster Presentation (UG & PG)',
    division: 'UG & PG Tracks',
    description:
      'Visual scientific poster exhibition across clinical and basic sciences for Undergraduate and Postgraduate scholars.',
    venue: 'Exhibition Hall / Additional Venue',
    schedule: 'Day 03 · 6 Feb 2027 · 8:00–11:00',
    dayTag: 'Day 03 · 6 Feb',
    eligibility: 'Separate UG and PG categories',
    teamSize: 'Individual / Co-author rules per track',
    rules: [
      'Morning session on Day 03 from 8:00 AM to 11:00 AM across UG & PG tracks.',
      'Poster dimensions and abstract submission guidelines to be released shortly.',
    ],
  },
  {
    code: 'EVT-10',
    slug: 'case-presentation',
    index: '10',
    category: 'Presentations',
    tectonic: 'evidence',
    tectonicLabel: 'Clinical Evidence Chamber · Bedside Case Defense',
    title: 'Case Presentation (UG & PG)',
    division: 'UG & PG Tracks',
    description:
      'Rare and instructive clinical case reports presented before senior diagnostic faculty across UG and PG divisions.',
    venue: 'Auditorium',
    schedule: 'Day 03 · 6 Feb 2027 · 8:00–12:00',
    dayTag: 'Day 03 · 6 Feb',
    eligibility: 'Separate UG and PG categories',
    teamSize: 'Individual / Case team per division',
    rules: [
      'Conducted in the Auditorium on Day 03 from 8:00 AM to 12:00 PM (UG & PG tracks).',
      'Patient confidentiality and anonymization required on all slides and abstracts.',
    ],
  },
  {
    code: 'EVT-11',
    slug: 'medinova',
    index: '11',
    category: 'Interactive & MUN',
    tectonic: 'modular',
    tectonicLabel: 'Expanding Modular Structure · Healthcare Innovation',
    title: 'Medinova',
    division: 'Inter-Collegiate',
    description:
      'Medical innovation, healthcare ideation, and clinical problem-solving showcase on the final afternoon.',
    venue: 'PLT',
    schedule: 'Day 03 · 6 Feb 2027 · 14:00–17:00',
    dayTag: 'Day 03 · 6 Feb',
    eligibility: 'Undergraduate & medical innovators',
    teamSize: 'Team rules forthcoming',
    rules: [
      'Afternoon showcase at PLT on Day 03 from 2:00 PM to 5:00 PM.',
      'Prototype pitch format and evaluation rubric to be announced.',
    ],
  },
  {
    code: 'EVT-12',
    slug: 'medical-escape-room',
    index: '12',
    category: 'Interactive & MUN',
    tectonic: 'vault',
    tectonicLabel: 'Sealed Architectural Vault · Timed Clinical Triage',
    title: 'The Medical Escape Room',
    division: 'Interactive Challenge',
    description:
      'Time-pressured clinical mystery challenge combining bedside diagnostic clues, physiology puzzles, and rapid team triage.',
    venue: 'LTMMC Campus (Venue awaiting confirmation)',
    schedule: 'TRINITY 2027 · Schedule awaiting confirmation',
    dayTag: 'Forthcoming',
    eligibility: 'Medical students',
    teamSize: 'Team details awaiting confirmation',
    rules: [
      'Featured in the official TRINITY Events rulebook; room slots and detailed briefing to be announced.',
    ],
  },
];

export interface ScheduleSlot {
  day: string;
  date: string;
  audi: string[];
  plt: string[];
  extra?: string[];
}

export const SCHEDULE_DAYS: ScheduleSlot[] = [
  {
    day: 'Day 01',
    date: '4 Feb 2027',
    audi: [
      '08:00–11:00 · Symposium (Slot 1)',
      '11:00–13:00 · Glenmark Panel Discussion',
      '14:00–17:00 · Symposium (Slot 2)',
    ],
    plt: [
      '08:00–09:00 · Syntax Screening (Offline)',
      '14:00–16:00 · Syntax Final',
    ],
  },
  {
    day: 'Day 02',
    date: '5 Feb 2027',
    audi: [
      '11:00–13:00 · Genxys Debate',
      '14:00–17:00 · Incepto Final',
    ],
    plt: [
      '08:00–09:00 · Incepto Screening (Offline)',
      '10:00–17:00 · MUN',
    ],
  },
  {
    day: 'Day 03',
    date: '6 Feb 2027',
    audi: [
      '08:00–12:00 · Case Presentation (UG & PG)',
      '14:00–17:00 · Diagknows Final',
    ],
    plt: [
      '08:00–09:00 · Diagknows Screening (Offline)',
      '09:00–12:00 · Paper Presentation (UG & PG)',
      '14:00–17:00 · Medinova',
    ],
    extra: ['08:00–11:00 · Poster Presentation (UG & PG) · Additional Venue'],
  },
];

export interface WorkshopEntry {
  code: string;
  slug: string;
  plateNumber: string;
  category: string;
  title: string;
  description: string;
  venue: string;
  schedule: string;
  highlights: string[];
}

export const WORKSHOPS_DATA: WorkshopEntry[] = [
  {
    code: 'WRK-01',
    slug: 'code-red-atls',
    plateNumber: 'PLATE I',
    category: 'Emergency & Trauma',
    title: 'Code Red: ATLS Trauma Triage',
    description:
      'High-fidelity polytrauma stabilization, airway management, and rapid shock protocol drills led by Sion Trauma faculty.',
    venue: 'Sion Trauma Simulation Suite',
    schedule: 'Day 01 · 4 Feb 2027',
    highlights: [
      'A–B–C–D–E primary survey & golden-hour airway drills',
      'Haemorrhage control & shock resuscitation protocols',
    ],
  },
  {
    code: 'WRK-02',
    slug: 'microsurgical-suturing',
    plateNumber: 'PLATE II',
    category: 'Surgical Craft',
    title: 'Microsurgical Knot & Suturing Lab',
    description:
      'Hands-on instrument handling, interrupted and subcuticular closure techniques, and vascular anastomosis practice.',
    venue: 'Skill Lab Block B',
    schedule: 'Day 02 · 5 Feb 2027',
    highlights: [
      'Simple interrupted, mattress & subcuticular closure',
      'Instrument knot-tying & fine tissue approximation',
    ],
  },
  {
    code: 'WRK-03',
    slug: 'ecg-arrhythmia-mastery',
    plateNumber: 'PLATE III',
    category: 'Cardiology',
    title: '12-Lead ECG & Arrhythmia Mastery',
    description:
      'Systematic axis interpretation, ischemic localization, and acute lethal rhythm recognition on real clinical strips.',
    venue: 'Lecture Theatre II',
    schedule: 'Day 02 · 5 Feb 2027',
    highlights: [
      'Acute Anterior STEMI & posterior territory recognition',
      'VTach, Complete Heart Block & emergency algorithms',
    ],
  },
  {
    code: 'WRK-04',
    slug: 'efast-ultrasound',
    plateNumber: 'PLATE IV',
    category: 'Point-of-Care',
    title: 'eFAST & Bedside Ultrasound',
    description:
      'Focused bedside sonography for rapid assessment of thoracic and abdominal trauma emergencies.',
    venue: 'Radiology Seminar Room',
    schedule: 'Day 03 · 6 Feb 2027',
    highlights: [
      'Pericardial, Morison’s pouch, splenorenal & pelvic windows',
      'Pneumothorax lung-sliding schematic assessment',
    ],
  },
  {
    code: 'WRK-05',
    slug: 'medical-escape-room',
    plateNumber: 'PLATE V',
    category: 'Interactive Clinical Lab',
    title: 'The Medical Escape Room',
    description:
      'Sealed diagnostic case folio where teams crack physiological clues, lab panels, and emergency interventions against the clock.',
    venue: 'LTMMC Campus (Venue awaiting confirmation)',
    schedule: 'TRINITY 2027 · Schedule awaiting confirmation',
    highlights: [
      'Time-boxed bedside diagnostic reasoning',
      'Cross-disciplinary clinical puzzle stations',
    ],
  },
  {
    code: 'WRK-06',
    slug: 'abstract-prep-clinic',
    plateNumber: 'PLATE VI',
    category: 'Research & Academic Clinic',
    title: 'Abstract, Paper & Symposium Prep Clinic',
    description:
      'Structured academic guidance for UG/PG presenters preparing Symposium, Paper, Poster, Case, Genxys, and Glenmark entries.',
    venue: 'Research & Biostatistics Desk',
    schedule: 'Submission Deadline · 20 Jan 2027',
    highlights: [
      'IMRAD structure & Vancouver [1] referencing (500 / 1,000 word limits)',
      'Strict anonymity & IEC approval compliance for Symposium',
    ],
  },
];

export const SUBMISSION_STANDARDS = [
  {
    label: 'Abstract Deadline',
    value: '20 Jan 2027',
    detail: 'Applies to Glenmark Panel Discussion & Genxys Doctor–Student Debate.',
  },
  {
    label: 'Incepto Online Screen',
    value: '22 Jan 2027',
    detail: 'Round 1 online screening before Day 02 offline screening & Auditorium final.',
  },
  {
    label: 'Formatting & Referencing',
    value: 'Vancouver Style',
    detail: 'PDF format; Arial 12 (Glenmark), Times New Roman 12 (Genxys), Sans Serif 12 (Symposium). References excluded from word limit.',
  },
];
