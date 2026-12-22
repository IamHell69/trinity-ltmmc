export const SITE_ORIGIN = 'https://trinity-ltmmc.vercel.app';

export const EVENT_META_LIST = [
  {
    slug: 'symposium',
    code: 'EVT-01',
    title: 'Symposium',
    subtitle: '8–12 Members · 20:00 + 05:00 · Anonymity Rule',
    description:
      'Flagship multi-speaker medical symposium where teams present original clinical, paraclinical, laboratory, or community research under strict anonymity.',
  },
  {
    slug: 'syntax',
    code: 'EVT-02',
    title: 'Syntax — Research Quiz',
    subtitle: 'Research Methodology & Biostatistics · Day 01 · PLT',
    description:
      'High-speed analytical quiz testing Research Methodology and Biostatistics across two offline elimination stages at PLT.',
  },
  {
    slug: 'glenmark-panel-discussion',
    code: 'EVT-03',
    title: 'Glenmark Panel Discussion',
    subtitle: 'Individual Entries · Deadline 20 Jan 2027 · Auditorium',
    description:
      'Individual academic panel discussion selected through rigorous 1,000-word Vancouver-referenced abstract evaluation.',
  },
  {
    slug: 'incepto',
    code: 'EVT-04',
    title: 'Incepto — Pre & Para-Clinical Quiz',
    subtitle: '1st & 2nd Year MBBS · Online 22 Jan → Auditorium',
    description:
      'Foundational medical sciences quiz spanning Anatomy, Physiology, Biochemistry, Pharmacology, Pathology, and Microbiology.',
  },
  {
    slug: 'genxys',
    code: 'EVT-05',
    title: 'Genxys — Doctor–Student Debate',
    subtitle: 'FOR vs AGAINST · Deadline 20 Jan 2027 · Auditorium',
    description:
      'Structured medical dialectic debating contemporary healthcare controversies FOR or AGAINST the motion.',
  },
  {
    slug: 'mun',
    code: 'EVT-06',
    title: 'MUN — Model United Nations',
    subtitle: 'Global Health Policy Simulation · Day 02 · PLT',
    description:
      'Full-day diplomatic and global health policy simulation debating international healthcare mandates.',
  },
  {
    slug: 'diagknows',
    code: 'EVT-07',
    title: 'Diagknows — Clinical Quiz',
    subtitle: 'All 19 MBBS Subjects · Day 03 · Auditorium Final',
    description:
      'Comprehensive diagnostic championship covering all 19 MBBS subjects, culminating on the Auditorium stage.',
  },
  {
    slug: 'paper-presentation',
    code: 'EVT-08',
    title: 'Paper Presentation (UG & PG)',
    subtitle: 'Separate UG & PG Tracks · Day 03 · PLT',
    description:
      'Original research paper presentations adjudicated separately across Undergraduate and Postgraduate medical tracks.',
  },
  {
    slug: 'poster-presentation',
    code: 'EVT-09',
    title: 'Poster Presentation (UG & PG)',
    subtitle: 'Scientific Exhibition Gallery · Day 03',
    description:
      'Visual scientific poster exhibition across clinical and basic sciences for Undergraduate and Postgraduate scholars.',
  },
  {
    slug: 'case-presentation',
    code: 'EVT-10',
    title: 'Case Presentation (UG & PG)',
    subtitle: 'Bedside Clinical Case Defense · Day 03 · Auditorium',
    description:
      'Rare and instructive clinical case reports presented before senior diagnostic faculty across UG and PG divisions.',
  },
  {
    slug: 'medinova',
    code: 'EVT-11',
    title: 'Medinova',
    subtitle: 'Healthcare Innovation Showcase · Day 03 · PLT',
    description:
      'Medical innovation, healthcare ideation, and clinical problem-solving showcase on the final afternoon.',
  },
  {
    slug: 'medical-escape-room',
    code: 'EVT-12',
    title: 'The Medical Escape Room',
    subtitle: 'Timed Clinical Triage Mystery · TRINITY 2027',
    description:
      'Time-pressured clinical mystery challenge combining bedside diagnostic clues, physiology puzzles, and rapid team triage.',
  },
];

export const WORKSHOP_META_LIST = [
  {
    slug: 'code-red-atls',
    code: 'PLATE I',
    title: 'Code Red: ATLS Trauma Triage',
    subtitle: 'A–B–C–D–E Primary Survey · Sion Trauma Suite',
    description:
      'High-fidelity polytrauma stabilization, airway management, and rapid shock protocol drills led by Sion Trauma faculty.',
  },
  {
    slug: 'microsurgical-suturing',
    code: 'PLATE II',
    title: 'Microsurgical Knot & Suturing Lab',
    subtitle: 'Interrupted, Mattress & Subcuticular Closure',
    description:
      'Hands-on instrument handling, interrupted and subcuticular closure techniques, and vascular anastomosis practice.',
  },
  {
    slug: 'ecg-arrhythmia-mastery',
    code: 'PLATE III',
    title: '12-Lead ECG & Arrhythmia Mastery',
    subtitle: 'STEMI, VTach & Complete Heart Block Recognition',
    description:
      'Systematic axis interpretation, ischemic localization, and acute lethal rhythm recognition on real clinical strips.',
  },
  {
    slug: 'efast-ultrasound',
    code: 'PLATE IV',
    title: 'eFAST & Bedside Ultrasound',
    subtitle: 'Acoustic Windows · Schematic Imaging Lab',
    description:
      'Focused bedside sonography for rapid assessment of thoracic and abdominal trauma emergencies.',
  },
  {
    slug: 'medical-escape-room',
    code: 'PLATE V',
    title: 'The Medical Escape Room',
    subtitle: 'Sealed Case Folio · Diagnostic Triage Lab',
    description:
      'Sealed diagnostic case folio where teams crack physiological clues, lab panels, and emergency interventions against the clock.',
  },
  {
    slug: 'abstract-prep-clinic',
    code: 'PLATE VI',
    title: 'Abstract, Paper & Symposium Prep Clinic',
    subtitle: 'IMRAD Structure & Vancouver [1] Referencing',
    description:
      'Structured academic guidance for UG/PG presenters preparing Symposium, Paper, Poster, Case, Genxys, and Glenmark entries.',
  },
];

export function getAllRoutesMetadata() {
  const routes = [
    {
      path: '/',
      world: 'home',
      ogFile: 'home.png',
      kicker: 'LTMMC & LTMGH SION, MUMBAI',
      title: 'TRINITY — LTMMC & LTMGH Sion, Mumbai',
      posterHeadline: 'TRINITY',
      subtitle: 'National Socio-Cultural, Clinical & Academic Summit · 4–6 Feb 2027',
      description:
        'TRINITY — The flagship national socio-cultural, clinical, and academic summit of Lokmanya Tilak Municipal Medical College (LTMMC), Sion, Mumbai.',
    },
    {
      path: '/events',
      world: 'arena',
      ogFile: 'events.png',
      kicker: 'TRINITY · WORLD 01 · THE ARENA',
      title: 'THE ARENA — Twelve Competitive Disciplines | TRINITY LTMMC',
      posterHeadline: 'THE ARENA',
      subtitle: '12 Flagship Clinical, Research, Debate & MUN Formats · 4–6 Feb 2027',
      description:
        'Twelve competitive clinical, research, debate, and diagnostic formats hosted across the LTMMC Auditorium and PLT.',
    },
    {
      path: '/workshops',
      world: 'atlas',
      ogFile: 'workshops.png',
      kicker: 'TRINITY · WORLD 02 · THE LIVING ATLAS',
      title: 'THE LIVING ATLAS — Six Clinical Exhibits | TRINITY LTMMC',
      posterHeadline: 'Clinical Craft, Examined.',
      subtitle: 'ATLS, Suturing, 12-Lead ECG, eFAST Ultrasound, Escape Room & Research Clinic',
      description:
        'Six tactile surgical, diagnostic, and academic workshop exhibits curated by LTMMC Sion faculty.',
    },
    {
      path: '/tedx',
      world: 'tedx',
      ogFile: 'tedx.png',
      kicker: 'EDITION 01 · INDEPENDENTLY ORGANIZED',
      title: 'TEDxLTMMC — The First X | Sion, Mumbai',
      posterHeadline: 'TEDxLTMMC',
      subtitle: 'Ideas don’t change the world. People do. · Edition 01',
      description:
        'The inaugural independent TEDxLTMMC stage bringing surgeons, neuroscientists, medical ethicists, and storytellers together in Sion.',
    },
    {
      path: '/about',
      world: 'home',
      ogFile: 'about.png',
      kicker: 'ESTABLISHED 1964 · SION, MUMBAI',
      title: 'About TRINITY & LTMMC (Est. 1964) | Sion, Mumbai',
      posterHeadline: 'LTMMC 1964',
      subtitle: 'Lokmanya Tilak Municipal Medical College & General Hospital',
      description:
        'Six decades of municipal medical excellence paired with India’s flagship inter-collegiate medical summit.',
    },
  ];

  for (const ev of EVENT_META_LIST) {
    routes.push({
      path: `/events/${ev.slug}`,
      world: 'arena',
      ogFile: `event-${ev.slug}.png`,
      kicker: `THE ARENA · ${ev.code}`,
      title: `${ev.title} | TRINITY Events — LTMMC`,
      posterHeadline: ev.title,
      subtitle: ev.subtitle,
      description: ev.description,
    });
  }

  for (const wrk of WORKSHOP_META_LIST) {
    routes.push({
      path: `/workshops/${wrk.slug}`,
      world: 'atlas',
      ogFile: `workshop-${wrk.slug}.png`,
      kicker: `THE LIVING ATLAS · ${wrk.code}`,
      title: `${wrk.title} | TRINITY Workshops — LTMMC`,
      posterHeadline: wrk.title,
      subtitle: wrk.subtitle,
      description: wrk.description,
    });
  }

  return routes;
}
