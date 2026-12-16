// Single source of truth for the CV: the web page (/cv/) and the PDF
// (scripts/cv-pdf.mjs) both render from this file.

import { apps } from './apps.ts';
import { site } from './site.ts';

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const word = (n: number) => WORDS[n] ?? String(n);
const onPlay = apps.filter((a) => a.android.live).length;
const onAppStore = apps.filter((a) => a.ios.live).length;

export const person = {
  name: 'Vadim Plămădeală',
  asciiName: 'Vadim Plamadeala',
  title: 'Full-Stack Software Engineer',
  location: 'Romania',
  phone: '+40 771 155 169',
  email: 'vitp.work@gmail.com',
  linkedin: 'linkedin.com/in/vadim-plamadeala',
  github: 'github.com/vitp15',
  site: 'vitp15.github.io',
};

export const summary =
  'Full-stack engineer with a Computer Science degree, writing production software since 2024 and building ' +
  `apps since ${site.codingSince}. I can take a problem from the first conversation to production: choose the ` +
  'stack, design the architecture and the CI/CD, implement and ship. At Colete-Online I develop and maintain the ' +
  'shipping integrations for four e-commerce platforms, work on the Angular and Node.js platform behind them and ' +
  'lead small teams on selected projects. On my own time I design, build and publish mobile apps and games for ' +
  `Android and iOS (Flutter, Godot), ${word(onPlay)} of them live on Google Play. ` +
  'Comfortable moving between Java, TypeScript, Python, PHP and C++/embedded.';

export type Job = {
  role: string;
  company: string;
  /** Company website, shown as a link on the site only (never in the PDF). */
  url?: string;
  place: string;
  start: string;
  end: string;
  blurb?: string;
  bullets: string[];
  stack: string[];
};

export const experience: Job[] = [
  {
    role: 'Full-Stack Software Engineer',
    company: 'Colete-Online',
    url: 'https://www.colete-online.ro',
    place: 'Bucharest, Romania',
    start: 'Jul 2025',
    end: 'Present',
    blurb:
      'Parcel-delivery platform for online shops: couriers, lockers and e-commerce integrations.',
    bullets: [
      'Develop and maintain the shipping modules for WooCommerce, PrestaShop, Magento 2 and OpenCart and the shared PHP library behind them: pickup-point and locker selection on an embeddable map widget (TypeScript), address autocomplete, cash on delivery, AWB generation, multi-currency pricing.',
      'Full-stack work on the main platform (Angular, Node.js, TypeScript, Prisma, MySQL, Redis): public order and price API, shipping-point endpoints, API-key management, Redis pub/sub cache invalidation, payments and subscriptions.',
      'Lead small development teams on selected projects and tasks: planning, splitting the work, code review.',
      'Set up CI/CD across the repositories: GitHub Actions on self-hosted runners, Playwright end-to-end suites with nightly runs over several platform versions, release packaging.',
      'Conducted technical interviews for the 2026 interns and take part in infrastructure decisions.',
      'Prototyped a parcel-locker scanning station in Python: camera capture, laser-line detection to measure parcels, tray and arm motion control, kiosk UI on a portrait touchscreen.',
      'C++ and embedded work on a real helicopter project.',
    ],
    stack: ['TypeScript', 'Angular', 'Node.js', 'PHP', 'Prisma', 'MySQL', 'Redis', 'Docker', 'Playwright', 'GitHub Actions', 'Python', 'C++'],
  },
  {
    role: 'Software Engineer',
    company: 'BBMM Software',
    url: 'https://www.bbmmsoftware.com',
    place: 'Remote',
    start: 'Apr 2025',
    end: 'Sep 2025',
    blurb: 'Small team building a web product for GoAhead Ventures, a US client.',
    bullets: [
      'Full-stack development: React front end, FastAPI (Python) services and SQL; Git-based CI/CD and direct contact with the client on scope and delivery.',
    ],
    stack: ['React', 'FastAPI', 'Python', 'SQL', 'CI/CD'],
  },
  {
    role: 'Freelance Mobile Developer',
    company: 'Self-employed',
    place: 'Remote',
    start: 'Oct 2024',
    end: 'Apr 2025',
    bullets: [
      'Sona: Android app that detects car malfunctions from engine sound, with a Python inference server for the ML model deployed on Google Cloud with Docker and GitHub Actions.',
      'Biblia Noul Testament audio: audio Bible app shipped on both Android (Java) and iOS (Swift).',
    ],
    stack: ['Android', 'Java', 'Swift', 'Python', 'Machine Learning', 'GCP', 'Docker'],
  },
];

export type Product = {
  name: string;
  slug: string;
  kind: string;
  line: string;
  tech: string;
};

export const productsIntro =
  'Mobile apps and games for Android and iOS, published under the VitpApps name as a solo developer: product ' +
  'design, code, CI/CD to both stores, store listings in 18 languages, monetisation and legal compliance (GDPR, ' +
  `App Tracking Transparency, data-deletion flows). ${word(onPlay)[0].toUpperCase() + word(onPlay).slice(1)} are live on Google Play` +
  (onAppStore ? `, ${word(onAppStore)} also on the App Store.` : '.');

export const products: Product[] = [
  {
    name: 'Orewalk',
    slug: 'orewalk',
    kind: 'Location-based game',
    line: 'Walk outdoors to claim real hexagons of the map as mining licences; each cell holds the resources really found there, from regional geology and land-cover data. Idle economy and trading between players.',
    tech: 'Flutter, MapLibre, Flame, Supabase, H3 grid, AdMob, in-app purchases.',
  },
  {
    name: 'Solvyx',
    slug: 'solvyx',
    kind: 'Puzzle app',
    line: 'Eight logic puzzles with seed-generated levels, a daily challenge, global leaderboards and asynchronous duels opened through deep links.',
    tech: 'Flutter, Drift (SQLite), Supabase, App Links and Universal Links, AdMob, in-app purchases.',
  },
  {
    name: 'Naova',
    slug: 'naova',
    kind: 'Health tracker',
    line: 'Migraine and cycle self-management diary: attack logging in two taps, pattern insights, PDF report for the doctor, encrypted backup. On Google Play and the App Store.',
    tech: 'Flutter, SQLite, RevenueCat subscriptions.',
  },
  {
    name: 'MoneyManager',
    slug: 'moneymanager',
    kind: 'Finance app',
    line: 'Expense tracker with budgets, 150+ currencies and sync. Version 1 in Java and Firebase; version 2 rebuilt in Flutter with local-first sync, shared family spaces and AI-assisted capture from bank notifications.',
    tech: 'Flutter, PostgreSQL.',
  },
  {
    name: 'Huglet',
    slug: 'huglet',
    kind: 'Couples widget',
    line: 'Drawings and notes delivered to a partner’s home-screen widget and recorded haptic touches, with consent and quiet hours enforced server-side.',
    tech: 'Flutter, WidgetKit, Android AppWidget, Supabase, FCM.',
  },
  {
    name: 'Mathine',
    slug: 'mathine',
    kind: 'Factory puzzle game',
    line: 'A factory for numbers: belts and arithmetic machines fill the orders of a hub on an endless map. Player-made functions, a daily mystery machine, co-op with friends.',
    tech: 'Godot 4, deterministic simulation, Cloudflare Durable Objects.',
  },
  {
    name: 'Sliceward',
    slug: 'sliceward',
    kind: 'Puzzle game',
    line: 'Split-screen puzzle about dimensions, from 0D to 4D: move a knife through the N-dimensional world, solve the (N−1)-dimensional slice. 180 missions plus 900 classic levels.',
    tech: 'Godot 4, headless property tests.',
  },
  {
    name: 'Impossible Taxi',
    slug: 'impossible-taxi',
    kind: 'Puzzle game',
    line: 'Perspective-illusion puzzle: roads that look connected on screen are connected. Deterministic physics checked by property-based and fuzz test suites.',
    tech: 'Godot 4, custom perspective-alignment engine.',
  },
  {
    name: 'Imnuri Tineret Cahul',
    slug: 'imnuri-tineret-cahul',
    kind: 'Hymn book app, 2021',
    line: 'My first app, written in high school, still on Google Play: hymn lyrics, sheet music and recordings.',
    tech: 'Android, Java.',
  },
];

export const education = [
  {
    degree: 'BSc in Computer Science',
    school: 'Faculty of Automatic Control and Computer Science, National University of Science and Technology Politehnica Bucharest',
    start: '2022',
    end: '2026',
    notes:
      'Coursework: algorithms, operating systems, parallel and distributed algorithms, networks, cloud and microservices (Docker Swarm, Kubernetes), security, machine learning.',
  },
  {
    degree: 'Mathematics and Computer Science profile',
    school: 'Ioan Vodă Theoretical High School, Cahul, Republic of Moldova',
    start: '2018',
    end: '2022',
    notes: '',
  },
];

export type OtherProject = { name: string; line: string; url: string };

export const otherProjects: OtherProject[] = [
  { name: 'GuessWordGame', line: 'Telegram bot with a word-guessing game (Python).', url: 'https://github.com/vitp15/guess-word-game-telbot' },
  { name: 'Physics simulations for YouTube Shorts', line: 'Bouncing-ball and collision animations rendered in Python, plus a MIDI playground.', url: 'https://github.com/vitp15/collisionShow' },
  { name: 'LogoSimilarity', line: 'Clustering company logos by visual similarity (Python).', url: 'https://github.com/vitp15/LogoSimilarity' },
  { name: 'SnakeGame', line: 'Snake played inside the file explorer (Python).', url: 'https://github.com/vitp15/SnakeGame' },
  { name: 'University projects', line: 'RoomReserve, a microservice backend on Docker Swarm (Nginx gateway, Keycloak, Prometheus, Grafana); a process scheduler in Rust, an asynchronous web server and a memory allocator in C, a Halite bot in C++.', url: '' },
];

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['TypeScript', 'JavaScript', 'PHP', 'Python', 'Java', 'C/C++', 'Rust', 'Dart', 'Swift', 'GDScript', 'SQL'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'Prisma', 'MySQL', 'PostgreSQL', 'Redis', 'REST APIs', 'FastAPI', 'Django', 'Supabase', 'Firebase'] },
  { group: 'Web, e-commerce', items: ['Angular', 'React', 'Vite', 'HTML/CSS', 'WordPress/WooCommerce', 'PrestaShop', 'Magento 2', 'OpenCart'] },
  { group: 'Mobile and games', items: ['Flutter', 'Android (Java)', 'iOS (Swift)', 'Godot 4', 'home-screen widgets', 'push notifications', 'in-app purchases (StoreKit 2, Play Billing, RevenueCat)', 'AdMob'] },
  { group: 'DevOps and quality', items: ['Docker', 'Docker Compose/Swarm', 'Kubernetes', 'GitHub Actions', 'self-hosted runners', 'Codemagic', 'Xcode Cloud', 'Google Cloud', 'Playwright', 'Sentry'] },
  { group: 'Practices', items: ['team leadership', 'architecture and stack decisions', 'CI/CD design', 'technical interviews', 'code review', 'domain-driven design', 'dependency injection', 'property-based testing', 'AI-assisted development (Claude Code)'] },
];

export const languages = [
  { name: 'Romanian', level: 'native' },
  { name: 'Russian', level: 'fluent' },
  { name: 'English', level: 'fluent' },
];
