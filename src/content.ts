// Most of the copy, every section, project and link on this site lives here.
// Edit this file first; the components only lay it out. Search for "JANE" to
// find the placeholder identity. The document title and description in
// index.html are the one exception, and are called out in the README.

export const person = {
  name: 'JANE DOE',
  role: 'FULL-STACK DEVELOPER',
  status: 'OPEN TO WORK',
  location: 'BERLIN / REMOTE',
  locationNote: 'REMOTE, OR BERLIN',
  email: 'hello@janedoe.dev',
  domain: 'JANEDOE.DEV',
  domainUrl: 'https://example.com',
  tagline: 'BUILT ON PHOSPHOR / A CRT PORTFOLIO KIT',
  version: 'v2026.11',
  kitUrl: 'https://github.com/Lordbeatus/phosphor-crt',
}

export const banner = {
  title: 'CRT PORTFOLIO / ONE TUBE',
  right: 'SIGNAL STABLE / 9600 BAUD',
  lines: [
    `${person.name} / ${person.role}.`,
    'BROWSER TO DATABASE. DESIGN TO DEPLOY.',
    `${person.status}. ${person.locationNote}.`,
  ],
}

export type ArtKey = 'cloud' | 'together' | 'apps' | 'key' | 'display' | 'terminal' | 'person' | 'layers' | 'mail'

export type SectionId = 'work' | 'about' | 'stack' | 'contact'

export type Section = {
  id: SectionId
  label: string
  kicker: string
  headline: string
  route: string
  art: ArtKey
  caption: string[]
  detail: string[]
}

export const sections: Section[] = [
  {
    id: 'work',
    label: 'WORK',
    kicker: 'SECTION 01 / SELECTED WORK',
    headline: 'THREE THINGS I BUILT, AND STILL STAND BEHIND.',
    route: '[ 01 / 2024 <-> 2026 ]',
    art: 'terminal',
    caption: ['DASHBOARDS, EDITORS AND SMALL SHARP TOOLS.', 'EVERY ONE SHIPPED WITH A REAL URL.'],
    detail: [
      'I build interfaces that feel fast and systems that stay boring under load. Most of my work lives in the space between a design file and a database.',
      'The short list is below. Open a project for the problem, the stack and the link.',
    ],
  },
  {
    id: 'about',
    label: 'ABOUT',
    kicker: 'SECTION 02 / ABOUT',
    headline: 'I LIKE BORING INFRASTRUCTURE AND LOUD INTERFACES.',
    route: '[ 02 / HUMAN <-> MACHINE ]',
    art: 'person',
    caption: ['SIX YEARS OF SHIPPING, MOSTLY WEB.', 'HAPPIEST WHEN THE BUILD IS GREEN.'],
    detail: [
      'I started in support, fixing other people\u2019s forms one field at a time. That is still the job: find the thing that confuses people, then remove it.',
      'These days I work across the stack: React and TypeScript at the front, Node and SQL behind it, and just enough infrastructure to keep the lights on without a pager.',
      'I care about keyboard paths, honest loading states and sites that still work on a train. When I am not building, I am probably scanning a zine or fixing a mechanical keyboard.',
    ],
  },
  {
    id: 'stack',
    label: 'STACK',
    kicker: 'SECTION 03 / STACK',
    headline: 'THE TOOLS I REACH FOR WITHOUT THINKING.',
    route: '[ 03 / TYPE <-> SHIP ]',
    art: 'layers',
    caption: ['TYPESCRIPT FIRST. BORING CHOICES ELSEWHERE.', 'IF IT NEEDS A MANUAL, IT BETTER PAY RENT.'],
    detail: [
      'A short list, and one I actually keep current. I would rather know five tools deeply than forty by name.',
      'On a new project I start with TypeScript, Vite and a single database. Everything else has to earn its place.',
    ],
  },
  {
    id: 'contact',
    label: 'CONTACT',
    kicker: 'SECTION 04 / CONTACT',
    headline: 'THE INBOX IS OPEN. NO FORMS, NO FUNNELS.',
    route: '[ 04 / YOU <-> ME ]',
    art: 'mail',
    caption: ['FREELANCE, FULL-TIME OR ONE GOOD QUESTION.', 'I ANSWER EVERYTHING WITHIN A DAY OR TWO.'],
    detail: [
      'The fastest way to reach me is email. Tell me what you are building, what is in the way, and roughly when it needs to exist.',
      'I am open to full-time roles and short freelance projects. Remote first; Berlin if you are local.',
    ],
  },
]

export const menu = {
  title: 'INDEX / 4 SECTIONS',
  keyboardReady: 'KEYBOARD READY',
  keyboardHint: '↑↓←→ SELECT / ↵ OPEN',
  readSection: 'READ THIS SECTION',
  allShortcuts: 'ALL SHORTCUTS',
  colorLabel: 'COLOR',
}

export type Project = {
  id: string
  name: string
  year: string
  role: string
  blurb: string
  detail: string[]
  stack: string[]
  live: string
  code: string
}

export const projects: Project[] = [
  {
    id: 'loop',
    name: 'LOOP',
    year: '2026',
    role: 'DESIGN + BUILD',
    blurb: 'A habit tracker that fits on one screen and works offline.',
    detail: [
      'One screen: today\u2019s habits, a streak count and a seven-day bar chart. No account, no sync, no notifications begging for attention.',
      'Everything lives in IndexedDB and installs as a PWA, so the data stays on the device. The whole app is 38 KB of JavaScript after gzip.',
    ],
    stack: ['REACT', 'TYPESCRIPT', 'INDEXEDDB'],
    live: 'https://example.com',
    code: 'https://example.com',
  },
  {
    id: 'shelf',
    name: 'SHELF',
    year: '2025',
    role: 'BUILD',
    blurb: 'Fuzzy search across 4,000 zine scans, in the browser.',
    detail: [
      'Shelf searches a small archive by title, decade and whatever is legible in the OCR. The index is built at deploy time and downloaded once.',
      'Queries run in a web worker, so typing stays smooth while the search happens. Results open in a keyboard-first reader with a real page-turn.',
    ],
    stack: ['TYPESCRIPT', 'WEB WORKERS', 'SQLITE'],
    live: 'https://example.com',
    code: 'https://example.com',
  },
  {
    id: 'night-shift',
    name: 'NIGHT SHIFT',
    year: '2024',
    role: 'BUILD',
    blurb: 'A status page for people who are awake at 3am.',
    detail: [
      'One line per service, green or not, and a plain log of every incident. The page loads in under 20 KB and works with JavaScript off.',
      'It is static HTML generated from a JSON file and deployed to a CDN, so the whole thing costs nothing to run and nothing to keep alive.',
    ],
    stack: ['ASTRO', 'JSON', 'CDN'],
    live: 'https://example.com',
    code: 'https://example.com',
  },
]

export const facts = [
  { k: 'BASE', v: person.location },
  { k: 'EXPERIENCE', v: '6 YEARS' },
  { k: 'FOCUS', v: 'PRODUCT ENGINEERING' },
  { k: 'STATUS', v: person.status },
]

export const stackGroups = [
  { label: 'LANGUAGES', items: ['TYPESCRIPT', 'JAVASCRIPT', 'PYTHON', 'SQL', 'CSS'] },
  { label: 'FRONT END', items: ['REACT', 'VITE', 'TAILWIND', 'MOTION'] },
  { label: 'BACK END', items: ['NODE', 'HONO', 'POSTGRES', 'SQLITE', 'D1'] },
  { label: 'TOOLS', items: ['GIT', 'FIGMA', 'PLAYWRIGHT', 'CLOUDFLARE', 'BUN'] },
]

export const links = [
  { label: 'EMAIL', value: person.email, href: `mailto:${person.email}` },
  { label: 'GITHUB', value: 'GITHUB.COM/JANEDOE', href: 'https://example.com' },
  { label: 'LINKEDIN', value: 'LINKEDIN.COM/IN/JANEDOE', href: 'https://example.com' },
  { label: 'READ.CV', value: 'READ.CV/JANEDOE', href: 'https://example.com' },
]

export const prompt = {
  intro: ['who are you?', 'what have you shipped?', 'what do you build with?', 'how do i reach you?'],
  label: 'YOU',
  placeholder: 'type help, or ask whoami',
  send: 'SEND',
  actions: [
    { label: 'WORK', key: 'W', section: 'work' },
    { label: 'ABOUT', key: 'A', section: 'about' },
    { label: 'STACK', key: 'S', section: 'stack' },
  ] as { label: string; key: string; section: SectionId }[],
  emailAction: 'EMAIL',
  sessionTitle: 'SESSION / TTY01',
  back: 'BACK TO SECTIONS',
  clear: 'CLEAR',
  emptyHint: 'NOTHING TO SEND. TYPE HELP TO LIST COMMANDS.',
}

export const commands: { name: string; usage?: string; text: string }[] = [
  { name: 'help', text: 'list commands' },
  { name: 'whoami', text: 'the short version' },
  { name: 'work', text: 'selected projects' },
  { name: 'about', text: 'the longer version' },
  { name: 'stack', text: 'tools i reach for' },
  { name: 'contact', text: 'email and links' },
  { name: 'open', usage: 'open [project]', text: 'open a project' },
  { name: 'email', text: 'copy my address' },
  { name: 'color', usage: 'color [orange|amber|green]', text: 'change the phosphor' },
  { name: 'fx', usage: 'fx [on|off]', text: 'scanlines and flicker' },
  { name: 'shortcuts', text: 'show every key' },
  { name: 'clear', text: 'clear the session' },
]

export type Shortcut = { keys: string[]; label: string; scope: 'ANYWHERE' | 'SECTIONS' | 'PROMPT' }

const actionShortcuts: Shortcut[] = prompt.actions.map((a) => ({
  keys: [a.key],
  label: a.label,
  scope: 'SECTIONS',
}))

export const shortcuts: Shortcut[] = [
  { keys: ['↑', '↓'], label: 'SELECT A SECTION', scope: 'SECTIONS' },
  { keys: ['1', '-', '4'], label: 'JUMP TO A SECTION', scope: 'SECTIONS' },
  { keys: ['↵'], label: 'OPEN THE SELECTED SECTION', scope: 'SECTIONS' },
  { keys: ['U'], label: 'READ THIS SECTION', scope: 'SECTIONS' },
  ...actionShortcuts,
  { keys: ['/'], label: 'FOCUS THE PROMPT', scope: 'SECTIONS' },
  { keys: ['↑', '↓'], label: 'RECALL EARLIER COMMANDS', scope: 'PROMPT' },
  { keys: ['ESC'], label: 'LEAVE THE PROMPT', scope: 'PROMPT' },
  { keys: ['C'], label: 'CYCLE COLOR', scope: 'ANYWHERE' },
  { keys: ['F'], label: 'SCANLINES + FLICKER ON/OFF', scope: 'ANYWHERE' },
  { keys: ['?'], label: 'THIS LIST', scope: 'ANYWHERE' },
  { keys: ['ESC'], label: 'CLOSE AN OVERLAY', scope: 'ANYWHERE' },
]

export type Phosphor = 'orange' | 'amber' | 'green'
export const phosphors: { id: Phosphor; label: string }[] = [
  { id: 'orange', label: 'ORANGE' },
  { id: 'amber', label: 'AMBER' },
  { id: 'green', label: 'GREEN' },
]

// Mirrors the tokens in src/styles.css, for the #styleguide page.
export const styleguide = {
  palettes: {
    orange: { ph: '#ff9f2e', 'ph-dim': '#e08a2a', 'ph-faint': '#8a5418', 'ph-ink': '#1c0900', glass: '#0d0703', 'glass-2': '#170b04' },
    amber: { ph: '#ffc23d', 'ph-dim': '#d9a133', 'ph-faint': '#7d5c17', 'ph-ink': '#1d1300', glass: '#0c0903', 'glass-2': '#161005' },
    green: { ph: '#5cff86', 'ph-dim': '#45c967', 'ph-faint': '#1f6b33', 'ph-ink': '#021a08', glass: '#030a05', 'glass-2': '#061309' },
  } as Record<Phosphor, Record<string, string>>,
  swatchNotes: {
    ph: 'TEXT, FILLS, LIT BARS',
    'ph-dim': 'SECONDARY TEXT (AA)',
    'ph-faint': 'RULES AND LEADERS ONLY',
    'ph-ink': 'TEXT ON FILLS',
    glass: 'TUBE GLASS',
    'glass-2': 'TUBE CENTRE GLOW',
  } as Record<string, string>,
  type: [
    { token: 'text-display', px: 56, sample: 'OPEN TO WORK' },
    { token: 'text-title', px: 34, sample: 'SELECTED WORK' },
    { token: 'text-lead', px: 24, sample: 'BROWSER TO DATABASE. DESIGN TO DEPLOY.' },
    { token: 'text-body', px: 20, sample: 'THREE THINGS I BUILT, AND STILL STAND BEHIND.' },
    { token: 'text-micro', px: 16, sample: 'CRT PORTFOLIO / ONE TUBE' },
  ],
  spacing: [4, 8, 12, 16, 20, 24, 32, 40, 56],
  radii: [
    { token: 'radius-chip', px: 2 },
    { token: 'radius-tube-sm', px: 22 },
    { token: 'radius-tube', px: 48 },
  ],
  shadows: [
    { token: 'shadow-glow-sm', note: 'LIT BARS, TAGS' },
    { token: 'shadow-glow', note: 'BANNER, HOVERED FILLS, FOCUS' },
    { token: 'shadow-tube', note: 'THE CRT GLASS' },
  ],
  motion: [
    { token: 'animate-power-on', value: '520ms ease-crt', note: 'TUBE WARMS UP ONCE PER LOAD' },
    { token: 'animate-row-in', value: '260ms ease-crt', note: 'ROWS TYPE IN' },
    { token: 'animate-blink', value: '1.06s steps(1)', note: 'BLOCK CURSOR' },
    { token: 'animate-flicker', value: '5s steps(1)', note: 'GLASS FLICKER, MAX 4% DIP' },
    { token: 'animate-scan', value: '9s linear', note: 'BRIGHT BAND DRIFT' },
  ],
  accordion: [
    { q: 'CAN I CHANGE THE PHOSPHOR?', a: 'Yes. Press C on any screen, or set data-phosphor on the html element.' },
    { q: 'DOES IT NEED A SERVER?', a: 'No. It builds to a static site; the prompt runs entirely in the browser.' },
  ],
}
