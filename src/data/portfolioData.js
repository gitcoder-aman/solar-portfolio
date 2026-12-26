/**
 * Verified resume & portfolio content preserved from My Digital City portfolio.
 * Do not invent employment history, skills, achievements, certifications, or links.
 */

export const PORTFOLIO_LINKS = {
  resumeUrl:
    'https://drive.google.com/file/d/1goHdpLDRBTZfeQlcM1MQEnJJPYj-IXgN/view?usp=sharing',
  githubUrl: 'https://github.com/gitcoder-aman',
  linkedinUrl: 'https://www.linkedin.com/in/aman-kumar-4aaa631b5',
  leetcodeUrl: 'https://leetcode.com/u/coder-aman/',
  email: 'amankumaruohyd@gmail.com',
  phone: '+91-8294888127',
};

export const HOME_DATA = {
  name: 'Aman Kumar',
  role: 'Java Backend Developer',
  initials: 'AK',
  location: 'Hyderabad, Telangana',
  intro:
    'MCA student at the University of Hyderabad focused on building scalable Java & Spring Boot backend applications, REST APIs, and distributed microservices with PostgreSQL, MySQL, Kafka, Redis, Docker, Kubernetes, and GCP fundamentals.',
  links: PORTFOLIO_LINKS,
};

export const ABOUT_DATA = {
  name: 'Aman Kumar',
  title: 'Java Backend Developer',
  previousTitle: 'Full Stack Java Developer',
  education: 'Master of Computer Applications, University of Hyderabad (2025–2027)',
  initials: 'AK',
  description:
    'I am an MCA student at the University of Hyderabad with knowledge of Java, Spring Boot, HTML, CSS, and JavaScript. I have experience building REST APIs and microservices using PostgreSQL and MySQL. I am familiar with Docker, Kubernetes, and Google Cloud Platform fundamentals. I enjoy developing scalable backend applications and exploring modern software technologies.',
  links: PORTFOLIO_LINKS,
};

export const EDUCATION_DATA = [
  {
    id: 'mca',
    degree: 'Master of Computer Applications (MCA)',
    institution: 'University of Hyderabad',
    location: 'Hyderabad, Telangana',
    duration: '2025–2027',
    accent: '#f97316',
    status: 'Current Program',
    focus:
      'Distributed Systems, Backend Engineering, Algorithms & Software Architecture',
  },
  {
    id: 'bca',
    degree: 'Bachelor of Computer Applications (BCA)',
    institution: 'Mirza Ghalib College, Magadh University',
    location: 'Gaya, Bihar',
    duration: '2019–2023',
    accent: '#16a34a',
    status: 'Completed',
    focus:
      'Computer Science Fundamentals, Databases, Object-Oriented Programming',
  },
];

export const PROJECTS_DATA = [
  {
    id: 'connectin',
    name: 'ConnectIn – Distributed Microservices Professional Network',
    featured: true,
    status: 'Featured Project',
    description:
      'Developed a distributed ecosystem of 7+ Spring Boot microservices, including User, Connection, Post, Notification, Uploader, API Gateway, and Discovery services.',
    features: [
      'Implemented service discovery and centralized routing using Eureka Server and Spring Cloud API Gateway.',
      'Developed REST APIs with Spring Security.',
      'Implemented event-driven communication using Apache Kafka.',
      'Integrated PostgreSQL for persistent data storage.',
      'Used Redis for caching.',
      'Containerized services using Docker.',
      'Deployed microservices on Google Kubernetes Engine.',
      'Configured Kubernetes Deployments, Services, and Ingress using YAML manifests and kubectl.',
    ],
    techStack: [
      'Java 21',
      'Spring Boot',
      'Spring Cloud',
      'PostgreSQL',
      'Docker',
      'Kafka',
      'Redis',
      'Kubernetes',
      'GKE',
      'Neo4j',
    ],
    accent: '#38bdf8',
    githubUrl: 'https://github.com/gitcoder-aman/ConnectIn',
    liveUrl: 'https://gitcoder-aman.github.io/connectin-frontend/feed',
  },
  {
    id: 'atithistay',
    name: 'AtithiStay – Hotel Reservation & Management System',
    featured: false,
    status: null,
    description:
      'Developed a hotel reservation backend focused on booking lifecycle management, transactional consistency, and dynamic pricing.',
    features: [
      'Implemented booking lifecycle using a state-machine approach: RESERVED → PAYMENT_PENDING → CONFIRMED.',
      'Implemented Pessimistic Write Locking to prevent double-booking race conditions.',
      'Developed a Dynamic Pricing Engine using the Strategy Design Pattern.',
      'Integrated Stripe payment functionality.',
      'Used PostgreSQL and Hibernate for persistence.',
    ],
    techStack: [
      'Java 21',
      'Spring Boot 4',
      'Spring Security',
      'JWT',
      'PostgreSQL',
      'Hibernate',
      'Stripe',
      'Spring AI',
    ],
    accent: '#fb923c',
    githubUrl: 'https://github.com/gitcoder-aman/Airbnb-Backend-Spring-Boot',
    liveUrl: null,
  },
  {
    id: 'ai-code-gen-saas',
    name: 'AI-Driven Code Generation SaaS Platform',
    featured: false,
    status: 'In Progress',
    description:
      'Developing an AI-powered SaaS platform that generates full-stack React applications from natural-language prompts using Spring Boot and Spring AI.',
    features: [
      'AI-powered application code generation.',
      'Natural-language prompt processing.',
      'Real-time streaming using Server-Sent Events (SSE).',
      'MinIO integration for generated code storage.',
      'Exploring Kubernetes for containerized deployment.',
    ],
    techStack: [
      'Java',
      'Spring Boot',
      'Spring AI',
      'HTML',
      'CSS',
      'JavaScript',
      'Kubernetes',
      'SSE',
      'MinIO',
      'OpenRouter',
    ],
    accent: '#a78bfa',
    githubUrl: null,
    liveUrl: null,
  },
];

export const SKILLS_DATA = [
  {
    category: 'Programming Languages',
    accent: '#60a5fa',
    items: ['Java 21', 'SQL', 'Python (Basic)'],
  },
  {
    category: 'Frontend',
    accent: '#38bdf8',
    items: ['HTML5', 'CSS3', 'JavaScript'],
  },
  {
    category: 'Backend',
    accent: '#a78bfa',
    items: [
      'Spring Boot',
      'Spring MVC',
      'Spring Security',
      'Spring Data JPA',
      'Hibernate',
      'REST APIs',
    ],
  },
  {
    category: 'Databases',
    accent: '#34d399',
    items: ['PostgreSQL', 'MySQL', 'Neo4j'],
  },
  {
    category: 'Cloud and DevOps',
    accent: '#fb923c',
    items: [
      'GCP Fundamentals',
      'Google Kubernetes Engine (GKE)',
      'Kubernetes',
      'Docker',
      'Linux',
    ],
  },
  {
    category: 'Distributed Systems',
    accent: '#818cf8',
    items: ['Microservices', 'Apache Kafka', 'Redis'],
  },
  {
    category: 'Tools',
    accent: '#facc15',
    items: ['Git', 'GitHub', 'IntelliJ IDEA', 'Postman', 'kubectl', 'YAML'],
  },
  {
    category: 'Computer Science Fundamentals',
    accent: '#4ade80',
    items: [
      'Data Structures and Algorithms',
      'Object-Oriented Programming',
      'DBMS',
      'Operating Systems',
      'Computer Networks',
    ],
  },
];

/**
 * Built strictly from verified education, achievements, certifications, and projects.
 * Zero invented employment history or work experience.
 */
export const CAREER_JOURNEY_DATA = [
  {
    id: 'journey-mca',
    period: '2025–2027',
    type: 'Education · Current',
    title: 'Master of Computer Applications (MCA)',
    organization: 'University of Hyderabad · Hyderabad, Telangana',
    detail:
      'Focused on Distributed Systems, Backend Engineering, Algorithms & Software Architecture while building microservices and cloud-native Java projects.',
    accent: '#f59e0b',
  },
  {
    id: 'journey-certs-2026',
    period: 'Mar – Nov 2026',
    type: 'Certifications',
    title: 'Backend, AI & Professional Credentials',
    organization: 'Coding Shuttle · HackerRank · TCS iON',
    detail:
      'Completed Spring Boot 0 to 100 Cohort 4.0 (AI + DevOps), earned the HackerRank Java (Basic) Certificate, and completed TCS iON Career Edge – Young Professional.',
    accent: '#38bdf8',
  },
  {
    id: 'journey-projects',
    period: 'Project Milestones',
    type: 'Engineering Builds',
    title: 'Distributed Systems & Backend Projects',
    organization: 'Independent Engineering',
    detail:
      'Built ConnectIn (7+ Spring Boot microservices deployed on GKE), AtithiStay (Spring Boot 4, JWT, Pessimistic Write Locking, Stripe & Strategy pricing), and currently developing an AI-Driven Code Generation SaaS Platform (In Progress).',
    accent: '#fb923c',
  },
  {
    id: 'journey-nimcet',
    period: 'Achievement',
    type: 'National Exam & DSA',
    title: 'NIMCET AIR 1002 & 400+ DSA Problems',
    organization: 'NIMCET · LeetCode · GeeksforGeeks',
    detail:
      'Secured All India Rank 1002 among 50,000+ candidates in NIMCET and solved 400+ Data Structures and Algorithms problems across LeetCode and GeeksforGeeks.',
    accent: '#a78bfa',
  },
  {
    id: 'journey-android-2024',
    period: 'December 2024',
    type: 'Certification',
    title: 'Full Stack Android Development (Certified Android Developer)',
    organization: 'Neat Roots',
    detail: 'Completed training covering Kotlin and Android Jetpack.',
    accent: '#34d399',
  },
  {
    id: 'journey-bca',
    period: '2019–2023',
    type: 'Education · Completed',
    title: 'Bachelor of Computer Applications (BCA)',
    organization: 'Mirza Ghalib College, Magadh University · Gaya, Bihar',
    detail:
      'Built a strong foundation in Computer Science Fundamentals, Databases, and Object-Oriented Programming.',
    accent: '#4ade80',
  },
];

export const ACHIEVEMENTS_DATA = [
  {
    id: 'nimcet-air-1002',
    stat: 'AIR 1002',
    statSub: 'among 50,000+ candidates',
    title:
      'Secured All India Rank 1002 among 50,000+ candidates in the national-level entrance examination.',
    category: 'NIMCET',
    accent: '#a78bfa',
    linkUrl: null,
  },
  {
    id: 'dsa-400',
    stat: '400+',
    statSub: 'problems solved',
    title: 'Solved 400+ problems across LeetCode and GeeksforGeeks.',
    category: 'Competitive Programming',
    accent: '#facc15',
    linkUrl: PORTFOLIO_LINKS.leetcodeUrl,
    linkLabel: 'View LeetCode Profile',
  },
];

export const CERTIFICATIONS_DATA = [
  {
    id: 'coding-shuttle-spring-boot',
    title: 'Spring Boot 0 to 100 Cohort 4.0 (AI + DevOps)',
    displayName: null,
    organization: 'Coding Shuttle',
    orgBadge: 'CS',
    issued: 'November 2026',
    skills: ['Spring Boot', 'Java', 'Spring AI', 'DevOps'],
    description:
      'Successfully completed the Spring Boot 0 to 100 Cohort 4.0 (AI + DevOps) course offered by Coding Shuttle.',
    imagePath:
      'https://media.licdn.com/dms/image/v2/D4D2DAQFfZSKDPpSsKg/profile-treasury-image-shrink_800_800/B4DaHOCdgVJkAI-/0/1794458114392?e=1798743600&v=beta&t=kZBVi_8p14Zu97gnAb8EzLqPBlKrpbCEtelGUnCwxDw',
    credentialUrl: null,
    accent: '#38bdf8',
  },
  {
    id: 'hackerrank-java-basic',
    title: 'Java (Basic) Certificate',
    displayName: null,
    organization: 'HackerRank',
    orgBadge: 'HR',
    issued: 'September 2026',
    skills: ['Java'],
    description: null,
    imagePath:
      'https://media.licdn.com/dms/image/v2/D4D2DAQH0KaXK4KSXPw/profile-treasury-document-cover-images_1920/B4DaCrZ45rIMBE-/0/1789582087827?e=1798743600&v=beta&t=oWw_puCOW4EwdQBc0vmQF7Hb4WMT4a-eoK1XMrVJlLc',
    credentialUrl: null,
    accent: '#4ade80',
  },
  {
    id: 'tcs-career-edge',
    title: 'TCS iON Career Edge – Young Professional',
    displayName: null,
    organization: 'Tata Consultancy Services',
    orgBadge: 'TCS',
    issued: 'March 2026',
    skills: ['Communication', 'Workplace Skills', 'Interview Readiness'],
    description:
      'Professional development certification covering communication, workplace skills, interview readiness, and related professional skills.',
    imagePath:
      'https://media.licdn.com/dms/image/v2/D562DAQFVGHsKM3DD7g/profile-treasury-image-shrink_800_800/B56Z8R8AToHIAI-/0/1782712370850?e=1798743600&v=beta&t=tVtgEZXtggTLHwPDihI0tI-OfUHx1lpDpR4rlBjcZfw',
    credentialUrl: null,
    accent: '#a78bfa',
  },
  {
    id: 'neat-roots-android',
    title: 'Full Stack Android Development',
    displayName: 'Certified Android Developer',
    organization: 'Neat Roots',
    orgBadge: 'NR',
    issued: 'December 2024',
    skills: ['Kotlin', 'Android Jetpack'],
    description: null,
    imagePath:
      'https://media.licdn.com/dms/image/v2/D4D2DAQGpAUquyetE-A/profile-treasury-image-shrink_800_800/B4DZr8SqfFH0AY-/0/1765169343893?e=1798743600&v=beta&t=LgyxSq_uqu9IScEyiAqIRJVgO9qYKDLWA-LnsA89fTg',
    credentialUrl: null,
    accent: '#fb923c',
  },
];

export const CONTACT_DATA = {
  name: 'Aman Kumar',
  email: PORTFOLIO_LINKS.email,
  phone: PORTFOLIO_LINKS.phone,
  githubUrl: PORTFOLIO_LINKS.githubUrl,
  linkedinUrl: PORTFOLIO_LINKS.linkedinUrl,
  leetcodeUrl: PORTFOLIO_LINKS.leetcodeUrl,
  resumeUrl: PORTFOLIO_LINKS.resumeUrl,
};

export const SPACE_STATION_CONFIG = {
  id: 'space-station',
  name: 'Space Station',
  kind: 'station',
  sectionLabel: 'Contact',
  tagline: 'Orbital Communications Array',
  radius: 1.0,
  orbitRadius: 21.7,
  orbitSpeed: 0.145,
  rotationSpeed: 0.25,
  inclinationX: 0.08,
  inclinationZ: -0.055,
  initialAngle: 3.1,
  orbitColor: '#22d3ee',
  accentColor: '#22d3ee',
};

export const SUN_PORTFOLIO_TARGET = {
  id: 'sun',
  name: 'Sun',
  kind: 'sun',
  sectionLabel: 'Home',
  tagline: 'Core Command · Home',
  radius: 3.6,
  orbitRadius: 0,
  accentColor: '#fbbf24',
};

/**
 * Metadata mapping every selectable celestial body to its portfolio section theme.
 */
export const SECTION_META = {
  sun: {
    section: 'Home',
    shortLabel: 'Home',
    accent: '#fbbf24',
    badgeClass: 'border-amber-300/35 bg-amber-500/15 text-amber-200',
    dotClass: 'bg-amber-400',
  },
  mercury: {
    section: 'Achievements',
    shortLabel: 'Achievements',
    accent: '#c084fc',
    badgeClass: 'border-violet-300/35 bg-violet-500/15 text-violet-200',
    dotClass: 'bg-violet-400',
  },
  venus: {
    section: 'Solar System World',
    shortLabel: 'Venus',
    accent: '#e8c488',
    badgeClass: 'border-amber-200/30 bg-amber-400/10 text-amber-100',
    dotClass: 'bg-amber-300',
  },
  earth: {
    section: 'About Me & Education',
    shortLabel: 'About',
    accent: '#38bdf8',
    badgeClass: 'border-sky-300/35 bg-sky-500/15 text-sky-200',
    dotClass: 'bg-sky-400',
  },
  mars: {
    section: 'Projects',
    shortLabel: 'Projects',
    accent: '#fb923c',
    badgeClass: 'border-orange-300/35 bg-orange-500/15 text-orange-200',
    dotClass: 'bg-orange-400',
  },
  jupiter: {
    section: 'Technical Skills',
    shortLabel: 'Skills',
    accent: '#facc15',
    badgeClass: 'border-yellow-300/35 bg-yellow-500/15 text-yellow-200',
    dotClass: 'bg-yellow-400',
  },
  saturn: {
    section: 'Career Journey',
    shortLabel: 'Journey',
    accent: '#e2cb98',
    badgeClass: 'border-amber-200/35 bg-amber-500/15 text-amber-100',
    dotClass: 'bg-amber-300',
  },
  uranus: {
    section: 'Solar System World',
    shortLabel: 'Uranus',
    accent: '#67e8f9',
    badgeClass: 'border-cyan-300/30 bg-cyan-500/10 text-cyan-100',
    dotClass: 'bg-cyan-300',
  },
  neptune: {
    section: 'Certifications',
    shortLabel: 'Certifications',
    accent: '#60a5fa',
    badgeClass: 'border-blue-300/35 bg-blue-500/15 text-blue-200',
    dotClass: 'bg-blue-400',
  },
  'space-station': {
    section: 'Contact',
    shortLabel: 'Contact',
    accent: '#22d3ee',
    badgeClass: 'border-cyan-300/35 bg-cyan-500/15 text-cyan-200',
    dotClass: 'bg-cyan-400',
  },
};

export const PORTFOLIO_NAV_ORDER = [
  'sun',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'neptune',
  'mercury',
  'space-station',
];
