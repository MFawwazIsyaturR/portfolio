/**
 * Single source of truth for every piece of copy and every 3D coordinate
 * used across the observatory.
 */

export type SectionStage =
  | 'hero'
  | 'about'
  | 'work-0'
  | 'work-1'
  | 'work-2'
  | 'skills'
  | 'journey'
  | 'contact';

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

/** Links live here so they can be changed in one place. */
export const CONTACT_LINKS = {
  email: 'muhammadfawwazisyatur@gmail.com',
  github: 'https://github.com/MFawwazIsyaturR',
  linkedin: 'https://www.linkedin.com/in/muhammad-fawwaz-isyatur-rahman-7b3846371/',
  location: 'Surabaya, East Java, Indonesia',
} as const;

export const PROFILE = {
  name: 'Muhammad Fawwaz Isyatur Rahman',
  shortName: '2K Fawwaz',
  role: 'Software Engineer & Data Science Undergraduate',
  location: CONTACT_LINKS.location,
  availability: 'Open for internships & collaborations',
} as const;

/* ------------------------------------------------------------------ */
/* Sections / navigation                                               */
/* ------------------------------------------------------------------ */

export interface SectionMeta {
  id: string;
  label: string;
  stage: SectionStage;
}

export const SECTIONS: SectionMeta[] = [
  { id: 'hero', label: 'Home', stage: 'hero' },
  { id: 'about', label: 'About', stage: 'about' },
  { id: 'work', label: 'Work', stage: 'work-0' },
  { id: 'skills', label: 'Skills', stage: 'skills' },
  { id: 'journey', label: 'Journey', stage: 'journey' },
  { id: 'contact', label: 'Contact', stage: 'contact' },
];

export const NAV_ITEMS = SECTIONS.map(({ id, label }) => ({ id, label }));

/* ------------------------------------------------------------------ */
/* 01 — Hero                                                           */
/* ------------------------------------------------------------------ */

export const HERO = {
  eyebrow: '01 / Software Engineer & Data Science Undergraduate',
  name: PROFILE.name,
  lead: 'Software Engineer and Data Science student building full-stack systems, real-time telemetry, and AI-driven interfaces people rely on.',
  primaryCta: 'Explore the work',
  secondaryCta: 'Get in touch',
  scrollHint: 'Scroll to explore',
} as const;

/* ------------------------------------------------------------------ */
/* 02 — About                                                          */
/* ------------------------------------------------------------------ */

export interface Pillar {
  id: string;
  title: string;
  body: string;
  meta: string;
}

export const ABOUT = {
  label: '02 About',
  headline: 'Engineering and data, seen through one lens.',
  paragraphs: [
    "I'm Fawwaz, a Software Engineer and Bachelor of Data Science (S.Si.D.) student at Institut Teknologi Sepuluh Nopember (ITS) in Surabaya, Indonesia. I work across the full surface of software systems: database architecture, real-time backend pipelines, AI integration, and responsive interfaces.",
    'My foundation started in Software Engineering at SMKN 2 Surabaya and sharpened during my six-month internship at PT Smart Building Inovasi, where I migrated industrial energy monitoring systems to MySQL and wired eWON hardware telemetry into live web dashboards. Today, I combine systems engineering with statistical modeling and applied AI.',
    'My principle is simple: clean architecture, strict data validation, and thoughtful interaction turn raw code into tools that last.',
  ],
  pillars: [
    {
      id: 'fullstack',
      title: 'Full-Stack & Systems Engineering',
      body: 'End-to-end web applications, RESTful APIs, relational/NoSQL database migrations, and real-time telemetry dashboards built with TypeScript, React, Node.js, and SQL.',
      meta: '01 / Systems',
    },
    {
      id: 'ai',
      title: 'Applied AI & Data Science',
      body: 'Integrating generative AI workflows, automated financial analytics, and quantitative statistical modeling using Python, C++, and Google Gemini AI.',
      meta: '02 / Intelligence',
    },
  ] satisfies Pillar[],
} as const;

/* ------------------------------------------------------------------ */
/* 03 — Selected work                                                  */
/* ------------------------------------------------------------------ */

export interface CaseFile {
  overview?: string;
  problem?: string;
  role: string;
  features: string[];
  pipeline?: string[];
  stack?: string;
  challenges?: string;
  outcomes?: string;
}

export interface Project {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  summary: string;
  tags: string[];
  role: string;
  year: string;
  image: string;
  github?: string;
  liveDemo?: string;
  caseFile: CaseFile;
}

export const PROJECTS: Project[] = [
  {
    id: 'ceksaku',
    index: '01 / 03',
    title: 'CekSaku',
    subtitle: 'AI-powered finance & analytics platform · Full-Stack Web',
    summary:
      'An end-to-end personal finance tracker and intelligent analytics web application powered by Google Gemini AI and Midtrans payment workflows.',
    tags: [
      'TypeScript',
      'React',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Google Gemini AI',
      'Midtrans',
      'Zod',
      'JWT',
    ],
    role: 'Full-Stack Engineer',
    year: '2026',
    image: '/images/ceksaku.png',
    caseFile: {
      problem:
        'Manual expense logging is tedious and raw transaction lists rarely translate into actionable cash-flow decisions.',
      role: 'End-to-end system architecture, backend API engineering, AI prompt pipeline, payment gateway integration, and responsive frontend UI.',
      features: [
        'Automated transaction categorization and natural-language financial insights via the Google Gemini AI API.',
        'Secure authentication with JWT, Bcrypt, and Passport.js.',
        'Recurring scheduled tasks via Node-Cron.',
        'Seamless payment and subscription flows via the Midtrans Payment Gateway.',
      ],
      challenges:
        'Enforcing strict runtime payload validation across AI responses and webhook callbacks using Zod schemas while keeping financial aggregations fast in MongoDB/Mongoose.',
      outcomes:
        'Delivered a complete, type-safe full-stack financial platform with real-time AI insights and production-grade payment handling.',
    },
  },
  {
    id: 'spiderman-ar-vision',
    index: '02 / 03',
    title: 'Spider-Man AR Vision',
    subtitle: 'Real-time Computer Vision & AR · Python',
    summary:
      'Real-time Computer Vision and Augmented Reality pipeline using MediaPipe Tasks API, OpenCV, and NumPy with EAR-driven animated mask lenses and 4-point homography warping.',
    tags: ['Python', 'MediaPipe', 'OpenCV', 'NumPy'],
    role: 'Creator · Computer Vision & AR',
    year: '2026',
    image: '/images/spiderman-ar-vision.jpg',
    github: 'https://github.com/MFawwazIsyaturR/spiderman-ar-vision',
    caseFile: {
      overview:
        'Overlays a procedurally rendered, dynamic Spider-Man mask onto a live webcam feed—featuring independent mechanical eye-squinting driven by facial landmark geometry—alongside real-time hand and upper-body skeletal tracking.',
      role: 'Creator · Computer Vision & AR',
      features: [
        'Multi-Modal Landmark Tracking: Simultaneously runs MediaPipe Face Landmarker (478 3D points), Hand Landmarker (21 keypoints per hand), and Pose Landmarker (33 skeletal joints) at 30+ FPS.',
        'Dynamic Eye Aspect Ratio (EAR) Lens Animation: Computes normalized Euclidean eyelid distances independently for both left and right eyes so lenses squint, widen, or wink in sync with facial expressions.',
        '4-Point Perspective Homography Warping: Maps a 700×700 procedural RGBA mask onto 3D facial anchor points (forehead, left/right temples, chin) with smooth head-tilt and depth tracking.',
        'Zero-Config Model Provisioning: Automatically downloads official Google MediaPipe `.task` model binaries (`face_landmarker.task`, `hand_landmarker.task`, `pose_landmarker_lite.task`, ~35 MB total) on first launch.',
      ],
      pipeline: [
        'Base Texture Synthesis: 700×700 BGRA mask canvas with parametric curves for the head silhouette and quadratic Bezier curves for 12-sector symmetrical webbing.',
        'EAR Calculation: Vertical eyelid aperture relative to horizontal eye width (`||p_upper - p_lower|| / ||p_outer - p_inner||`).',
        'Temporal Smoothing: Exponential moving average (`alpha = 0.70`) to eliminate landmark jitter during rapid blinking.',
        'Perspective Transformation: 3×3 homography matrix via `cv2.getPerspectiveTransform` composited via alpha blending.',
      ],
      stack: 'mediapipe.tasks.python.vision, opencv-contrib-python (cv2), numpy, Python 3.10–3.14',
    },
  },
  {
    id: 'rdk48',
    index: '03 / 03',
    title: 'RDK 48 ITS Registration Portal',
    subtitle: 'Campus event onboarding platform · Frontend Engineering',
    summary:
      'Official web registration interface for Ramadhan di Kampus (RDK) 48 at Institut Teknologi Sepuluh Nopember, engineered for high-traffic student onboarding.',
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'REST API'],
    role: 'Frontend Web Development Staff · RDK 48 ITS',
    year: '2026',
    image: '/images/rdk48.jpg',
    caseFile: {
      problem:
        'Annual campus-wide events require fast, mobile-first registration flows capable of handling sudden spikes in student traffic without form friction.',
      role: 'Frontend Web Development Staff for RDK 48 ITS.',
      features: [
        'Modular multi-step registration UI built in React and TypeScript.',
        'Client-side validation and responsive layouts optimized for mobile browsers.',
      ],
      challenges:
        'Coordinating frontend state and API contracts within a multi-developer campus engineering team under strict event launch deadlines.',
      outcomes: 'Launched a reliable, responsive registration portal serving the ITS student community.',
    },
  },
];

export interface ArchiveItem {
  id: string;
  title: string;
  description: string;
  date: string;
}

export const ARCHIVE: ArchiveItem[] = [
  {
    id: 'ibm-hacktiv8',
    title: 'IBM SkillsBuild × Hacktiv8 — AI Agent for Programming',
    description:
      'Completed structured training on LLM agent workflows and automated code reasoning.',
    date: 'Oct 2026',
  },
  {
    id: 'ukm-robotics-training',
    title: 'Pelatihan Lanjutan UKM Robotics ITS',
    description:
      'Hands-on advanced training at UKM Robotics ITS covering computer vision pipelines, perception, and core robotics engineering fundamentals.',
    date: 'Nov 2026',
  },
];

/* ------------------------------------------------------------------ */
/* 04 — Skills (also the 3D constellation coordinates)                 */
/* ------------------------------------------------------------------ */

export type SkillCategoryId =
  | 'languages'
  | 'frontend'
  | 'motion'
  | 'backend'
  | 'ai'
  | 'tooling';

export type SkillTier = 'bright' | 'dim';

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  hint: string;
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  { id: 'languages', label: 'Languages', hint: 'Core syntax & paradigms' },
  { id: 'frontend', label: 'Front-end', hint: 'Interfaces people touch' },
  { id: 'motion', label: 'Motion & 3D', hint: 'Spatial interaction' },
  { id: 'backend', label: 'Back-end & Databases', hint: 'Data & services' },
  { id: 'ai', label: 'AI, Auth & Integrations', hint: 'Intelligence & trust' },
  { id: 'tooling', label: 'Tooling & Environment', hint: 'Daily instruments' },
];

export interface SkillNode {
  id: string;
  label: string;
  category: SkillCategoryId;
  tier: SkillTier;
  position: [number, number, number];
}

export interface SkillDefinition {
  category: SkillCategoryId;
  items: ReadonlyArray<readonly [string, SkillTier]>;
}

export const SKILL_DEFINITIONS: SkillDefinition[] = [
  {
    category: 'languages',
    items: [
      ['TypeScript', 'bright'],
      ['Python', 'bright'],
      ['JavaScript (ES6+)', 'bright'],
      ['SQL', 'bright'],
      ['C++', 'bright'],
    ],
  },
  {
    category: 'frontend',
    items: [
      ['React', 'bright'],
      ['Tailwind CSS', 'bright'],
      ['Redux Toolkit', 'dim'],
      ['HTML5 / CSS3', 'bright'],
      ['Responsive UI/UX', 'bright'],
    ],
  },
  {
    category: 'motion',
    items: [
      ['Three.js', 'bright'],
      ['GSAP', 'bright'],
      ['Lenis', 'dim'],
    ],
  },
  {
    category: 'backend',
    items: [
      ['Node.js', 'bright'],
      ['Express.js', 'bright'],
      ['MySQL', 'bright'],
      ['MongoDB', 'bright'],
      ['Mongoose', 'bright'],
      ['RESTful APIs', 'bright'],
    ],
  },
  {
    category: 'ai',
    items: [
      ['Google Gemini AI API', 'bright'],
      ['OpenCV', 'bright'],
      ['MediaPipe', 'bright'],
      ['NumPy', 'bright'],
      ['Midtrans Payment Gateway', 'bright'],
      ['Zod', 'bright'],
      ['JWT', 'bright'],
      ['Bcrypt', 'dim'],
      ['Passport.js', 'dim'],
      ['Node-Cron', 'dim'],
      ['Cloudinary', 'dim'],
    ],
  },
  {
    category: 'tooling',
    items: [
      ['Git & GitHub', 'bright'],
      ['Linux (Ubuntu)', 'bright'],
      ['Postman', 'bright'],
      ['VS Code', 'bright'],
      ['Jupyter Notebook', 'bright'],
      ['Google Colab', 'dim'],
      ['Dev-C++', 'dim'],
    ],
  },
];

const CATEGORY_CENTER: Record<SkillCategoryId, readonly [number, number, number]> = {
  languages: [-6.4, 2.6, 0.4],
  frontend: [-1.9, 4.4, 1.6],
  motion: [3.3, 3.4, -1.4],
  backend: [6.3, 0.5, 0.6],
  ai: [2.2, -3.4, -1.8],
  tooling: [-4.7, -3.6, 1.2],
};

export function slugifySkill(label: string): string {
  return label
    .toLowerCase()
    .replace(/\+/g, '-plus')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Deterministic golden-angle spiral so every skill owns a stable star. */
function nodePosition(
  center: readonly [number, number, number],
  index: number,
): [number, number, number] {
  const goldenAngle = 2.399963229728653;
  const radius = 0.55 + Math.sqrt(index + 1) * 0.62;
  const angle = index * goldenAngle + center[0];
  return [
    center[0] + Math.cos(angle) * radius * 1.12,
    center[1] + Math.sin(angle) * radius * 0.82,
    center[2] + Math.cos(angle * 1.7) * 0.72,
  ];
}

export const SKILLS: SkillNode[] = SKILL_DEFINITIONS.flatMap(({ category, items }) =>
  items.map(([label, tier], index) => ({
    id: slugifySkill(label),
    label,
    category,
    tier,
    position: nodePosition(CATEGORY_CENTER[category], index),
  })),
);

export const SKILLS_BY_CATEGORY: Record<SkillCategoryId, SkillNode[]> = {
  languages: [],
  frontend: [],
  motion: [],
  backend: [],
  ai: [],
  tooling: [],
};

for (const skill of SKILLS) {
  SKILLS_BY_CATEGORY[skill.category].push(skill);
}

/** Constellation vectors: sequential links inside one category. */
export const SKILL_CONNECTIONS: Array<readonly [string, string]> = SKILL_DEFINITIONS.flatMap(
  ({ items }) =>
    items.slice(0, -1).map(
      (_, index) => [slugifySkill(items[index][0]), slugifySkill(items[index + 1][0])] as const,
    ),
);

/* ------------------------------------------------------------------ */
/* 05 — Journey                                                        */
/* ------------------------------------------------------------------ */

export interface JourneyEntry {
  id: string;
  period: string;
  title: string;
  organization: string;
  description: string;
  active?: boolean;
}

export const JOURNEY: JourneyEntry[] = [
  {
    id: 'smkn2',
    period: '2023 — 2026',
    title: 'Software Engineering at SMKN 2 Surabaya',
    organization: 'Rekayasa Perangkat Lunak',
    description:
      'Built foundational mastery in full-stack web development, relational databases, and software architecture in Rekayasa Perangkat Lunak.',
  },
  {
    id: 'smart-building',
    period: 'Jun 2025 — Dec 2025',
    title: 'Software Engineer Intern at PT Smart Building Inovasi',
    organization: 'Industrial telemetry · Surabaya',
    description:
      'Led MySQL database migration for industrial energy monitoring, integrated eWON telemetry with live web dashboards, and executed on-site plant deployments.',
  },
  {
    id: 'its',
    period: '2026 — Present',
    title: 'S1 Sains Data (S.Si.D.) at ITS Surabaya',
    organization: 'Institut Teknologi Sepuluh Nopember',
    description:
      'Matriculated into Institut Teknologi Sepuluh Nopember, bridging software engineering with statistics, algorithms, and computational data science.',
    active: true,
  },
  {
    id: 'ai-initiatives',
    period: 'Oct — Nov 2026',
    title: 'AI Engineering & Campus Tech Initiatives',
    organization: 'IBM SkillsBuild · GDGoC ITS · RDK 48',
    description:
      'Completed IBM SkillsBuild × Hacktiv8 AI Agent for Programming, LKMM Pra-TD VII "LUMOS" ITS, joined GDGoC ITS, and engineered frontend registration flows for RDK 48 ITS.',
  },
  {
    id: 'observatory',
    period: 'Dec 2026',
    title: 'This Observatory',
    organization: 'Personal engineering',
    description:
      'Rebuilt personal portfolio as an interactive 3D WebGL observatory powered by Three.js, GSAP, and Lenis.',
    active: true,
  },
];

/* ------------------------------------------------------------------ */
/* 06 — Contact & footer                                               */
/* ------------------------------------------------------------------ */

export const CONTACT = {
  label: '06 Contact',
  headline: "Up for a chat? Let's talk.",
  subtext:
    'Tell me about the system, the product, or the research idea. I reply to every message.',
  emailCta: 'Email me',
  copyHint: 'Click a card to copy',
} as const;

export interface ContactCard {
  id: string;
  label: string;
  value: string;
  copyValue: string;
  href?: string;
}

export const CONTACT_CARDS: ContactCard[] = [
  {
    id: 'github',
    label: 'GitHub',
    value: '@MFawwazIsyaturR',
    copyValue: CONTACT_LINKS.github,
    href: CONTACT_LINKS.github,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'Muhammad Fawwaz Isyatur Rahman',
    copyValue: CONTACT_LINKS.linkedin,
    href: CONTACT_LINKS.linkedin,
  },
  {
    id: 'email',
    label: 'Email',
    value: CONTACT_LINKS.email,
    copyValue: CONTACT_LINKS.email,
    href: `mailto:${CONTACT_LINKS.email}`,
  },
  {
    id: 'location',
    label: 'Location',
    value: 'Surabaya, East Java, Indonesia',
    copyValue: 'Surabaya, East Java, Indonesia · UTC+7',
  },
];

export const FOOTER = {
  left: '© 2026 Muhammad Fawwaz Isyatur Rahman · Surabaya, Indonesia',
  right: 'Designed & built by Fawwaz. The world is rendered live with Three.js.',
} as const;
