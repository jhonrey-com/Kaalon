import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createBlockNode, createSectionNode } from '../src/core/blocks';
import { validateProject } from '../src/core/diagnostics';
import { UI_CHROME_PRESETS, createMockCollection } from '../src/core/enterpriseSuite';
import { compileProjectToFiles } from '../src/core/htmlCodec';
import { scanProjectSecurity } from '../src/core/securityScanner';
import { KaalonStore, createEmptyProject } from '../src/core/state';
import type { CanvasNode, KaalonPage, KaalonProject } from '../src/core/types';

interface EditorialStory {
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  publication: string;
  topic: 'Engineering' | 'Design' | 'Systems' | 'Climate' | 'Culture';
  date: string;
  readTime: string;
  claps: number;
  responses: { author: string; date: string; text: string }[];
  thumbSvg: string;
  coverSvg: string;
  paragraphs: string[];
  headings: [string, string];
  blockquote: string;
  codeSnippet?: string;
}

const FOLIO_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 28" width="36" height="25" fill="none" aria-hidden="true"><circle cx="11" cy="14" r="9.5" fill="currentColor"/><ellipse cx="26.5" cy="14" rx="4.5" ry="8.5" fill="currentColor"/><ellipse cx="36" cy="14" rx="2" ry="7.2" fill="currentColor"/></svg>`;

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="7" fill="#191919"/><circle cx="10.5" cy="16" r="5.5" fill="#ffffff"/><ellipse cx="20.5" cy="16" rx="2.8" ry="5" fill="#ffffff"/><ellipse cx="26" cy="16" rx="1.4" ry="4.2" fill="#1a8917"/></svg>`;

const MASTHEAD_ART_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200" fill="none" aria-hidden="true"><rect x="12" y="16" width="180" height="168" rx="4" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.22"/><line x1="36" y1="50" x2="156" y2="50" stroke="currentColor" stroke-width="2.5" stroke-opacity="0.85"/><line x1="36" y1="68" x2="164" y2="68" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.35"/><line x1="36" y1="84" x2="144" y2="84" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.35"/><rect x="36" y="106" width="130" height="52" rx="3" fill="#1a8917" fill-opacity="0.14" stroke="#1a8917" stroke-width="1.4"/><circle cx="242" cy="76" r="46" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.28"/><circle cx="242" cy="76" r="22" fill="#1a8917"/><path d="M196 154 H296" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.35"/><path d="M210 170 H282" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.2"/></svg>`;

const SEARCH_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" stroke-width="1.6"/><path d="M13 13L17 17" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;

const THEME_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="4" stroke="currentColor" stroke-width="1.5"/><path d="M10 2V4M10 16V18M2 10H4M16 10H18M4.3 4.3L5.7 5.7M14.3 14.3L15.7 15.7M15.7 4.3L14.3 5.7M5.7 14.3L4.3 15.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

const BOOKMARK_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M5 3.5C5 2.95 5.45 2.5 6 2.5H14C14.55 2.5 15 2.95 15 3.5V17.2L10 14L5 17.2V3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

const CLAP_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M12 4.5V2M7.5 6L6 4M16.5 6L18 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M9.5 12.2L13 8.7C13.7 8 14.8 8 15.5 8.7C16.2 9.4 16.2 10.5 15.5 11.2L12.6 14.1L16.2 10.5C16.9 9.8 18 9.8 18.7 10.5C19.4 11.2 19.4 12.3 18.7 13L13.4 18.3C11.4 20.3 8.2 20.3 6.2 18.3C4.2 16.3 4.2 13.1 6.2 11.1L10.3 7C11 6.3 12.1 6.3 12.8 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const COMMENT_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M3.5 5.5C3.5 4.4 4.4 3.5 5.5 3.5H14.5C15.6 3.5 16.5 4.4 16.5 5.5V12C16.5 13.1 15.6 14 14.5 14H8.5L4.5 17V14H5.5C4.4 14 3.5 13.1 3.5 12V5.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

const SHARE_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M10 3V12M10 3L6.5 6.5M10 3L13.5 6.5M4 12.5V15.5C4 16.05 4.45 16.5 5 16.5H15C15.55 16.5 16 16.05 16 15.5V12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function makeAvatarSvg(initials: string, bg: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="${bg}"/><text x="12" y="15.5" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" font-weight="600" fill="#ffffff">${initials}</text></svg>`;
}

const STORIES: EditorialStory[] = [
  {
    slug: 'local-first-software',
    title: 'Why Local-First Software Feels Faster Than Cloud Apps',
    subtitle: 'Reading from memory and syncing in the background removes waiting from everyday tools.',
    author: 'Maya Lin',
    authorInitials: 'ML',
    authorColor: '#1a8917',
    publication: 'Systems Dispatch',
    topic: 'Engineering',
    date: 'Nov 28',
    readTime: '7 min read',
    claps: 412,
    responses: [
      {
        author: 'David Park',
        date: 'Nov 29',
        text: 'Putting IndexedDB reads in front of the network call shaved 400ms off every view transition in our editor.',
      },
      {
        author: 'Sofia Alvarez',
        date: 'Nov 30',
        text: 'Conflict resolution gets much simpler once mutations carry explicit timestamps and field-level merges.',
      },
    ],
    thumbSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 106" width="160" height="106" fill="none"><rect width="160" height="106" rx="4" fill="#f3f4f6"/><rect x="18" y="18" width="52" height="70" rx="4" fill="#191919"/><rect x="90" y="18" width="52" height="70" rx="4" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/><path d="M70 44H90M84 38L90 44L84 50" stroke="#1a8917" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="28" y="30" width="32" height="6" rx="2" fill="#1a8917"/><rect x="28" y="44" width="24" height="5" rx="2" fill="#9ca3af"/><rect x="100" y="30" width="32" height="6" rx="2" fill="#191919"/></svg>`,
    coverSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 280" width="680" height="280" fill="none"><rect width="680" height="280" rx="6" fill="#f5f5f5"/><rect x="74" y="48" width="210" height="184" rx="8" fill="#191919"/><rect x="396" y="48" width="210" height="184" rx="8" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/><path d="M284 122H396M380 108L396 122L380 136" stroke="#1a8917" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M396 164H284M300 150L284 164L300 178" stroke="#52525b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="104" y="84" width="120" height="12" rx="3" fill="#1a8917"/><rect x="104" y="114" width="146" height="8" rx="3" fill="#52525b"/><rect x="104" y="134" width="110" height="8" rx="3" fill="#52525b"/><rect x="426" y="84" width="120" height="12" rx="3" fill="#191919"/><rect x="426" y="114" width="146" height="8" rx="3" fill="#a1a1aa"/><rect x="426" y="134" width="110" height="8" rx="3" fill="#a1a1aa"/></svg>`,
    headings: [
      'Latency Changes How People Think',
      'Keeping Sync Boring and Deterministic',
    ],
    blockquote:
      'Every 250-millisecond spinner interrupts short-term working memory. Instant writes keep the tool invisible so attention stays on the work.',
    codeSnippet: `async function commitChange(store, mutation) {\n  store.applyLocally(mutation);\n  store.renderNow();\n  await queueBackgroundSync(mutation);\n}`,
    paragraphs: [
      'Most web software puts an HTTP round-trip between a user click and a screen update. Even on fast fiber connections, DNS, TLS negotiation, server queuing, and database locks add 120 to 400 milliseconds to actions that could finish in under two milliseconds locally.',
      'Local-first tools flip that order. Data lives first on the user device inside IndexedDB, SQLite, or plain files on disk. Clicking Save updates local state right away, writes asynchronously, and synchronizes in the background whenever a network connection exists.',
      'Once engineers move primary reads off remote servers, user interfaces get simpler as well. Skeleton placeholders, disabled submit buttons, and retry banners disappear from common paths because reads never fail when the data is already sitting in local memory.',
      'Good synchronization does not require exotic math for most applications. Recording explicit per-field timestamps or an append-only operation log lets offline edits merge predictably when the laptop reconnects on the train home.',
    ],
  },
  {
    slug: 'typography-that-disappears',
    title: 'The Case for Typography That Gets Out of the Way',
    subtitle: 'Measured line lengths, honest margins, and steady vertical rhythm make long essays easy to finish.',
    author: 'Daniel Okafor',
    authorInitials: 'DO',
    authorColor: '#0369a1',
    publication: 'Type & Grid',
    topic: 'Design',
    date: 'Nov 24',
    readTime: '5 min read',
    claps: 289,
    responses: [
      {
        author: 'Rachel Kim',
        date: 'Nov 25',
        text: 'Setting body width near 680px works across almost every monitor size without squinting.',
      },
    ],
    thumbSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 106" width="160" height="106" fill="none"><rect width="160" height="106" rx="4" fill="#eef2f6"/><text x="24" y="64" font-family="Georgia, serif" font-size="44" font-weight="700" fill="#191919">Aa</text><line x1="88" y1="32" x2="138" y2="32" stroke="#1a8917" stroke-width="3"/><line x1="88" y1="46" x2="136" y2="46" stroke="#64748b" stroke-width="2"/><line x1="88" y1="58" x2="124" y2="58" stroke="#64748b" stroke-width="2"/><line x1="88" y1="70" x2="132" y2="70" stroke="#64748b" stroke-width="2"/></svg>`,
    coverSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 260" width="680" height="260" fill="none"><rect width="680" height="260" rx="6" fill="#f4f6f9"/><line x1="120" y1="44" x2="560" y2="44" stroke="#cbd5e1" stroke-width="1"/><line x1="120" y1="216" x2="560" y2="216" stroke="#cbd5e1" stroke-width="1"/><text x="150" y="168" font-family="Georgia, serif" font-size="112" font-weight="700" fill="#191919">Aa</text><line x1="340" y1="86" x2="530" y2="86" stroke="#1a8917" stroke-width="4"/><line x1="340" y1="112" x2="520" y2="112" stroke="#64748b" stroke-width="2.5"/><line x1="340" y1="134" x2="480" y2="134" stroke="#64748b" stroke-width="2.5"/><line x1="340" y1="156" x2="510" y2="156" stroke="#64748b" stroke-width="2.5"/><line x1="340" y1="178" x2="450" y2="178" stroke="#94a3b8" stroke-width="2.5"/></svg>`,
    headings: ['Measure Beats Novelty', 'Contrast Is Comfort'],
    blockquote:
      'Readers rarely complain about fonts they do not notice. They close tabs when lines run too wide or type sits too light against the screen.',
    paragraphs: [
      'A reading column has one job: carry attention cleanly from the first line of a paragraph to the last without forcing the eye to hunt across wide monitors.',
      'Keeping line lengths between 60 and 74 characters around 20px Georgia or Charter creates natural return sweeps. Pair that column with a 1.7 line-height and generous vertical spacing between headings so sections breathe on both laptops and phones.',
      'Avoid low-contrast gray ink for long body prose. Saving muted tones strictly for dates, labels, and secondary navigation keeps long-form paragraphs sharp and comfortable after twenty minutes of reading.',
    ],
  },
  {
    slug: 'small-teams-high-trust',
    title: 'How Small Engineering Teams Ship Without Endless Meetings',
    subtitle: 'Clear written specs and short review loops beat recurring status calls.',
    author: 'Hannah Cho',
    authorInitials: 'HC',
    authorColor: '#7c2d12',
    publication: 'Field Notes',
    topic: 'Culture',
    date: 'Nov 19',
    readTime: '6 min read',
    claps: 534,
    responses: [
      {
        author: 'Marcus Grant',
        date: 'Nov 20',
        text: 'Writing one page before touching a branch cut our back-and-forth review cycles in half.',
      },
    ],
    thumbSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 106" width="160" height="106" fill="none"><rect width="160" height="106" rx="4" fill="#f3f4f6"/><circle cx="48" cy="53" r="18" fill="#191919"/><circle cx="80" cy="53" r="18" fill="#1a8917" fill-opacity="0.88"/><circle cx="112" cy="53" r="18" stroke="#191919" stroke-width="2" fill="#ffffff"/></svg>`,
    coverSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 240" width="680" height="240" fill="none"><rect width="680" height="240" rx="6" fill="#f4f4f5"/><circle cx="240" cy="120" r="56" fill="#191919"/><circle cx="340" cy="120" r="56" fill="#1a8917" fill-opacity="0.9"/><circle cx="440" cy="120" r="56" fill="#ffffff" stroke="#191919" stroke-width="2"/></svg>`,
    headings: ['Written Proposals Scale Focus', 'Small Pull Requests Keep Momentum'],
    blockquote:
      'A clear 400-word note read asynchronously in four minutes saves six engineers an hour on a calendar call.',
    paragraphs: [
      'Calendar fragmentation silently destroys deep work. When engineers get interrupted every two hours for sync check-ins, complex debugging stretches across days instead of finishing in one sitting.',
      'High-output small teams default to written proposals before building. Writing forces vague assumptions into the open: edge cases, failure modes, and schema changes are easy to inspect in plain text before a line of code gets merged.',
      'Keep pull requests focused under 300 lines when possible. Reviewers catch subtle logic flaws immediately when the diff fits cleanly in working memory.',
    ],
  },
  {
    slug: 'urban-heat-tree-canopy',
    title: 'Mapping Shade: Why Neighborhood Tree Canopy Determines Summer Heat',
    subtitle: 'Block-level temperature sensors show how street trees lower afternoon pavement heat by up to 9 degrees.',
    author: 'Tomas Vega',
    authorInitials: 'TV',
    authorColor: '#166534',
    publication: 'Civic Atlas',
    topic: 'Climate',
    date: 'Nov 14',
    readTime: '8 min read',
    claps: 678,
    responses: [],
    thumbSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 106" width="160" height="106" fill="none"><rect width="160" height="106" rx="4" fill="#ecfdf5"/><circle cx="54" cy="48" r="24" fill="#1a8917"/><circle cx="84" cy="40" r="18" fill="#15803d"/><rect x="51" y="64" width="6" height="26" fill="#3f3f46"/><rect x="96" y="54" width="44" height="36" rx="2" fill="#27272a"/></svg>`,
    coverSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 260" width="680" height="260" fill="none"><rect width="680" height="260" rx="6" fill="#ecfdf5"/><circle cx="220" cy="116" r="58" fill="#1a8917"/><circle cx="288" cy="102" r="44" fill="#15803d"/><rect x="214" y="160" width="12" height="58" fill="#3f3f46"/><rect x="370" y="128" width="190" height="90" rx="4" fill="#18181b"/><line x1="70" y1="218" x2="610" y2="218" stroke="#065f46" stroke-width="2"/></svg>`,
    headings: ['Measuring Heat at Street Level', 'Shade Where Bus Riders Wait'],
    blockquote:
      'Satellite maps show regional averages, but pedestrian heat stress happens at shoulder height beside sunlit asphalt.',
    paragraphs: [
      'City heat maps often average readings across entire zip codes, hiding ten-degree differences between adjoining streets. Open tree-canopy corridors stay noticeably cooler well past sunset.',
      'Deploying low-cost mobile bike sensors across thirty neighborhoods gave planners block-by-block temperature traces during peak August afternoons. Unshaded transit stops routinely measured six to nine degrees warmer than blocks planted with mature oaks.',
      'Planting programs have the largest health payoff when funds prioritize transit corridors, school walks, and dense apartment blocks with little green cover.',
    ],
  },
  {
    slug: 'designing-calm-notifications',
    title: 'Stop Interrupting Users for Routine Events',
    subtitle: 'Reserving banners and modals strictly for decisions that need immediate action.',
    author: 'Priya Nair',
    authorInitials: 'PN',
    authorColor: '#9333ea',
    publication: 'Human Interfaces',
    topic: 'Design',
    date: 'Nov 9',
    readTime: '4 min read',
    claps: 198,
    responses: [],
    thumbSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 106" width="160" height="106" fill="none"><rect width="160" height="106" rx="4" fill="#f4f4f5"/><rect x="26" y="28" width="108" height="22" rx="4" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/><rect x="26" y="58" width="108" height="22" rx="4" fill="#191919"/><circle cx="40" cy="69" r="4" fill="#1a8917"/></svg>`,
    coverSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 240" width="680" height="240" fill="none"><rect width="680" height="240" rx="6" fill="#f4f4f5"/><rect x="160" y="56" width="360" height="52" rx="6" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/><rect x="160" y="128" width="360" height="52" rx="6" fill="#191919"/><circle cx="192" cy="154" r="8" fill="#1a8917"/><rect x="216" y="148" width="180" height="12" rx="3" fill="#e4e4e7"/></svg>`,
    headings: ['Signal Decay in Busy Software', 'Inline Feedback Wins'],
    blockquote:
      'When every saved setting fires a popup banner, users learn to dismiss warnings without reading them.',
    paragraphs: [
      'Routine confirmations should sit cleanly in context where the action happened. A button shifting from Save to Saved for one second communicates certainty without blocking the screen.',
      'Reserve modal dialogs and persistent alerts for irreversible deletions, failed payments, or broken states that need recovery.',
    ],
  },
  {
    slug: 'deleting-unused-code',
    title: 'Why Deleting Unused Code Is an Underrated Engineering Skill',
    subtitle: 'Smaller repositories compile faster, carry fewer hidden assumptions, and welcome new contributors.',
    author: 'Kenji Takahashi',
    authorInitials: 'KT',
    authorColor: '#b45309',
    publication: 'Architecture Weekly',
    topic: 'Systems',
    date: 'Nov 3',
    readTime: '6 min read',
    claps: 447,
    responses: [],
    thumbSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 106" width="160" height="106" fill="none"><rect width="160" height="106" rx="4" fill="#191919"/><line x1="28" y1="34" x2="112" y2="34" stroke="#52525b" stroke-width="3"/><line x1="28" y1="53" x2="132" y2="53" stroke="#1a8917" stroke-width="3"/><line x1="28" y1="72" x2="90" y2="72" stroke="#e4e4e7" stroke-width="3"/></svg>`,
    coverSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 240" width="680" height="240" fill="none"><rect width="680" height="240" rx="6" fill="#18181b"/><line x1="90" y1="74" x2="480" y2="74" stroke="#52525b" stroke-width="6"/><line x1="90" y1="120" x2="570" y2="120" stroke="#1a8917" stroke-width="6"/><line x1="90" y1="166" x2="390" y2="166" stroke="#e4e4e7" stroke-width="6"/></svg>`,
    headings: ['Dead Branches Carry Hidden Costs', 'Schedule Pruning Like Dependencies'],
    blockquote:
      'Code is not an asset sitting in a vault; every line retained has to be read, tested, and understood when things break.',
    paragraphs: [
      'Feature flags that shipped twelve months ago and fallback adapters for retired APIs linger in production codebases because removing them feels risky without full context.',
      'Make cleanup part of normal delivery: once a rollout reaches 100 percent for two weeks, open a dedicated cleanup pull request removing old code paths and updating documentation.',
    ],
  },
];

const UPVOTE_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18" width="15" height="15" fill="none" aria-hidden="true"><path d="M9 3.5L14.5 10H11V14.5H7V10H3.5L9 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

const STAR_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true"><path d="M10 2.5L12.35 7.25L17.6 8.01L13.8 11.7L14.7 16.9L10 14.43L5.3 16.9L6.2 11.7L2.4 8.01L7.65 7.25L10 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

interface ForumThreadSeed {
  id: string;
  title: string;
  category: 'Engineering' | 'Design' | 'Fiction Craft' | 'Systems';
  author: string;
  authorInitials: string;
  authorColor: string;
  timeAgo: string;
  votes: number;
  summary: string;
  body: string;
  replies: { author: string; timeAgo: string; text: string }[];
}

const FORUM_THREADS: ForumThreadSeed[] = [
  {
    id: 'thr-sqlite-sync',
    title: 'How are teams syncing local SQLite writes back to PostgreSQL without heavy ORMs?',
    category: 'Systems',
    author: 'Kenji Takahashi',
    authorInitials: 'KT',
    authorColor: '#b45309',
    timeAgo: '2h ago',
    votes: 64,
    summary: 'Comparing append-only change logs against row-level HLC timestamps for desktop + web workspaces.',
    body: 'We moved primary reads onto local IndexedDB/SQLite snapshots and pushed mutations via a small outbox queue. Has anyone hit tricky edge cases when two offline devices modify nested lists concurrently?',
    replies: [
      {
        author: 'Maya Lin',
        timeAgo: '1h ago',
        text: 'Keyed item maps instead of numeric arrays remove 90% of reorder collisions when two tabs reconnect.',
      },
      {
        author: 'David Park',
        timeAgo: '38m ago',
        text: 'Keep the server endpoint idempotent on mutation UUID so retries never duplicate rows.',
      },
    ],
  },
  {
    id: 'thr-editorial-line-length',
    title: 'Preferred line width and font pairing for mixed prose + code tutorials?',
    category: 'Design',
    author: 'Daniel Okafor',
    authorInitials: 'DO',
    authorColor: '#0369a1',
    timeAgo: '5h ago',
    votes: 48,
    summary: 'Balancing a 680px serif body measure with 760px code fences so snippets avoid horizontal wrap.',
    body: 'Long-form essays read best near 64–70 characters per line in Georgia or Charter, while fenced code needs slightly wider bounds. Have you used negative horizontal gutters on desktop for <pre> blocks?',
    replies: [
      {
        author: 'Rachel Kim',
        timeAgo: '4h ago',
        text: 'Keeping prose at 680px and allowing code blocks to bleed out to 760px inside a CSS grid works cleanly.',
      },
    ],
  },
  {
    id: 'thr-serial-pacing',
    title: 'Structuring weekly chapter cliffs for 2,000-word serialized sci-fi installments',
    category: 'Fiction Craft',
    author: 'Sora Takahashi',
    authorInitials: 'ST',
    authorColor: '#4338ca',
    timeAgo: '9h ago',
    votes: 73,
    summary: 'Notes from finishing an 18-chapter serial without letting mid-book episodes stall.',
    body: 'Readers dropping in each week expect every chapter to settle one question while opening a concrete next complication. I outline each chapter with one scene turn and one location shift.',
    replies: [
      {
        author: 'Ren Sato',
        timeAgo: '6h ago',
        text: 'Ending chapters two beats earlier than first intuition almost always sharpens reader momentum.',
      },
    ],
  },
  {
    id: 'thr-edge-rate-limits',
    title: 'Sliding window rate limiters in Workers without external Redis hops',
    category: 'Engineering',
    author: 'Hannah Cho',
    authorInitials: 'HC',
    authorColor: '#7c2d12',
    timeAgo: '1d ago',
    votes: 39,
    summary: 'Using Durable Object alarms vs lightweight in-memory token buckets per POP.',
    body: 'For write endpoints and newsletter signups, per-POP token buckets block accidental bursts cleanly while a central Durable Object tracks strict IP quotas.',
    replies: [
      {
        author: 'Tomas Vega',
        timeAgo: '19h ago',
        text: 'Combining Turnstile verification on anonymous POSTs cuts retry storms before the limiter even fires.',
      },
    ],
  },
];

interface WattpadChapterSeed {
  title: string;
  paragraphs: string[];
}

interface WattpadBookSeed {
  slug: string;
  title: string;
  author: string;
  genre: 'Sci-Fi' | 'Mystery' | 'Literary' | 'Fantasy';
  status: 'Ongoing' | 'Completed';
  reads: string;
  votes: number;
  blurb: string;
  coverBg: string;
  coverAccent: string;
  coverSvg: string;
  chapters: WattpadChapterSeed[];
}

function makeBookCoverSvg(bg: string, accent: string, shape: 'orbit' | 'arch' | 'botanist' | 'lantern' | 'compass'): string {
  const artwork: Record<string, string> = {
    orbit: `<circle cx="90" cy="112" r="46" stroke="${accent}" stroke-width="2" stroke-opacity="0.8"/><circle cx="90" cy="112" r="18" fill="${accent}"/><ellipse cx="90" cy="112" rx="64" ry="22" transform="rotate(-22 90 112)" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.5"/>`,
    arch: `<path d="M52 178V104C52 83 69 66 90 66C111 66 128 83 128 104V178" stroke="#ffffff" stroke-width="2" stroke-opacity="0.75"/><circle cx="90" cy="108" r="16" fill="${accent}"/><line x1="36" y1="178" x2="144" y2="178" stroke="${accent}" stroke-width="2.5"/>`,
    botanist: `<rect x="52" y="64" width="76" height="114" rx="38" stroke="#ffffff" stroke-opacity="0.75" stroke-width="1.8"/><circle cx="90" cy="110" r="22" fill="${accent}" fill-opacity="0.85"/><path d="M90 156V96M90 128L108 112M90 140L72 124" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`,
    lantern: `<rect x="64" y="84" width="52" height="72" rx="10" stroke="#ffffff" stroke-width="2" stroke-opacity="0.8"/><circle cx="90" cy="120" r="16" fill="${accent}"/><line x1="90" y1="54" x2="90" y2="84" stroke="${accent}" stroke-width="2.5"/><line x1="56" y1="172" x2="124" y2="172" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.5"/>`,
    compass: `<circle cx="90" cy="116" r="48" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.5"/><polygon points="90,74 102,116 90,158 78,116" fill="${accent}"/><circle cx="90" cy="116" r="6" fill="#ffffff"/>`,
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 240" width="180" height="240" fill="none" aria-hidden="true"><rect width="180" height="240" rx="6" fill="${bg}"/><rect x="12" y="12" width="156" height="216" rx="4" stroke="#ffffff" stroke-opacity="0.16"/>${artwork[shape] ?? artwork.orbit}</svg>`;
}

const WATTPAD_BOOKS: WattpadBookSeed[] = [
  {
    slug: 'station-eleven-harbor',
    title: 'Signals Over Station Nine',
    author: 'Sora Takahashi',
    genre: 'Sci-Fi',
    status: 'Ongoing',
    reads: '48.2K',
    votes: 1840,
    blurb: 'An acoustic cartographer stationed aboard an orbital relay catches forty-year-old distress telemetry echoing from below the clouds.',
    coverBg: '#132238',
    coverAccent: '#38bdf8',
    coverSvg: makeBookCoverSvg('#132238', '#38bdf8', 'orbit'),
    chapters: [
      {
        title: 'Chapter 1: Dry Telemetry',
        paragraphs: [
          'The relay receiver clicked twice at 03:14 ship time, soft enough that Mina almost dismissed it as ice shifting along the outer dish struts. Station Nine circled a silent crescent of cloud twenty thousand kilometers above the shelf, and nothing on its assigned band had spoken since the winter shutdown.',
          'She leaned over the waterfall display. Three green spikes pulsed at exact seven-second intervals—not cosmic hiss, not buoy noise, and too crisp for reflected surface radar. Someone down in the coastal trench had powered up a mechanical key transmitter.',
          'Mina logged the bearing against Sector Four, slid her wool mug closer, and keyed the archival deck to verify whether any human crew remained listed within ninety leagues of the signal origin.',
        ],
      },
      {
        title: 'Chapter 2: Salt on the Hydrophone',
        paragraphs: [
          'By morning rotation, Station Master Ivar had pulled the station manifesto from cold tape. Two thermal listening outposts had been decommissioned on paper forty years earlier, yet the battery bay draw matched a live deep-trench rig.',
          'When Mina tuned the narrowband filter down another kilohertz, a voice spoke three station call signs slowly enough to bridge the static gap. She pressed Record before calling Deck Three.',
        ],
      },
      {
        title: 'Chapter 3: Descent Window',
        paragraphs: [
          'Shuttle clearance opened for twenty-two minutes every third orbit while atmospheric shear dipped below redline. Ivar stamped her boarding slip without lecturing her about budget telemetry.',
          'Looking down through the frosted viewport as thrusters lit orange against black harbor water, Mina realized every light along the southern breakwater was burning steady green.',
        ],
      },
    ],
  },
  {
    slug: 'glass-botanist-kyoto',
    title: 'The Glass Botanist of Kyoto',
    author: 'Ren Sato',
    genre: 'Literary',
    status: 'Completed',
    reads: '62.5K',
    votes: 2410,
    blurb: 'An apprentice conservatory glazier restores a ruined winter palm house and uncovers coded ledger letters tucked behind the iron sashes.',
    coverBg: '#172b24',
    coverAccent: '#22c55e',
    coverSvg: makeBookCoverSvg('#172b24', '#22c55e', 'botanist'),
    chapters: [
      {
        title: 'Chapter 1: Rain Against Crown Glass',
        paragraphs: [
          'Old glass remembers heat unevenly. Hold a pane salvaged from 1924 up to the north courtyard rain, and every ripple bends the bamboo shadows into ink brush strokes.',
          'Haru balanced the copper glazing knife on his bench while Mr. Morita measured the rusted cast-iron mullion above the camellia bed. Two hundred panes remained cracked from last autumn’s gale, and winter frost sat six days away.',
        ],
      },
      {
        title: 'Chapter 2: Brass Screw Three',
        paragraphs: [
          'Behind the third finial beside the east stove flue, the putty crumbled dry as chalk. Out dropped a folded strip of cedar paper inked in precise botanical Latin alongside delivery dates from 1941.',
          'Haru brushed moss from the margins. Each plant specimen listed a street number rather than a conservatory bed.',
        ],
      },
      {
        title: 'Chapter 3: The Warm Conservatory',
        paragraphs: [
          'On the last evening of November, steam hissed cleanly through the restored iron pipes. Warm condensation beaded down every fresh pane while Haru locked the glass ledger inside the curator’s cedar chest.',
        ],
      },
    ],
  },
  {
    slug: 'lanterns-of-alder-bay',
    title: 'Lanterns of Alder Bay',
    author: 'Clara Whitfield',
    genre: 'Mystery',
    status: 'Ongoing',
    reads: '31.9K',
    votes: 1290,
    blurb: 'A coastal archivist auditing lighthouse logs discovers two keepers recorded conflicting dates for the same winter wreck.',
    coverBg: '#1f1d2b',
    coverAccent: '#f59e0b',
    coverSvg: makeBookCoverSvg('#1f1d2b', '#f59e0b', 'lantern'),
    chapters: [
      {
        title: 'Chapter 1: Tide Table Ledger',
        paragraphs: [
          'November fog sat heavy on the jetty stones when Elena unlatched the harbor annex door. Inside, forty years of oil-stained lighthouse journals smelled faintly of kerosene and pine resin.',
          'Two volumes sat side by side on shelf four—both stamped 1978, yet one hand had scratched out the December sixth storm entry entirely.',
        ],
      },
      {
        title: 'Chapter 2: Brass Reflector Marks',
        paragraphs: [
          'Up the spiral cast-iron stair of Alder Point, salt crusted the copper vents. Comparing the torn margin against the lamp room inventory showed a fourth lens crate unloaded in calm water days before the storm.',
        ],
      },
      {
        title: 'Chapter 3: Harbor Bell',
        paragraphs: [
          'Before sunset, Elena walked out to the old boathouse slip with the spare key from the museum drawer. Painted faintly beneath blistered whitewash was the trawler name missing from both official logs.',
        ],
      },
    ],
  },
  {
    slug: 'cartographers-last-train',
    title: 'The Cartographer’s Winter Train',
    author: 'Nadia Benali',
    genre: 'Fantasy',
    status: 'Completed',
    reads: '39.4K',
    votes: 1580,
    blurb: 'A railway surveyor redraws a border pass whose valleys appear only between first snowfall and spring thaw.',
    coverBg: '#271e1b',
    coverAccent: '#fb7185',
    coverSvg: makeBookCoverSvg('#271e1b', '#fb7185', 'compass'),
    chapters: [
      {
        title: 'Chapter 1: Switchyard Seven',
        paragraphs: [
          'No printed timetable showed the midnight siding behind St. Bernard Yard, yet every November the brass switch lantern burned steady amber until a single coal coach backed onto the frosted rails.',
          'Tariq buckled his steel surveyor satchel and climbed the narrow step before the whistle sounded once into the canyon.',
        ],
      },
      {
        title: 'Chapter 2: The Ridge Milepost',
        paragraphs: [
          'By dawn the valley opened onto terraced stone aqueducts unrecorded on any regional ordinance sheet. His pocket compass held steadily north even while distant pine ridges shifted half a league east with the wind.',
        ],
      },
      {
        title: 'Chapter 3: Ink on Linen Vellum',
        paragraphs: [
          'Drawing a place that refused permanence meant measuring shadows rather than stone. When the return locomotive coupled at dusk, Tariq carried three finished survey plates warm from the carriage stove.',
        ],
      },
    ],
  },
];

function stripDarkInlineStyles(node: CanvasNode, extraClass?: string): CanvasNode {
  const cleanStyles: Record<string, string> = {};
  for (const [k, v] of Object.entries(node.styles.desktop ?? {})) {
    if (k === 'background' || k === 'color' || k === 'border') continue;
    cleanStyles[k] = v;
  }
  const cloned: CanvasNode = {
    ...node,
    attrs: extraClass
      ? { ...node.attrs, class: [node.attrs.class, extraClass].filter(Boolean).join(' ') }
      : { ...node.attrs },
    styles: { desktop: cleanStyles },
    children: node.children.map((ch) => stripDarkInlineStyles(ch)),
  };
  return cloned;
}

function fromCatalogBlock(blockId: string, customize?: (node: CanvasNode) => CanvasNode): CanvasNode {
  const created = createBlockNode(blockId);
  if (!created) {
    throw new Error(`Missing catalog block: ${blockId}`);
  }
  const normalized = stripDarkInlineStyles(created);
  return customize ? customize(normalized) : normalized;
}

function fromCatalogSection(sectionId: string, customize?: (node: CanvasNode) => CanvasNode): CanvasNode {
  const created = createSectionNode(sectionId);
  if (!created) {
    throw new Error(`Missing catalog section: ${sectionId}`);
  }
  const normalized = stripDarkInlineStyles(created, 'folio-catalog-section');
  return customize ? customize(normalized) : normalized;
}

let uid = 0;
function nid(prefix: string): string {
  uid += 1;
  return `${prefix}-${uid}`;
}

function el(
  tag: string,
  label: string,
  opts: {
    text?: string;
    attrs?: Record<string, string>;
    styles?: Record<string, string>;
    children?: CanvasNode[];
    customHtml?: string;
    id?: string;
  } = {}
): CanvasNode {
  return {
    id: opts.id ?? nid(tag),
    tag,
    label,
    text: opts.text,
    attrs: opts.attrs ?? {},
    styles: { desktop: opts.styles ?? {} },
    ...(opts.customHtml ? { customCode: { html: opts.customHtml, css: '', js: '' } } : {}),
    children: opts.children ?? [],
  };
}

type FolioNavKey = 'home' | 'forum' | 'serials' | 'topics' | 'membership' | 'write';

function makeTopNav(active: FolioNavKey): CanvasNode {
  const navLink = (href: string, text: string, key: FolioNavKey, extraClass = '') =>
    el('a', text, {
      text,
      attrs: {
        href,
        class: `folio-nav-link${active === key ? ' is-active' : ''}${extraClass ? ` ${extraClass}` : ''}`,
      },
    });

  return el('header', 'Folio Top Navigation', {
    attrs: { class: 'folio-header' },
    children: [
      el('div', 'Header Inner', {
        attrs: { class: 'folio-header-inner' },
        children: [
          el('div', 'Header Left', {
            attrs: { class: 'folio-header-left' },
            children: [
              el('a', 'Folio Home', {
                attrs: { href: 'index.html', class: 'folio-brand' },
                children: [
                  el('span', 'Folio Logo Mark', {
                    attrs: { class: 'folio-brand-mark', 'aria-hidden': 'true' },
                    customHtml: FOLIO_LOGO_SVG,
                  }),
                  el('span', 'Folio Wordmark', {
                    text: 'Folio',
                    attrs: { class: 'folio-brand-text' },
                  }),
                ],
              }),
              el('div', 'Search Box', {
                attrs: { class: 'folio-search-box' },
                children: [
                  el('span', 'Search Icon', {
                    attrs: { class: 'folio-search-icon', 'aria-hidden': 'true' },
                    customHtml: SEARCH_ICON_SVG,
                  }),
                  el('input', 'Search Stories', {
                    attrs: {
                      type: 'search',
                      name: 'q',
                      class: 'folio-search-input',
                      placeholder: 'Search essays, forum, serials',
                      'aria-label': 'Search essays, forum threads, or serialized books',
                      'data-folio-search': 'true',
                    },
                  }),
                ],
              }),
            ],
          }),
          el('nav', 'Primary Navigation', {
            attrs: { class: 'folio-nav', 'aria-label': 'Primary' },
            children: [
              navLink('forum.html', 'Forum', 'forum'),
              navLink('stories.html', 'Serials', 'serials'),
              navLink('topics.html', 'Topics', 'topics'),
              navLink('membership.html', 'Membership', 'membership'),
              navLink('write.html', 'Write', 'write'),
              el('button', 'Toggle Reading Theme', {
                attrs: {
                  type: 'button',
                  class: 'folio-icon-btn',
                  'data-folio-theme-toggle': 'true',
                  'aria-label': 'Toggle dark reading mode',
                  title: 'Toggle dark reading mode',
                },
                customHtml: THEME_ICON_SVG,
              }),
              el('a', 'Start Writing', {
                text: 'Start writing',
                attrs: { href: 'write.html', class: 'folio-btn-primary' },
              }),
            ],
          }),
        ],
      }),
      el('nav', 'Mobile Quick Navigation', {
        attrs: { class: 'folio-mobile-subnav', 'aria-label': 'Mobile sections' },
        children: [
          navLink('index.html', 'Feed', 'home', 'folio-mobile-link'),
          navLink('forum.html', 'Forum', 'forum', 'folio-mobile-link'),
          navLink('stories.html', 'Serials', 'serials', 'folio-mobile-link'),
          navLink('topics.html', 'Topics', 'topics', 'folio-mobile-link'),
          navLink('membership.html', 'Member', 'membership', 'folio-mobile-link'),
          navLink('write.html', 'Write', 'write', 'folio-mobile-link'),
        ],
      }),
    ],
  });
}

function makeFooter(): CanvasNode {
  const link = (href: string, text: string) =>
    el('a', text, { text, attrs: { href, class: 'folio-footer-link' } });

  return el('footer', 'Folio Footer', {
    attrs: { class: 'folio-footer' },
    children: [
      el('div', 'Footer Inner', {
        attrs: { class: 'folio-footer-inner' },
        children: [
          el('span', 'Copyright', {
            text: 'Folio Publishing Network | Essays, Community Forum, Serialized Books',
            attrs: { class: 'folio-footer-copy' },
          }),
          el('div', 'Footer Links', {
            attrs: { class: 'folio-footer-links' },
            children: [
              link('index.html', 'Home'),
              link('forum.html', 'Forum'),
              link('stories.html', 'Serials'),
              link('topics.html', 'Topics'),
              link('write.html', 'Write'),
              link('membership.html', 'Membership'),
            ],
          }),
        ],
      }),
    ],
  });
}

function makeStoryRow(story: EditorialStory): CanvasNode {
  return el('article', story.title, {
    attrs: {
      class: 'folio-story-row',
      'data-topic': story.topic,
      'data-search': `${story.title} ${story.subtitle} ${story.author} ${story.publication} ${story.topic}`.toLowerCase(),
      'data-story-slug': story.slug,
    },
    children: [
      el('div', 'Story Content', {
        attrs: { class: 'folio-story-content' },
        children: [
          el('div', 'Author Line', {
            attrs: { class: 'folio-byline' },
            children: [
              el('span', 'Author Avatar', {
                attrs: { class: 'folio-avatar', 'aria-hidden': 'true' },
                customHtml: makeAvatarSvg(story.authorInitials, story.authorColor),
              }),
              el('span', 'Author Name', { text: story.author, attrs: { class: 'folio-byline-author' } }),
              el('span', 'In', { text: 'in', attrs: { class: 'folio-byline-sep' } }),
              el('span', 'Publication', { text: story.publication, attrs: { class: 'folio-byline-pub' } }),
            ],
          }),
          el('h2', 'Story Title', {
            attrs: { class: 'folio-story-title' },
            children: [
              el('a', story.title, {
                text: story.title,
                attrs: { href: `story.html?slug=${story.slug}`, class: 'folio-story-link' },
              }),
            ],
          }),
          el('p', 'Story Excerpt', {
            text: story.subtitle,
            attrs: { class: 'folio-story-excerpt' },
          }),
          el('div', 'Story Meta Bar', {
            attrs: { class: 'folio-story-meta' },
            children: [
              el('div', 'Meta Info', {
                attrs: { class: 'folio-meta-left' },
                children: [
                  el('span', 'Publish Date', { text: story.date, attrs: { class: 'folio-meta-text' } }),
                  el('span', 'Read Time', { text: story.readTime, attrs: { class: 'folio-meta-text' } }),
                  el('a', story.topic, {
                    text: story.topic,
                    attrs: { href: `index.html?topic=${story.topic}`, class: 'folio-topic-pill' },
                  }),
                ],
              }),
              el('button', `Bookmark ${story.title}`, {
                attrs: {
                  type: 'button',
                  class: 'folio-bookmark-btn',
                  'data-bookmark-slug': story.slug,
                  'aria-label': `Save ${story.title} to reading list`,
                  title: 'Save story',
                },
                customHtml: BOOKMARK_ICON_SVG,
              }),
            ],
          }),
        ],
      }),
      el('a', `Read ${story.title}`, {
        attrs: {
          href: `story.html?slug=${story.slug}`,
          class: 'folio-story-thumb',
          'aria-label': `Open ${story.title}`,
        },
        customHtml: story.thumbSvg,
      }),
    ],
  });
}

function buildHomePage(digestIds: { formId: string; emailId: string; statusId: string }): KaalonPage {
  const topics = ['For You', 'Engineering', 'Design', 'Systems', 'Climate', 'Culture'] as const;

  const staffPicks = STORIES.slice(0, 3).map((s) =>
    el('div', s.title, {
      attrs: { class: 'folio-pick-item' },
      children: [
        el('div', 'Pick Author', {
          attrs: { class: 'folio-pick-meta' },
          children: [
            el('span', 'Avatar', {
              attrs: { class: 'folio-avatar', 'aria-hidden': 'true' },
              customHtml: makeAvatarSvg(s.authorInitials, s.authorColor),
            }),
            el('span', 'Author', { text: `${s.author} in ${s.publication}`, attrs: { class: 'folio-pick-author' } }),
          ],
        }),
        el('a', s.title, {
          text: s.title,
          attrs: { href: `story.html?slug=${s.slug}`, class: 'folio-pick-title' },
        }),
      ],
    })
  );

  return {
    id: 'page-home',
    name: 'Home',
    filename: 'index.html',
    title: 'Folio — Human stories and technical essays',
    seo: {
      description: 'Independent essays, engineering notes, and design writing published on Folio.',
      canonicalPath: '/index.html',
      jsonLdType: 'WebPage',
    },
    root: el('body', 'Body', {
      styles: { margin: '0' },
      children: [
        makeTopNav('home'),
        el('section', 'Editorial Masthead', {
          attrs: { class: 'folio-masthead' },
          children: [
            el('div', 'Masthead Inner', {
              attrs: { class: 'folio-masthead-inner' },
              children: [
                el('div', 'Masthead Copy', {
                  attrs: { class: 'folio-masthead-copy' },
                  children: [
                    el('h1', 'Masthead Headline', {
                      text: 'Human stories and technical essays.',
                      attrs: { class: 'folio-masthead-title' },
                    }),
                    el('p', 'Masthead Subtitle', {
                      text: 'Read thoughtful long-form writing on software systems, design, and climate, or publish your own.',
                      attrs: { class: 'folio-masthead-sub' },
                    }),
                    el('div', 'Masthead Actions', {
                      attrs: { class: 'folio-masthead-actions' },
                      children: [
                        el('a', 'Start reading', {
                          text: 'Start reading',
                          attrs: { href: 'story.html?slug=local-first-software', class: 'folio-btn-dark' },
                        }),
                        el('a', 'Publish a story', {
                          text: 'Write on Folio',
                          attrs: { href: 'write.html', class: 'folio-btn-outline' },
                        }),
                      ],
                    }),
                  ],
                }),
                el('div', 'Editorial Illustration', {
                  attrs: { class: 'folio-masthead-art', 'aria-hidden': 'true' },
                  customHtml: MASTHEAD_ART_SVG,
                }),
              ],
            }),
          ],
        }),
        el('div', 'Editorial Workspace Layout', {
          attrs: { class: 'folio-feed-shell' },
          children: [
            el('main', 'Story Feed Main', {
              attrs: { class: 'folio-feed-main' },
              children: [
                el('div', 'Topic Tabs Bar', {
                  attrs: { class: 'folio-topic-tabs', role: 'tablist', 'aria-label': 'Filter stories by topic' },
                  children: topics.map((t, i) =>
                    el('button', `${t} Filter`, {
                      text: t,
                      attrs: {
                        type: 'button',
                        class: `folio-tab-btn${i === 0 ? ' is-active' : ''}`,
                        'data-filter-topic': t,
                      },
                    })
                  ),
                }),
                el('div', 'Published User Stories Mount', {
                  attrs: { class: 'folio-custom-stories', id: 'folio-user-feed' },
                }),
                el('div', 'Editorial Feed List', {
                  attrs: { class: 'folio-story-list', id: 'folio-story-list' },
                  children: STORIES.map(makeStoryRow),
                }),
                el('div', 'Empty Search State', {
                  attrs: { class: 'folio-empty-feed', id: 'folio-empty-feed', hidden: 'hidden' },
                  children: [
                    el('p', 'No Matches', { text: 'No published stories match the current topic or search filter.' }),
                    el('button', 'Reset Feed Filters', {
                      text: 'Show all stories',
                      attrs: { type: 'button', class: 'folio-btn-outline', id: 'folio-reset-feed' },
                    }),
                  ],
                }),
              ],
            }),
            el('aside', 'Editorial Sidebar', {
              attrs: { class: 'folio-feed-sidebar' },
              children: [
                el('section', 'Staff Picks', {
                  attrs: { class: 'folio-side-section' },
                  children: [
                    el('h3', 'Staff Picks Title', { text: 'Staff Picks', attrs: { class: 'folio-side-heading' } }),
                    ...staffPicks,
                    el('a', 'See full topic archive', {
                      text: 'Browse all topics',
                      attrs: { href: 'topics.html', class: 'folio-side-more' },
                    }),
                  ],
                }),
                el('section', 'Recommended Topics', {
                  attrs: { class: 'folio-side-section' },
                  children: [
                    el('h3', 'Recommended Topics Title', { text: 'Recommended topics', attrs: { class: 'folio-side-heading' } }),
                    el('div', 'Topic Chips', {
                      attrs: { class: 'folio-chip-wrap' },
                      children: ['Engineering', 'Design', 'Systems', 'Climate', 'Culture', 'Programming', 'Architecture'].map((tp) =>
                        el('a', tp, {
                          text: tp,
                          attrs: { href: `topics.html?q=${encodeURIComponent(tp)}`, class: 'folio-topic-pill' },
                        })
                      ),
                    }),
                  ],
                }),
                el('section', 'Across Folio Network', {
                  attrs: { class: 'folio-side-section' },
                  children: [
                    el('h3', 'Community & Serials Title', { text: 'Community & Serials', attrs: { class: 'folio-side-heading' } }),
                    el('div', 'Network Links List', {
                      attrs: { class: 'folio-network-links' },
                      children: [
                        el('a', 'Open Community Forum', {
                          attrs: { href: 'forum.html', class: 'folio-network-card' },
                          children: [
                            el('strong', 'Forum Heading', { text: 'Community Forum' }),
                            el('span', 'Forum Desc', { text: `${FORUM_THREADS.length} active engineering and craft discussions`, attrs: { class: 'folio-meta-text' } }),
                          ],
                        }),
                        el('a', 'Browse Serialized Books', {
                          attrs: { href: 'stories.html', class: 'folio-network-card' },
                          children: [
                            el('strong', 'Serials Heading', { text: 'Serialized Fiction' }),
                            el('span', 'Serials Desc', { text: `${WATTPAD_BOOKS.length} multi-chapter books with live reader`, attrs: { class: 'folio-meta-text' } }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                el('section', 'Reading List', {
                  attrs: { class: 'folio-side-section' },
                  children: [
                    el('h3', 'Reading List Title', { text: 'Reading list', attrs: { class: 'folio-side-heading' } }),
                    el('p', 'Reading List Empty', {
                      text: 'Click the bookmark icon on any story to save it here for later reading.',
                      attrs: { class: 'folio-reading-hint', id: 'folio-reading-list' },
                    }),
                  ],
                }),
                el('section', 'Weekly Digest Signup', {
                  attrs: { class: 'folio-side-section' },
                  children: [
                    el('h3', 'Digest Title', { text: 'Weekly Digest', attrs: { class: 'folio-side-heading' } }),
                    el('p', 'Digest Copy', {
                      text: 'Five notable essays delivered Sunday mornings. No tracking pixels.',
                      attrs: { class: 'folio-side-copy' },
                    }),
                    el('form', 'Digest Subscription Form', {
                      id: digestIds.formId,
                      attrs: { id: digestIds.formId, action: '#digest-subscribed', class: 'folio-digest-form' },
                      children: [
                        el('input', 'Digest Email Input', {
                          id: digestIds.emailId,
                          attrs: {
                            id: digestIds.emailId,
                            type: 'email',
                            name: 'email',
                            autocomplete: 'email',
                            required: 'required',
                            placeholder: 'you@example.com',
                            'aria-label': 'Email address for Weekly Digest',
                            class: 'folio-digest-input',
                          },
                        }),
                        el('button', 'Subscribe Button', {
                          text: 'Subscribe',
                          attrs: { type: 'submit', class: 'folio-btn-dark folio-btn-sm' },
                        }),
                      ],
                    }),
                    el('p', 'Digest Status', {
                      id: digestIds.statusId,
                      text: '',
                      attrs: { id: digestIds.statusId, class: 'folio-digest-status' },
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        makeFooter(),
      ],
    }),
  };
}

function buildStoryPage(): KaalonPage {
  const defaultStory = STORIES[0];
  return {
    id: 'page-story',
    name: 'Story Reader',
    filename: 'story.html',
    title: `${defaultStory.title} — Folio`,
    seo: {
      description: defaultStory.subtitle,
      canonicalPath: '/story.html',
      jsonLdType: 'Article',
    },
    root: el('body', 'Body', {
      styles: { margin: '0' },
      children: [
        el('div', 'Reading Progress Bar', {
          attrs: { class: 'folio-progress-track', 'aria-hidden': 'true' },
          children: [el('div', 'Progress Fill', { attrs: { class: 'folio-progress-bar', id: 'folio-read-progress' } })],
        }),
        makeTopNav('home'),
        el('main', 'Article Reader Container', {
          attrs: { class: 'folio-article-main', 'data-story-reader': 'true' },
          children: [
            el('h1', 'Article Headline', {
              text: defaultStory.title,
              attrs: { class: 'folio-article-title', id: 'folio-article-title' },
            }),
            el('p', 'Article Subtitle', {
              text: defaultStory.subtitle,
              attrs: { class: 'folio-article-subtitle', id: 'folio-article-subtitle' },
            }),
            el('div', 'Article Author Bar', {
              attrs: { class: 'folio-author-card' },
              children: [
                el('div', 'Author Identity', {
                  attrs: { class: 'folio-author-left' },
                  children: [
                    el('span', 'Author Avatar Large', {
                      attrs: { class: 'folio-avatar-lg', id: 'folio-article-avatar', 'aria-hidden': 'true' },
                      customHtml: makeAvatarSvg(defaultStory.authorInitials, defaultStory.authorColor),
                    }),
                    el('div', 'Author Details', {
                      attrs: { class: 'folio-author-details' },
                      children: [
                        el('div', 'Author Top Row', {
                          attrs: { class: 'folio-author-name-row' },
                          children: [
                            el('span', 'Author Name', {
                              text: defaultStory.author,
                              attrs: { class: 'folio-author-name', id: 'folio-article-author' },
                            }),
                            el('button', 'Follow Author', {
                              text: 'Follow',
                              attrs: {
                                type: 'button',
                                class: 'folio-follow-btn',
                                id: 'folio-follow-author',
                                'data-follow-target': defaultStory.author,
                              },
                            }),
                          ],
                        }),
                        el('div', 'Publication & Read Time', {
                          text: `Published in ${defaultStory.publication} | ${defaultStory.readTime} | ${defaultStory.date}`,
                          attrs: { class: 'folio-author-sub', id: 'folio-article-meta' },
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            el('div', 'Reader Action Strip', {
              attrs: { class: 'folio-action-bar' },
              children: [
                el('div', 'Action Left', {
                  attrs: { class: 'folio-action-group' },
                  children: [
                    el('button', 'Clap for story', {
                      attrs: {
                        type: 'button',
                        class: 'folio-action-btn',
                        id: 'folio-clap-btn',
                        'aria-label': 'Clap for this story',
                      },
                      children: [
                        el('span', 'Clap Icon', { customHtml: CLAP_ICON_SVG }),
                        el('span', 'Clap Count', {
                          text: String(defaultStory.claps),
                          attrs: { class: 'folio-tabular', id: 'folio-clap-count' },
                        }),
                      ],
                    }),
                    el('a', 'Jump to Responses', {
                      attrs: { href: '#responses', class: 'folio-action-btn' },
                      children: [
                        el('span', 'Response Icon', { customHtml: COMMENT_ICON_SVG }),
                        el('span', 'Response Count', {
                          text: String(defaultStory.responses.length),
                          attrs: { class: 'folio-tabular', id: 'folio-response-count' },
                        }),
                      ],
                    }),
                  ],
                }),
                el('div', 'Action Right', {
                  attrs: { class: 'folio-action-group' },
                  children: [
                    el('button', 'Bookmark Story', {
                      attrs: {
                        type: 'button',
                        class: 'folio-action-btn',
                        id: 'folio-article-bookmark',
                        'aria-label': 'Save story to reading list',
                      },
                      customHtml: BOOKMARK_ICON_SVG,
                    }),
                    el('button', 'Share Link', {
                      attrs: {
                        type: 'button',
                        class: 'folio-action-btn',
                        id: 'folio-share-btn',
                        'aria-label': 'Copy story link',
                      },
                      customHtml: SHARE_ICON_SVG,
                    }),
                  ],
                }),
              ],
            }),
            el('div', 'Article Cover Illustration', {
              attrs: { class: 'folio-article-cover', id: 'folio-article-cover', 'aria-hidden': 'true' },
              customHtml: defaultStory.coverSvg,
            }),
            el('div', 'Article Prose Body', {
              attrs: { class: 'folio-prose', id: 'folio-article-body' },
              children: [
                el('p', 'Opening Paragraph', { text: defaultStory.paragraphs[0] }),
                el('h2', 'Section 1', { text: defaultStory.headings[0] }),
                el('p', 'Second Paragraph', { text: defaultStory.paragraphs[1] }),
                el('blockquote', 'Pull Quote', { text: defaultStory.blockquote }),
                el('h2', 'Section 2', { text: defaultStory.headings[1] }),
                el('p', 'Third Paragraph', { text: defaultStory.paragraphs[2] }),
                el('pre', 'Code Example', {
                  attrs: { class: 'folio-code-block' },
                  children: [el('code', 'Code', { text: defaultStory.codeSnippet ?? '' })],
                }),
                el('p', 'Closing Paragraph', { text: defaultStory.paragraphs[3] }),
              ],
            }),
            el('section', 'Responses Section', {
              attrs: { class: 'folio-responses-sec', id: 'responses' },
              children: [
                el('h2', 'Responses Heading', { text: 'Responses', attrs: { class: 'folio-sec-heading' } }),
                el('form', 'Response Form', {
                  attrs: { action: '#responses', class: 'folio-response-form', id: 'folio-response-form' },
                  children: [
                    el('input', 'Responder Name', {
                      attrs: {
                        type: 'text',
                        name: 'author',
                        placeholder: 'Your name',
                        'aria-label': 'Your display name',
                        required: 'required',
                        class: 'folio-input',
                      },
                    }),
                    el('textarea', 'Response Text', {
                      attrs: {
                        name: 'comment',
                        rows: '3',
                        placeholder: 'What are your thoughts on this essay?',
                        'aria-label': 'Response comment',
                        required: 'required',
                        class: 'folio-textarea',
                      },
                    }),
                    el('div', 'Response Submit Row', {
                      attrs: { class: 'folio-response-actions' },
                      children: [
                        el('button', 'Publish Response', {
                          text: 'Respond',
                          attrs: { type: 'submit', class: 'folio-btn-primary' },
                        }),
                      ],
                    }),
                  ],
                }),
                el('div', 'Response Thread', {
                  attrs: { class: 'folio-response-list', id: 'folio-response-list' },
                  children: defaultStory.responses.map((r) =>
                    el('div', `Response by ${r.author}`, {
                      attrs: { class: 'folio-response-item' },
                      children: [
                        el('div', 'Response Header', {
                          attrs: { class: 'folio-response-meta' },
                          children: [
                            el('strong', 'Author', { text: r.author }),
                            el('span', 'Date', { text: r.date, attrs: { class: 'folio-meta-text' } }),
                          ],
                        }),
                        el('p', 'Response Body', { text: r.text, attrs: { class: 'folio-response-body' } }),
                      ],
                    })
                  ),
                }),
              ],
            }),
            el('section', 'More From Folio', {
              attrs: { class: 'folio-more-sec' },
              children: [
                el('h2', 'More Heading', { text: 'More from Folio', attrs: { class: 'folio-sec-heading' } }),
                el('div', 'Recommendations Grid', {
                  attrs: { class: 'folio-more-grid' },
                  children: STORIES.slice(1, 3).map((rec) =>
                    el('a', rec.title, {
                      attrs: { href: `story.html?slug=${rec.slug}`, class: 'folio-more-item' },
                      children: [
                        el('span', 'More Thumb', { attrs: { class: 'folio-more-thumb', 'aria-hidden': 'true' }, customHtml: rec.thumbSvg }),
                        el('strong', 'Title', { text: rec.title, attrs: { class: 'folio-more-title' } }),
                        el('span', 'Meta', { text: `${rec.author} | ${rec.readTime}`, attrs: { class: 'folio-meta-text' } }),
                      ],
                    })
                  ),
                }),
              ],
            }),
          ],
        }),
        makeFooter(),
      ],
    }),
  };
}

function buildForumPage(): KaalonPage {
  const categories = ['All', 'Engineering', 'Design', 'Fiction Craft', 'Systems'] as const;
  const firstThread = FORUM_THREADS[0];

  // Built with Kaalon catalog Custom Dialog Shell + Reply Composer
  const newThreadModal = fromCatalogBlock('custom-dialog-shell', (shell) => ({
    ...shell,
    id: 'folio-thread-modal',
    attrs: {
      ...shell.attrs,
      id: 'folio-thread-modal',
      class: 'kaalon-custom-dialog-backdrop folio-modal-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'folio-modal-heading',
      hidden: 'hidden',
    },
    children: [
      el('div', 'New Thread Dialog', {
        attrs: { class: 'kaalon-custom-dialog folio-dialog-card' },
        children: [
          el('div', 'Dialog Header', {
            attrs: { class: 'folio-dialog-head' },
            children: [
              el('h2', 'Dialog Heading', {
                text: 'Start a Forum Discussion',
                attrs: { id: 'folio-modal-heading', class: 'folio-dialog-title' },
              }),
              el('button', 'Close Dialog', {
                text: 'Close',
                attrs: { type: 'button', class: 'folio-tool-btn', 'data-kaalon-close-dialog': 'true' },
              }),
            ],
          }),
          el('form', 'New Thread Form', {
            attrs: { id: 'folio-thread-form', action: 'forum.html', class: 'folio-thread-form' },
            children: [
              el('input', 'Thread Title Input', {
                attrs: {
                  type: 'text',
                  id: 'folio-thread-title-in',
                  name: 'title',
                  required: 'required',
                  placeholder: 'Thread title or specific technical question',
                  'aria-label': 'Thread title',
                  class: 'folio-input',
                },
              }),
              el('div', 'Thread Meta Row', {
                attrs: { class: 'folio-write-meta-row' },
                children: [
                  el('input', 'Thread Author Input', {
                    attrs: {
                      type: 'text',
                      id: 'folio-thread-author-in',
                      name: 'author',
                      value: 'Guest Member',
                      placeholder: 'Your name',
                      'aria-label': 'Author name',
                      required: 'required',
                      class: 'folio-input',
                    },
                  }),
                  el('select', 'Thread Category Select', {
                    attrs: {
                      id: 'folio-thread-cat-in',
                      name: 'category',
                      'aria-label': 'Thread category',
                      class: 'folio-select',
                    },
                    children: ['Engineering', 'Design', 'Fiction Craft', 'Systems'].map((c) =>
                      el('option', c, { text: c, attrs: { value: c } })
                    ),
                  }),
                ],
              }),
              el('textarea', 'Thread Body Input', {
                attrs: {
                  id: 'folio-thread-body-in',
                  name: 'body',
                  rows: '4',
                  required: 'required',
                  placeholder: 'Share context, trade-offs tested, or chapter notes...',
                  'aria-label': 'Thread body',
                  class: 'folio-textarea',
                },
              }),
              el('div', 'Dialog Footer Actions', {
                attrs: { class: 'folio-dialog-actions' },
                children: [
                  el('button', 'Cancel Thread', {
                    text: 'Cancel',
                    attrs: { type: 'button', class: 'folio-btn-outline', 'data-kaalon-close-dialog': 'true' },
                  }),
                  el('button', 'Publish Thread', {
                    text: 'Publish thread',
                    attrs: { type: 'submit', class: 'folio-btn-primary' },
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  }));

  return {
    id: 'page-forum',
    name: 'Forum',
    filename: 'forum.html',
    title: 'Community Forum — Folio',
    seo: {
      description: 'Engineering, editorial design, systems architecture, and serialized fiction craft discussions.',
      canonicalPath: '/forum.html',
      jsonLdType: 'WebPage',
    },
    root: el('body', 'Body', {
      styles: { margin: '0' },
      children: [
        makeTopNav('forum'),
        el('main', 'Forum Main Container', {
          attrs: { class: 'folio-forum-main', 'data-folio-forum': 'true' },
          children: [
            el('div', 'Forum Header Strip', {
              attrs: { class: 'folio-forum-hero' },
              children: [
                el('div', 'Forum Hero Text', {
                  children: [
                    el('h1', 'Forum Headline', { text: 'Community Forum', attrs: { class: 'folio-page-title' } }),
                    el('p', 'Forum Subtitle', {
                      text: 'Discuss local-first architecture, typography systems, and serialized storytelling craft.',
                      attrs: { class: 'folio-side-copy' },
                    }),
                  ],
                }),
                el('button', 'New Thread Button', {
                  text: 'New Thread',
                  id: 'folio-open-thread-dialog',
                  attrs: { type: 'button', id: 'folio-open-thread-dialog', class: 'folio-btn-primary' },
                }),
              ],
            }),
            el('div', 'Forum Controls Bar', {
              attrs: { class: 'folio-forum-controls' },
              children: [
                el('div', 'Category Tabs', {
                  attrs: { class: 'folio-topic-tabs', role: 'tablist', 'aria-label': 'Filter discussions by category' },
                  children: categories.map((c, idx) =>
                    el('button', `${c} Category`, {
                      text: c,
                      attrs: {
                        type: 'button',
                        class: `folio-tab-btn folio-forum-cat-btn${idx === 0 ? ' is-active' : ''}`,
                        'data-forum-cat': c,
                      },
                    })
                  ),
                }),
                el('select', 'Forum Sort Select', {
                  attrs: { id: 'folio-forum-sort', class: 'folio-select folio-sort-select', 'aria-label': 'Sort threads' },
                  children: [
                    el('option', 'Hot', { text: 'Sort: Most voted', attrs: { value: 'top' } }),
                    el('option', 'Newest', { text: 'Sort: Newest', attrs: { value: 'newest' } }),
                  ],
                }),
              ],
            }),
            el('div', 'Forum Workspace Split', {
              attrs: { class: 'folio-forum-grid' },
              children: [
                el('section', 'Thread List Panel', {
                  attrs: { class: 'folio-forum-list', id: 'folio-forum-list', 'aria-label': 'Discussion threads' },
                  children: [
                    el('h2', 'Active Threads Heading', { text: 'Active discussions', attrs: { class: 'folio-sr-only' } }),
                  ],
                }),
                el('aside', 'Selected Thread Drawer', {
                  attrs: { class: 'folio-thread-detail', id: 'folio-thread-detail', 'aria-label': 'Thread reader' },
                  children: [
                    el('div', 'Selected Thread Category', {
                      text: firstThread.category,
                      attrs: { class: 'folio-topic-pill', id: 'folio-detail-cat' },
                    }),
                    el('h2', 'Selected Thread Title', {
                      text: firstThread.title,
                      attrs: { class: 'folio-detail-title', id: 'folio-detail-title' },
                    }),
                    el('div', 'Selected Thread Meta', {
                      text: `${firstThread.author} | ${firstThread.timeAgo}`,
                      attrs: { class: 'folio-meta-text', id: 'folio-detail-meta' },
                    }),
                    el('p', 'Selected Thread Body', {
                      text: firstThread.body,
                      attrs: { class: 'folio-detail-body', id: 'folio-detail-body' },
                    }),
                    el('div', 'Replies Container', {
                      attrs: { class: 'folio-response-list', id: 'folio-detail-replies' },
                    }),
                    fromCatalogBlock('forum-reply-composer', (comp) => ({
                      ...comp,
                      attrs: { ...comp.attrs, id: 'folio-forum-reply-form', class: 'folio-response-form' },
                      children: [
                        el('input', 'Reply Author Input', {
                          attrs: {
                            type: 'text',
                            name: 'author',
                            value: 'Guest Member',
                            placeholder: 'Your name',
                            'aria-label': 'Reply author name',
                            required: 'required',
                            class: 'folio-input',
                          },
                        }),
                        el('textarea', 'Reply Textarea', {
                          attrs: {
                            name: 'reply',
                            rows: '3',
                            placeholder: 'Add your perspective or implementation note...',
                            'aria-label': 'Thread reply text',
                            required: 'required',
                            class: 'folio-textarea',
                          },
                        }),
                        el('button', 'Post Reply', {
                          text: 'Post reply',
                          attrs: { type: 'submit', class: 'folio-btn-primary folio-btn-sm' },
                        }),
                      ],
                    })),
                  ],
                }),
              ],
            }),
          ],
        }),
        newThreadModal,
        makeFooter(),
      ],
    }),
  };
}

function buildSerialsPage(): KaalonPage {
  const genres = ['All', 'Sci-Fi', 'Literary', 'Mystery', 'Fantasy'] as const;
  const firstBook = WATTPAD_BOOKS[0];

  const bookCards: CanvasNode[] = WATTPAD_BOOKS.map((book) =>
    el('article', book.title, {
      attrs: {
        class: 'folio-book-card',
        'data-genre': book.genre,
        'data-book-slug': book.slug,
      },
      children: [
        el('div', 'Book Cover Art', {
          attrs: { class: 'folio-book-cover', 'aria-hidden': 'true' },
          customHtml: book.coverSvg,
        }),
        el('div', 'Book Meta Body', {
          attrs: { class: 'folio-book-body' },
          children: [
            el('div', 'Book Badges', {
              attrs: { class: 'folio-book-badges' },
              children: [
                el('span', book.genre, { text: book.genre, attrs: { class: 'folio-topic-pill' } }),
                el('span', book.status, {
                  text: book.status,
                  attrs: { class: `folio-status-chip${book.status === 'Completed' ? ' is-done' : ''}` },
                }),
              ],
            }),
            el('h2', 'Book Title', { text: book.title, attrs: { class: 'folio-book-title' } }),
            el('p', 'Book Author', { text: `by ${book.author}`, attrs: { class: 'folio-meta-text' } }),
            el('p', 'Book Blurb', { text: book.blurb, attrs: { class: 'folio-book-blurb' } }),
            el('div', 'Book Stats', {
              attrs: { class: 'folio-book-stats folio-tabular' },
              children: [
                el('span', 'Reads', { text: `${book.reads} reads`, attrs: { class: 'folio-meta-text' } }),
                el('span', 'Chapters', { text: `${book.chapters.length} chapters`, attrs: { class: 'folio-meta-text' } }),
              ],
            }),
            el('div', 'Book Actions', {
              attrs: { class: 'folio-book-actions' },
              children: [
                el('button', `Read ${book.title}`, {
                  text: 'Read Chapter 1',
                  attrs: { type: 'button', class: 'folio-btn-dark folio-btn-sm', 'data-open-book': book.slug },
                }),
                el('button', `Save ${book.title}`, {
                  text: 'Save to shelf',
                  attrs: { type: 'button', class: 'folio-btn-outline folio-btn-sm', 'data-shelf-book': book.slug },
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  // Use catalog wattpad-chapter-nav block adapted cleanly to light/dark Folio classes
  const chapterNavBar = fromCatalogBlock('wattpad-chapter-nav', () =>
    el('div', 'Chapter Navigation Bar', {
      attrs: { class: 'folio-chapter-nav' },
      children: [
        el('button', 'Previous Chapter', {
          text: 'Previous chapter',
          id: 'folio-prev-chapter',
          attrs: { type: 'button', id: 'folio-prev-chapter', class: 'folio-btn-outline folio-btn-sm' },
        }),
        el('select', 'Chapter Selector', {
          attrs: { id: 'folio-chapter-select', class: 'folio-select folio-chapter-select', 'aria-label': 'Select chapter' },
          children: firstBook.chapters.map((ch, idx) =>
            el('option', ch.title, { text: ch.title, attrs: { value: String(idx) } })
          ),
        }),
        el('button', 'Next Chapter', {
          text: 'Next chapter',
          id: 'folio-next-chapter',
          attrs: { type: 'button', id: 'folio-next-chapter', class: 'folio-btn-dark folio-btn-sm' },
        }),
      ],
    })
  );

  return {
    id: 'page-serials',
    name: 'Serialized Fiction',
    filename: 'stories.html',
    title: 'Serialized Fiction & Books — Folio',
    seo: {
      description: 'Read multi-chapter serialized fiction across sci-fi, mystery, literary prose, and fantasy on Folio.',
      canonicalPath: '/stories.html',
      jsonLdType: 'WebPage',
    },
    root: el('body', 'Body', {
      styles: { margin: '0' },
      children: [
        makeTopNav('serials'),
        el('main', 'Serials Shelf Main', {
          attrs: { class: 'folio-serials-main', 'data-folio-serials': 'true' },
          children: [
            el('div', 'Serials Header Strip', {
              attrs: { class: 'folio-forum-hero' },
              children: [
                el('div', 'Serials Intro', {
                  children: [
                    el('h1', 'Serials Headline', { text: 'Serialized Books & Fiction', attrs: { class: 'folio-page-title' } }),
                    el('p', 'Serials Subtitle', {
                      text: 'Follow ongoing chapter releases, customize reading size, vote stars per chapter, and keep a personal shelf.',
                      attrs: { class: 'folio-side-copy' },
                    }),
                  ],
                }),
                el('a', 'Publish Chapter CTA', {
                  text: 'Write a chapter',
                  attrs: { href: 'write.html?mode=chapter', class: 'folio-btn-primary' },
                }),
              ],
            }),
            el('div', 'Genre Filter Tabs', {
              attrs: { class: 'folio-topic-tabs', role: 'tablist', 'aria-label': 'Filter books by genre' },
              children: genres.map((g, idx) =>
                el('button', `${g} Genre`, {
                  text: g,
                  attrs: {
                    type: 'button',
                    class: `folio-tab-btn folio-genre-btn${idx === 0 ? ' is-active' : ''}`,
                    'data-book-genre': g,
                  },
                })
              ),
            }),
            el('div', 'Serials Two-Column Layout', {
              attrs: { class: 'folio-serials-shell' },
              children: [
                el('section', 'Books Catalog Grid', {
                  attrs: { class: 'folio-books-grid', id: 'folio-books-grid', 'aria-label': 'Serialized books' },
                  children: bookCards,
                }),
                el('aside', 'Reading Shelf Sidebar', {
                  attrs: { class: 'folio-feed-sidebar' },
                  children: [
                    el('section', 'Saved Shelf Section', {
                      attrs: { class: 'folio-side-section' },
                      children: [
                        el('h3', 'Shelf Heading', { text: 'Your Reading Shelf', attrs: { class: 'folio-side-heading' } }),
                        el('div', 'Shelf Mount', {
                          text: 'Save any book to track new chapters here.',
                          attrs: { class: 'folio-reading-hint', id: 'folio-book-shelf' },
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            el('section', 'Interactive Chapter Reader', {
              attrs: { class: 'folio-reader-panel', id: 'folio-chapter-reader', 'aria-label': 'Chapter reader' },
              children: [
                el('div', 'Reader Top Strip', {
                  attrs: { class: 'folio-reader-head' },
                  children: [
                    el('div', 'Book Title & Author', {
                      children: [
                        el('span', 'Current Genre', { text: firstBook.genre, attrs: { class: 'folio-topic-pill', id: 'folio-reader-genre' } }),
                        el('h2', 'Reader Book Title', { text: firstBook.title, attrs: { class: 'folio-reader-book', id: 'folio-reader-book' } }),
                        el('div', 'Reader Chapter Heading', { text: firstBook.chapters[0].title, attrs: { class: 'folio-meta-text', id: 'folio-reader-chapter-name' } }),
                      ],
                    }),
                    el('div', 'Reader Controls Group', {
                      attrs: { class: 'folio-reader-controls' },
                      children: [
                        el('button', 'Decrease Text Size', { text: 'A-', attrs: { type: 'button', class: 'folio-tool-btn', id: 'folio-font-down', 'aria-label': 'Decrease chapter text size' } }),
                        el('button', 'Increase Text Size', { text: 'A+', attrs: { type: 'button', class: 'folio-tool-btn', id: 'folio-font-up', 'aria-label': 'Increase chapter text size' } }),
                        el('button', 'Vote Star for Chapter', {
                          attrs: { type: 'button', class: 'folio-action-btn', id: 'folio-chapter-star-btn' },
                          children: [
                            el('span', 'Star Icon', { customHtml: STAR_ICON_SVG }),
                            el('span', 'Vote Count', { text: String(firstBook.votes), attrs: { class: 'folio-tabular', id: 'folio-chapter-stars' } }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                chapterNavBar,
                el('div', 'Chapter Prose Body', {
                  attrs: { class: 'folio-prose folio-chapter-prose', id: 'folio-chapter-body' },
                  children: firstBook.chapters[0].paragraphs.map((pText, idx) =>
                    el('p', `Chapter Paragraph ${idx + 1}`, { text: pText })
                  ),
                }),
                el('form', 'Chapter Comment Form', {
                  attrs: { class: 'folio-response-form', id: 'folio-chapter-comment-form', action: 'stories.html' },
                  children: [
                    el('h3', 'Chapter Notes Heading', { text: 'Reader thoughts on this chapter', attrs: { class: 'folio-side-heading' } }),
                    el('div', 'Comment Form Grid', {
                      attrs: { class: 'folio-write-meta-row' },
                      children: [
                        el('input', 'Reader Name', {
                          attrs: { type: 'text', name: 'author', placeholder: 'Your name', 'aria-label': 'Reader name', required: 'required', class: 'folio-input' },
                        }),
                        el('input', 'Chapter Note', {
                          attrs: { type: 'text', name: 'note', placeholder: 'Leave a note for the author...', 'aria-label': 'Chapter comment', required: 'required', class: 'folio-input' },
                        }),
                      ],
                    }),
                    el('button', 'Submit Chapter Comment', {
                      text: 'Post note',
                      attrs: { type: 'submit', class: 'folio-btn-primary folio-btn-sm' },
                    }),
                  ],
                }),
                el('div', 'Chapter Comments List', {
                  attrs: { class: 'folio-response-list', id: 'folio-chapter-comments' },
                }),
              ],
            }),
          ],
        }),
        makeFooter(),
      ],
    }),
  };
}

function buildWritePage(): KaalonPage {
  return {
    id: 'page-write',
    name: 'Write Story',
    filename: 'write.html',
    title: 'New Story — Folio',
    seo: {
      description: 'Write and publish a clean editorial story on Folio.',
      canonicalPath: '/write.html',
      jsonLdType: 'WebPage',
    },
    root: el('body', 'Body', {
      styles: { margin: '0' },
      children: [
        el('header', 'Writer Header', {
          attrs: { class: 'folio-header' },
          children: [
            el('div', 'Writer Header Inner', {
              attrs: { class: 'folio-header-inner' },
              children: [
                el('div', 'Header Left', {
                  attrs: { class: 'folio-header-left' },
                  children: [
                    el('a', 'Folio Home', {
                      attrs: { href: 'index.html', class: 'folio-brand' },
                      children: [
                        el('span', 'Folio Mark', { attrs: { class: 'folio-brand-mark', 'aria-hidden': 'true' }, customHtml: FOLIO_LOGO_SVG }),
                        el('span', 'Wordmark', { text: 'Folio', attrs: { class: 'folio-brand-text' } }),
                      ],
                    }),
                    el('span', 'Draft Status', {
                      text: 'Draft ready',
                      attrs: { class: 'folio-draft-status', id: 'folio-draft-status' },
                    }),
                  ],
                }),
                el('div', 'Writer Header Right', {
                  attrs: { class: 'folio-nav' },
                  children: [
                    el('span', 'Word Counter', {
                      text: '0 words',
                      attrs: { class: 'folio-word-count folio-tabular', id: 'folio-word-count' },
                    }),
                    el('button', 'Toggle Theme', {
                      attrs: {
                        type: 'button',
                        class: 'folio-icon-btn',
                        'data-folio-theme-toggle': 'true',
                        'aria-label': 'Toggle dark reading mode',
                      },
                      customHtml: THEME_ICON_SVG,
                    }),
                    el('button', 'Publish Story', {
                      text: 'Publish',
                      attrs: { type: 'submit', form: 'folio-editor-form', class: 'folio-btn-primary', id: 'folio-publish-btn' },
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        el('main', 'Story Editor Canvas', {
          attrs: { class: 'folio-editor-main', 'data-story-editor': 'true' },
          children: [
            el('form', 'Story Editor Form', {
              id: 'folio-editor-form',
              attrs: { id: 'folio-editor-form', action: 'index.html', class: 'folio-editor-form' },
              children: [
                el('div', 'Writer Destination Selector', {
                  attrs: { class: 'folio-writer-mode-bar', role: 'tablist', 'aria-label': 'Choose publishing format' },
                  children: [
                    el('button', 'Editorial Essay Mode', {
                      text: 'Editorial Essay',
                      attrs: { type: 'button', class: 'folio-tab-btn is-active', 'data-write-mode': 'essay' },
                    }),
                    el('button', 'Forum Thread Mode', {
                      text: 'Forum Discussion',
                      attrs: { type: 'button', class: 'folio-tab-btn', 'data-write-mode': 'forum' },
                    }),
                    el('button', 'Serialized Chapter Mode', {
                      text: 'Serialized Chapter',
                      attrs: { type: 'button', class: 'folio-tab-btn', 'data-write-mode': 'chapter' },
                    }),
                  ],
                }),
                el('div', 'Editor Formatting Bar', {
                  attrs: { class: 'folio-editor-toolbar' },
                  children: [
                    el('button', 'Insert Subheading', { text: '+ Heading', attrs: { type: 'button', class: 'folio-tool-btn', 'data-insert-md': '\n\n## Section Heading\n' } }),
                    el('button', 'Insert Pull Quote', { text: '+ Quote', attrs: { type: 'button', class: 'folio-tool-btn', 'data-insert-md': '\n\n> Pull quote text here.\n' } }),
                    el('button', 'Insert Code Block', { text: '+ Code', attrs: { type: 'button', class: 'folio-tool-btn', 'data-insert-md': '\n\n```\nconst example = true;\n```\n' } }),
                    el('button', 'Clear Draft', { text: 'Reset Draft', attrs: { type: 'button', class: 'folio-tool-btn', id: 'folio-clear-draft' } }),
                  ],
                }),
                el('input', 'Story Title Input', {
                  attrs: {
                    type: 'text',
                    name: 'story_title',
                    id: 'folio-write-title',
                    required: 'required',
                    placeholder: 'Title',
                    'aria-label': 'Story title',
                    class: 'folio-write-title',
                  },
                }),
                el('input', 'Story Subtitle Input', {
                  attrs: {
                    type: 'text',
                    name: 'story_subtitle',
                    id: 'folio-write-subtitle',
                    placeholder: 'Add a short subtitle or opening hook...',
                    'aria-label': 'Story subtitle',
                    class: 'folio-write-subtitle',
                  },
                }),
                el('div', 'Writer Meta Row', {
                  attrs: { class: 'folio-write-meta-row' },
                  children: [
                    el('input', 'Author Name Input', {
                      attrs: {
                        type: 'text',
                        name: 'story_author',
                        id: 'folio-write-author',
                        value: 'Guest Writer',
                        placeholder: 'Author name',
                        'aria-label': 'Author name',
                        class: 'folio-input',
                      },
                    }),
                    el('select', 'Story Topic Select', {
                      attrs: {
                        name: 'story_topic',
                        id: 'folio-write-topic',
                        'aria-label': 'Topic or category',
                        class: 'folio-select',
                      },
                      children: ['Engineering', 'Design', 'Systems', 'Climate', 'Culture', 'Fiction Craft', 'Sci-Fi', 'Mystery', 'Literary', 'Fantasy'].map((t) =>
                        el('option', t, { text: t, attrs: { value: t } })
                      ),
                    }),
                  ],
                }),
                el('div', 'Book Chapter Fields', {
                  attrs: { class: 'folio-write-meta-row', id: 'folio-write-book-row', hidden: 'hidden' },
                  children: [
                    el('input', 'Book Title Input', {
                      attrs: {
                        type: 'text',
                        name: 'book_title',
                        id: 'folio-write-book-title',
                        placeholder: 'Serialized Book Title (new or existing)',
                        'aria-label': 'Serialized book title',
                        class: 'folio-input',
                      },
                    }),
                    el('input', 'Chapter Label Input', {
                      attrs: {
                        type: 'text',
                        name: 'chapter_label',
                        id: 'folio-write-chapter-label',
                        placeholder: 'Chapter 1: Opening Signal',
                        'aria-label': 'Chapter label',
                        class: 'folio-input',
                      },
                    }),
                  ],
                }),
                el('textarea', 'Story Body Textarea', {
                  attrs: {
                    name: 'story_body',
                    id: 'folio-write-body',
                    rows: '14',
                    required: 'required',
                    placeholder: 'Tell your story...',
                    'aria-label': 'Story body content',
                    class: 'folio-write-body',
                  },
                }),
              ],
            }),
          ],
        }),
        makeFooter(),
      ],
    }),
  };
}

function buildTopicsPage(): KaalonPage {
  const columns: { group: string; topics: string[] }[] = [
    {
      group: 'Technology & Engineering',
      topics: ['Engineering', 'Systems', 'Software Architecture', 'Web Standards', 'Distributed Data', 'Open Source'],
    },
    {
      group: 'Design & Craft',
      topics: ['Design', 'Typography', 'Product Strategy', 'Accessibility', 'Visual Systems', 'Interaction'],
    },
    {
      group: 'Society & Science',
      topics: ['Culture', 'Climate', 'Urban Planning', 'Education', 'Writing', 'Economics'],
    },
  ];

  const pubs = [
    { name: 'Systems Dispatch', desc: 'Deep dives on databases, local-first software, and reliability.', author: 'ML', color: '#1a8917' },
    { name: 'Type & Grid', desc: 'Essays on editorial typography, hierarchy, and visual rhythm.', author: 'TG', color: '#0369a1' },
    { name: 'Civic Atlas', desc: 'Data journalism on cities, energy, and public infrastructure.', author: 'CA', color: '#166534' },
    { name: 'Field Notes', desc: 'Practical notes from small software teams building calm tools.', author: 'FN', color: '#7c2d12' },
  ];

  return {
    id: 'page-topics',
    name: 'Topics',
    filename: 'topics.html',
    title: 'Explore Topics — Folio',
    seo: {
      description: 'Browse topics and independent publications on Folio.',
      canonicalPath: '/topics.html',
      jsonLdType: 'WebPage',
    },
    root: el('body', 'Body', {
      styles: { margin: '0' },
      children: [
        makeTopNav('topics'),
        el('main', 'Topics Directory Main', {
          attrs: { class: 'folio-narrow-main' },
          children: [
            el('div', 'Topics Header', {
              attrs: { class: 'folio-page-intro' },
              children: [
                el('h1', 'Explore Topics Heading', { text: 'Explore topics', attrs: { class: 'folio-page-title' } }),
                el('p', 'Topics Subtitle', {
                  text: 'Follow subjects and independent publications across engineering, design, and culture.',
                  attrs: { class: 'folio-page-sub' },
                }),
                el('input', 'Filter Topics Input', {
                  attrs: {
                    type: 'search',
                    name: 'topic_filter',
                    id: 'folio-topic-search',
                    placeholder: 'Filter topics or publications...',
                    'aria-label': 'Filter topics or publications',
                    class: 'folio-input folio-topics-filter',
                  },
                }),
              ],
            }),
            el('div', 'Topic Directory Grid', {
              attrs: { class: 'folio-topics-grid' },
              children: columns.map((col) =>
                el('section', col.group, {
                  attrs: { class: 'folio-topic-col' },
                  children: [
                    el('h2', col.group, { text: col.group, attrs: { class: 'folio-topic-col-title' } }),
                    el('div', `${col.group} List`, {
                      attrs: { class: 'folio-topic-list' },
                      children: col.topics.map((t) =>
                        el('a', t, {
                          text: t,
                          attrs: {
                            href: `index.html?topic=${encodeURIComponent(t)}`,
                            class: 'folio-topic-row',
                            'data-topic-item': t.toLowerCase(),
                          },
                        })
                      ),
                    }),
                  ],
                })
              ),
            }),
            el('section', 'Featured Publications', {
              attrs: { class: 'folio-pubs-sec' },
              children: [
                el('h2', 'Publications Heading', { text: 'Publications', attrs: { class: 'folio-sec-heading' } }),
                el('div', 'Publications List', {
                  attrs: { class: 'folio-pubs-list' },
                  children: pubs.map((pub) =>
                    el('div', pub.name, {
                      attrs: { class: 'folio-pub-row', 'data-topic-item': `${pub.name} ${pub.desc}`.toLowerCase() },
                      children: [
                        el('span', 'Pub Mark', {
                          attrs: { class: 'folio-avatar-lg', 'aria-hidden': 'true' },
                          customHtml: makeAvatarSvg(pub.author, pub.color),
                        }),
                        el('div', 'Pub Info', {
                          attrs: { class: 'folio-pub-info' },
                          children: [
                            el('strong', 'Pub Name', { text: pub.name }),
                            el('span', 'Pub Desc', { text: pub.desc, attrs: { class: 'folio-meta-text' } }),
                          ],
                        }),
                        el('button', `Follow ${pub.name}`, {
                          text: 'Follow',
                          attrs: { type: 'button', class: 'folio-follow-btn', 'data-follow-target': pub.name },
                        }),
                      ],
                    })
                  ),
                }),
              ],
            }),
          ],
        }),
        makeFooter(),
      ],
    }),
  };
}

function buildMembershipPage(billingIds: { toggleBtnId: string; priceId: string; intervalId: string }): KaalonPage {
  return {
    id: 'page-membership',
    name: 'Membership',
    filename: 'membership.html',
    title: 'Membership — Folio',
    seo: {
      description: 'Support independent writers and publications with Folio Membership.',
      canonicalPath: '/membership.html',
      jsonLdType: 'WebPage',
    },
    root: el('body', 'Body', {
      styles: { margin: '0' },
      children: [
        makeTopNav('membership'),
        el('main', 'Membership Main', {
          attrs: { class: 'folio-narrow-main' },
          children: [
            el('section', 'Membership Intro', {
              attrs: { class: 'folio-page-intro' },
              children: [
                el('h1', 'Membership Headline', {
                  text: 'Support independent writing.',
                  attrs: { class: 'folio-page-title' },
                }),
                el('p', 'Membership Sub', {
                  text: 'Every membership funds essays directly based on reader attention, keeping Folio free of banner ads.',
                  attrs: { class: 'folio-page-sub' },
                }),
                el('div', 'Billing Switch', {
                  attrs: { class: 'folio-billing-row' },
                  children: [
                    el('button', 'Switch Billing Interval', {
                      id: billingIds.toggleBtnId,
                      text: 'Switch to Annual Billing (Save 16%)',
                      attrs: { id: billingIds.toggleBtnId, type: 'button', class: 'folio-btn-outline' },
                    }),
                  ],
                }),
              ],
            }),
            el('section', 'Plans Comparison', {
              attrs: { class: 'folio-plans-grid' },
              children: [
                el('div', 'Reader Free Plan', {
                  attrs: { class: 'folio-plan-box' },
                  children: [
                    el('h2', 'Reader Plan Title', { text: 'Reader', attrs: { class: 'folio-plan-name' } }),
                    el('p', 'Reader Price', { text: 'Free', attrs: { class: 'folio-plan-price folio-tabular' } }),
                    el('p', 'Reader Summary', {
                      text: 'Open access to public stories, topic feeds, bookmarks, and the distraction-free editor.',
                      attrs: { class: 'folio-side-copy' },
                    }),
                    el('ul', 'Reader Features', {
                      attrs: { class: 'folio-plan-list' },
                      children: [
                        el('li', 'Feature 1', { text: 'Read weekly featured essays across all topics' }),
                        el('li', 'Feature 2', { text: 'Save stories to your local reading list' }),
                        el('li', 'Feature 3', { text: 'Publish original drafts in the Folio editor' }),
                      ],
                    }),
                    el('a', 'Start Reading Free', {
                      text: 'Browse stories',
                      attrs: { href: 'index.html', class: 'folio-btn-outline' },
                    }),
                  ],
                }),
                el('div', 'Folio Member Plan', {
                  attrs: { class: 'folio-plan-box is-member' },
                  children: [
                    el('h2', 'Member Plan Title', { text: 'Folio Member', attrs: { class: 'folio-plan-name' } }),
                    el('div', 'Member Price Row', {
                      attrs: { class: 'folio-plan-price-row' },
                      children: [
                        el('span', 'Price Amount', {
                          id: billingIds.priceId,
                          text: '$5',
                          attrs: { id: billingIds.priceId, class: 'folio-plan-price folio-tabular' },
                        }),
                        el('span', 'Price Interval', {
                          id: billingIds.intervalId,
                          text: '/ month',
                          attrs: { id: billingIds.intervalId, class: 'folio-meta-text' },
                        }),
                      ],
                    }),
                    el('p', 'Member Summary', {
                      text: 'Full archive access, offline reading exports, and direct reader revenue sharing with authors.',
                      attrs: { class: 'folio-side-copy' },
                    }),
                    el('ul', 'Member Features', {
                      attrs: { class: 'folio-plan-list' },
                      children: [
                        el('li', 'Feature 1', { text: 'Unlimited archive access across all publications' }),
                        el('li', 'Feature 2', { text: 'Revenue shared directly with writers you read' }),
                        el('li', 'Feature 3', { text: 'Audio narration and clean printable layouts' }),
                      ],
                    }),
                    el('a', 'Become a Member', {
                      text: 'Start writing & reading',
                      attrs: { href: 'write.html', class: 'folio-btn-primary' },
                    }),
                  ],
                }),
              ],
            }),
            el('section', 'Membership FAQ', {
              attrs: { class: 'folio-faq-sec' },
              children: [
                el('h2', 'FAQ Title', { text: 'Frequently asked questions', attrs: { class: 'folio-sec-heading' } }),
                ...[
                  {
                    q: 'How are writers paid from membership dues?',
                    a: 'Each month, a share of your subscription goes to the authors whose essays you read and engage with.',
                  },
                  {
                    q: 'Can I publish on Folio without a paid membership?',
                    a: 'Yes. Anyone can write, draft, and publish essays from the Write tab at no cost.',
                  },
                  {
                    q: 'Can I switch between monthly and annual billing?',
                    a: 'Yes, you can change your interval or cancel anytime from your account preferences.',
                  },
                ].map((item) =>
                  el('details', item.q, {
                    attrs: { class: 'folio-faq-item' },
                    children: [
                      el('summary', item.q, { text: item.q, attrs: { class: 'folio-faq-q' } }),
                      el('p', item.a, { text: item.a, attrs: { class: 'folio-faq-a' } }),
                    ],
                  })
                ),
              ],
            }),
          ],
        }),
        makeFooter(),
      ],
    }),
  };
}

const CUSTOM_CSS = `
:root {
  --bg: #ffffff;
  --bg-muted: #f2f2f2;
  --bg-elevated: #fafafa;
  --ink: #242424;
  --ink-muted: #6b6b6b;
  --border: #e6e6e6;
  --border-strong: #242424;
  --accent: #1a8917;
  --accent-hover: #156d12;
  --font-serif: Georgia, Cambria, "Times New Roman", Times, serif;
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

[data-theme="dark"] {
  --bg: #0d0e12;
  --bg-muted: #181b24;
  --bg-elevated: #14161d;
  --ink: #f3f4f6;
  --ink-muted: #9ca3af;
  --border: #232734;
  --border-strong: #3a4052;
  --accent: #22a31e;
  --accent-hover: #1a8917;
}

html, body {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}

[hidden] {
  display: none !important;
}

.folio-tabular {
  font-variant-numeric: tabular-nums;
}

.folio-header {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--bg);
  border-bottom: 1px solid var(--border);
}

.folio-header-inner {
  max-width: 1200px;
  height: 57px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.folio-header-left {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
}

.folio-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: var(--ink);
  flex-shrink: 0;
}

.folio-brand-mark {
  display: inline-flex;
  align-items: center;
}

.folio-brand-text {
  font-family: var(--font-serif);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.folio-search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--bg-muted);
  color: var(--ink-muted);
  width: clamp(160px, 24vw, 250px);
}

.folio-search-icon {
  display: inline-flex;
  flex-shrink: 0;
}

.folio-search-input {
  width: 100%;
  min-width: 0;
  border: none;
  background: transparent;
  color: var(--ink);
  font-size: 13.5px;
  outline: none;
}

.folio-nav {
  display: flex;
  align-items: center;
  gap: 18px;
}

.folio-nav-link {
  color: var(--ink-muted);
  text-decoration: none;
  font-size: 14px;
  transition: color 140ms ease;
}

.folio-nav-link:hover,
.folio-nav-link.is-active {
  color: var(--ink);
  font-weight: 500;
}

.folio-icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--ink-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.folio-icon-btn:hover {
  color: var(--ink);
  border-color: var(--ink-muted);
}

.folio-btn-primary,
.folio-btn-dark,
.folio-btn-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 16px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
}

.folio-btn-primary {
  background: var(--accent);
  color: #ffffff;
  border: none;
}

.folio-btn-primary:hover {
  background: var(--accent-hover);
}

.folio-btn-dark {
  background: var(--ink);
  color: var(--bg);
  border: 1px solid var(--ink);
}

.folio-btn-outline {
  background: transparent;
  color: var(--ink);
  border: 1px solid var(--border-strong);
}

.folio-btn-sm {
  height: 32px;
  padding: 0 14px;
  font-size: 13px;
}

.folio-masthead {
  border-bottom: 1px solid var(--border-strong);
  background: var(--bg);
}

.folio-masthead-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 44px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
}

.folio-masthead-copy {
  max-width: 580px;
}

.folio-masthead-title {
  margin: 0 0 14px;
  font-family: var(--font-serif);
  font-size: clamp(36px, 5vw, 56px);
  font-weight: 400;
  line-height: 1.06;
  letter-spacing: -0.025em;
  text-wrap: balance;
}

.folio-masthead-sub {
  margin: 0 0 24px;
  font-size: 18px;
  line-height: 1.5;
  color: var(--ink-muted);
}

.folio-masthead-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.folio-masthead-art {
  flex-shrink: 0;
  color: var(--ink);
}

.folio-feed-shell {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px 64px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 48px;
  align-items: start;
}

.folio-feed-main {
  min-width: 0;
  padding-top: 24px;
}

.folio-topic-tabs {
  position: sticky;
  top: 57px;
  z-index: 15;
  background: var(--bg);
  display: flex;
  align-items: center;
  gap: 22px;
  overflow-x: auto;
  scrollbar-width: none;
  border-bottom: 1px solid var(--border);
  margin-bottom: 8px;
}

.folio-topic-tabs::-webkit-scrollbar {
  display: none;
}

.folio-tab-btn {
  padding: 12px 2px;
  border: none;
  border-bottom: 1.5px solid transparent;
  background: transparent;
  color: var(--ink-muted);
  font-size: 13.5px;
  cursor: pointer;
  white-space: nowrap;
}

.folio-tab-btn:hover {
  color: var(--ink);
}

.folio-tab-btn.is-active {
  color: var(--ink);
  font-weight: 500;
  border-bottom-color: var(--ink);
}

.folio-story-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 28px;
  padding: 24px 0;
  border-bottom: 1px solid var(--border);
}

.folio-story-content {
  flex: 1 1 auto;
  min-width: 0;
}

.folio-byline {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
  font-size: 13px;
}

.folio-avatar {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.folio-byline-author,
.folio-byline-pub {
  font-weight: 500;
  color: var(--ink);
}

.folio-byline-sep {
  color: var(--ink-muted);
}

.folio-story-title {
  margin: 0 0 6px;
  font-family: var(--font-sans);
  font-size: 20px;
  font-weight: 700;
  line-height: 1.28;
  letter-spacing: -0.015em;
}

.folio-story-link {
  color: var(--ink);
  text-decoration: none;
}

.folio-story-link:hover {
  text-decoration: underline;
  text-underline-offset: 0.18em;
}

.folio-story-excerpt {
  margin: 0 0 14px;
  font-size: 15px;
  line-height: 1.48;
  color: var(--ink-muted);
}

.folio-story-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.folio-meta-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.folio-meta-text {
  font-size: 13px;
  color: var(--ink-muted);
}

.folio-topic-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--bg-muted);
  color: var(--ink);
  font-size: 12px;
  text-decoration: none;
}

.folio-topic-pill:hover {
  background: var(--border);
}

.folio-bookmark-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--ink-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.folio-bookmark-btn:hover {
  color: var(--ink);
  background: var(--bg-muted);
}

.folio-bookmark-btn.is-saved svg path {
  fill: var(--ink);
}

.folio-story-thumb {
  flex-shrink: 0;
  display: block;
  width: 160px;
  height: 106px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid var(--border);
}

.folio-story-thumb svg {
  width: 100%;
  height: 100%;
  display: block;
}

.folio-feed-sidebar {
  position: sticky;
  top: 81px;
  padding-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.folio-side-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.folio-side-heading {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
}

.folio-side-copy,
.folio-reading-hint {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--ink-muted);
}

.folio-pick-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.folio-pick-meta {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  color: var(--ink);
}

.folio-pick-title {
  color: var(--ink);
  text-decoration: none;
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.32;
}

.folio-pick-title:hover {
  text-decoration: underline;
  text-underline-offset: 0.18em;
}

.folio-side-more {
  color: var(--accent);
  font-size: 13px;
  text-decoration: none;
}

.folio-chip-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.folio-digest-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.folio-digest-input,
.folio-input,
.folio-textarea,
.folio-select {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 14px;
  outline: none;
}

.folio-digest-input:focus,
.folio-input:focus,
.folio-textarea:focus,
.folio-select:focus {
  border-color: var(--accent);
}

.folio-digest-status {
  margin: 0;
  font-size: 13px;
  color: var(--accent);
  min-height: 18px;
}

/* Story Reader */
.folio-progress-track {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2.5px;
  z-index: 60;
  background: transparent;
}

.folio-progress-bar {
  height: 100%;
  width: 0%;
  background: var(--accent);
}

.folio-article-main {
  max-width: 720px;
  margin: 0 auto;
  padding: 44px 20px 72px;
}

.folio-article-title {
  margin: 0 0 12px;
  font-size: clamp(30px, 4.5vw, 42px);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.025em;
  text-wrap: balance;
}

.folio-article-subtitle {
  margin: 0 0 24px;
  font-size: 20px;
  line-height: 1.45;
  color: var(--ink-muted);
}

.folio-author-card {
  margin-bottom: 20px;
}

.folio-author-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.folio-avatar-lg svg {
  width: 40px;
  height: 40px;
  display: block;
}

.folio-author-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.folio-author-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.folio-author-name {
  font-weight: 500;
  font-size: 15px;
}

.folio-author-sub {
  font-size: 13.5px;
  color: var(--ink-muted);
}

.folio-follow-btn {
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid var(--accent);
  background: transparent;
  color: var(--accent);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
}

.folio-follow-btn.is-following {
  background: var(--accent);
  color: #ffffff;
}

.folio-action-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 4px;
  margin-bottom: 28px;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.folio-action-group {
  display: flex;
  align-items: center;
  gap: 14px;
}

.folio-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--ink-muted);
  font-size: 13.5px;
  text-decoration: none;
  cursor: pointer;
}

.folio-action-btn:hover,
.folio-action-btn.is-active {
  color: var(--ink);
  background: var(--bg-muted);
}

.folio-article-cover {
  margin-bottom: 32px;
}

.folio-article-cover svg {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 6px;
}

.folio-prose {
  font-family: var(--font-serif);
  font-size: 20px;
  line-height: 1.72;
  color: var(--ink);
}

.folio-prose p {
  margin: 0 0 24px;
}

.folio-prose h2 {
  margin: 40px 0 14px;
  font-family: var(--font-sans);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.015em;
}

.folio-prose blockquote {
  margin: 28px 0;
  padding-left: 20px;
  border-left: 3px solid var(--ink);
  font-style: italic;
  color: var(--ink-muted);
}

.folio-code-block {
  margin: 24px 0;
  padding: 16px 18px;
  border-radius: 6px;
  background: var(--bg-muted);
  border: 1px solid var(--border);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 14px;
  line-height: 1.55;
  overflow-x: auto;
}

.folio-responses-sec,
.folio-more-sec {
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid var(--border);
}

.folio-sec-heading {
  margin: 0 0 18px;
  font-size: 20px;
  font-weight: 700;
}

.folio-response-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 24px;
}

.folio-response-actions {
  display: flex;
  justify-content: flex-end;
}

.folio-response-list {
  display: flex;
  flex-direction: column;
}

.folio-response-item {
  padding: 16px 0;
  border-top: 1px solid var(--border);
}

.folio-response-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
  font-size: 14px;
}

.folio-response-body {
  margin: 0;
  font-size: 15px;
  line-height: 1.55;
}

.folio-more-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.folio-more-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-decoration: none;
  color: var(--ink);
}

.folio-more-thumb svg {
  width: 100%;
  height: auto;
  border-radius: 4px;
  border: 1px solid var(--border);
}

.folio-more-title {
  font-size: 16px;
  line-height: 1.35;
}

/* Writer Page */
.folio-draft-status,
.folio-word-count {
  font-size: 13px;
  color: var(--ink-muted);
}

.folio-editor-main {
  max-width: 740px;
  margin: 0 auto;
  padding: 36px 20px 80px;
}

.folio-editor-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.folio-editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.folio-tool-btn {
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg-muted);
  color: var(--ink);
  font-size: 12.5px;
  cursor: pointer;
}

.folio-write-title {
  border: none;
  background: transparent;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(30px, 4.5vw, 40px);
  line-height: 1.18;
  padding: 6px 0;
  outline: none;
}

.folio-write-subtitle {
  border: none;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-sans);
  font-size: 19px;
  padding: 4px 0;
  outline: none;
}

.folio-write-meta-row {
  display: grid;
  grid-template-columns: 1fr 180px;
  gap: 10px;
}

.folio-write-body {
  border: none;
  border-top: 1px solid var(--border);
  padding-top: 18px;
  background: transparent;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 19px;
  line-height: 1.7;
  resize: vertical;
  min-height: 360px;
  outline: none;
}

/* Topics & Membership */
.folio-narrow-main {
  max-width: 1040px;
  margin: 0 auto;
  padding: 44px 24px 72px;
}

.folio-page-intro {
  max-width: 680px;
  margin-bottom: 36px;
}

.folio-page-title {
  margin: 0 0 10px;
  font-family: var(--font-serif);
  font-size: clamp(32px, 4.5vw, 44px);
  font-weight: 400;
  letter-spacing: -0.02em;
}

.folio-page-sub {
  margin: 0 0 20px;
  font-size: 17px;
  line-height: 1.5;
  color: var(--ink-muted);
}

.folio-topics-filter {
  max-width: 420px;
  border-radius: 999px;
  padding: 10px 16px;
}

.folio-topics-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px;
  margin-bottom: 48px;
}

.folio-topic-col-title {
  margin: 0 0 14px;
  font-size: 15px;
  font-weight: 700;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.folio-topic-list {
  display: flex;
  flex-direction: column;
}

.folio-topic-row {
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
  color: var(--ink);
  text-decoration: none;
  font-size: 14.5px;
}

.folio-topic-row:hover {
  color: var(--accent);
}

.folio-pubs-list {
  display: flex;
  flex-direction: column;
}

.folio-pub-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px solid var(--border);
}

.folio-pub-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.folio-plans-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-bottom: 48px;
}

.folio-plan-box {
  padding: 28px;
  border: 1px solid var(--border);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.folio-plan-box.is-member {
  border-color: var(--accent);
}

.folio-plan-name {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
}

.folio-plan-price-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.folio-plan-price {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 36px;
  font-weight: 700;
}

.folio-plan-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14.5px;
  color: var(--ink);
}

.folio-faq-item {
  border-bottom: 1px solid var(--border);
  padding: 14px 0;
}

.folio-faq-q {
  cursor: pointer;
  font-weight: 600;
  font-size: 15.5px;
}

.folio-faq-a {
  margin: 10px 0 0;
  font-size: 14.5px;
  line-height: 1.55;
  color: var(--ink-muted);
}

.folio-footer {
  border-top: 1px solid var(--border);
  padding: 24px 0;
}

.folio-footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.folio-footer-copy,
.folio-footer-link {
  font-size: 13px;
  color: var(--ink-muted);
  text-decoration: none;
}

.folio-footer-links {
  display: flex;
  gap: 18px;
}

.folio-footer-link:hover {
  color: var(--ink);
}

.folio-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.folio-mobile-subnav {
  display: none;
  gap: 10px;
  padding: 6px 14px 8px;
  border-top: 1px solid var(--border);
  overflow-x: auto;
  scrollbar-width: none;
}

.folio-mobile-subnav::-webkit-scrollbar {
  display: none;
}

.folio-mobile-link {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  font-size: 13px;
  color: var(--ink-muted);
  text-decoration: none;
  padding: 4px 10px;
  border-radius: 999px;
}

.folio-mobile-link.is-active {
  color: var(--ink);
  background: var(--bg-muted);
  font-weight: 600;
}

.folio-network-links {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.folio-network-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg-elevated);
  color: var(--ink);
  text-decoration: none;
  transition: border-color 140ms ease;
}

.folio-network-card:hover {
  border-color: var(--accent);
}

.folio-network-card strong {
  font-size: 14px;
  font-weight: 600;
}

.folio-forum-main,
.folio-serials-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 36px 24px 64px;
}

.folio-forum-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border);
}

.folio-page-title {
  margin: 0 0 8px;
  font-family: var(--font-serif);
  font-size: clamp(28px, 3.6vw, 38px);
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--ink);
}

.folio-forum-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.folio-forum-controls .folio-topic-tabs {
  margin-bottom: 0;
  border-bottom: none;
  flex: 1;
}

.folio-sort-select {
  width: auto;
  min-width: 170px;
}

.folio-forum-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.95fr);
  gap: 28px;
  align-items: start;
}

.folio-forum-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.folio-thread-row {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  gap: 14px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}

.folio-thread-row:hover,
.folio-thread-row.is-selected {
  border-color: var(--accent);
  background: var(--bg-elevated);
}

.folio-vote-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  height: 54px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg-elevated);
  color: var(--ink);
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
}

.folio-vote-btn.is-voted {
  border-color: var(--accent);
  color: var(--accent);
  background: rgba(26, 137, 23, 0.08);
}

.folio-thread-title {
  margin: 0 0 6px;
  font-size: 17px;
  line-height: 1.35;
  font-weight: 700;
  color: var(--ink);
}

.folio-thread-summary {
  margin: 0 0 10px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--ink-muted);
}

.folio-thread-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: var(--ink-muted);
}

.folio-thread-detail {
  position: sticky;
  top: 76px;
  padding: 22px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg-elevated);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.folio-detail-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 22px;
  line-height: 1.3;
  color: var(--ink);
}

.folio-detail-body {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.68;
  color: var(--ink);
}

.folio-modal-backdrop .kaalon-custom-dialog,
.folio-dialog-card {
  width: min(560px, 100%);
  background: var(--bg);
  color: var(--ink);
  border: 1px solid var(--border);
  padding: 24px;
}

.folio-dialog-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.folio-dialog-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 22px;
  color: var(--ink);
}

.folio-thread-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.folio-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
}

.folio-serials-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 36px;
  align-items: start;
  margin-bottom: 42px;
}

.folio-books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 20px;
}

.folio-book-card {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
}

.folio-book-cover svg {
  display: block;
  width: 112px;
  height: auto;
  border-radius: 4px;
}

.folio-book-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.folio-book-badges {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.folio-status-chip {
  font-size: 11.5px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--border);
  color: var(--ink-muted);
}

.folio-status-chip.is-done {
  border-color: var(--accent);
  color: var(--accent);
}

.folio-book-title {
  margin: 2px 0 0;
  font-family: var(--font-serif);
  font-size: 17px;
  line-height: 1.3;
  color: var(--ink);
}

.folio-book-blurb {
  margin: 2px 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--ink-muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.folio-book-stats,
.folio-book-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: auto;
  padding-top: 4px;
}

.folio-reader-panel {
  border-top: 2px solid var(--border);
  padding-top: 32px;
  max-width: 780px;
  margin: 0 auto;
}

.folio-reader-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.folio-reader-book {
  margin: 8px 0 4px;
  font-family: var(--font-serif);
  font-size: clamp(24px, 3vw, 32px);
  color: var(--ink);
}

.folio-reader-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.folio-chapter-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  margin-bottom: 24px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg-elevated);
}

.folio-chapter-select {
  flex: 1;
  min-width: 0;
}

.folio-chapter-prose {
  font-family: var(--font-serif);
  font-size: 18px;
  line-height: 1.76;
  margin-bottom: 32px;
}

.folio-writer-mode-bar {
  display: flex;
  gap: 18px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 16px;
}

@media (max-width: 960px) {
  .folio-masthead-art {
    display: none;
  }
  .folio-feed-shell,
  .folio-forum-grid,
  .folio-serials-shell {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .folio-feed-sidebar,
  .folio-thread-detail {
    position: static;
    padding-top: 0;
  }
  .folio-topics-grid {
    grid-template-columns: 1fr;
  }
  .folio-plans-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .folio-header-inner {
    padding: 0 14px;
  }
  .folio-search-box,
  .folio-nav .folio-nav-link {
    display: none;
  }
  .folio-mobile-subnav {
    display: flex;
  }
  .folio-story-row {
    gap: 14px;
  }
  .folio-story-thumb {
    width: 108px;
    height: 76px;
  }
  .folio-more-grid,
  .folio-write-meta-row,
  .folio-book-card {
    grid-template-columns: 1fr;
  }
  .folio-chapter-nav {
    flex-wrap: wrap;
  }
}
`;

function buildCustomJs(): string {
  const storyMap = STORIES.map((s) => ({
    slug: s.slug,
    title: s.title,
    subtitle: s.subtitle,
    author: s.author,
    publication: s.publication,
    topic: s.topic,
    date: s.date,
    readTime: s.readTime,
    claps: s.claps,
    headings: s.headings,
    blockquote: s.blockquote,
    codeSnippet: s.codeSnippet ?? '',
    paragraphs: s.paragraphs,
    responses: s.responses,
  }));

  const threadMap = FORUM_THREADS.map((t) => ({
    id: t.id,
    title: t.title,
    category: t.category,
    author: t.author,
    timeAgo: t.timeAgo,
    votes: t.votes,
    summary: t.summary,
    body: t.body,
    replies: t.replies,
  }));

  const bookMap = WATTPAD_BOOKS.map((b) => ({
    slug: b.slug,
    title: b.title,
    author: b.author,
    genre: b.genre,
    status: b.status,
    reads: b.reads,
    votes: b.votes,
    blurb: b.blurb,
    chapters: b.chapters,
  }));

  return `
(function () {
  var BUILTIN_STORIES = ${JSON.stringify(storyMap)};
  var BUILTIN_THREADS = ${JSON.stringify(threadMap)};
  var BUILTIN_BOOKS = ${JSON.stringify(bookMap)};
  var KEYS = {
    theme: 'folio.theme.v1',
    bookmarks: 'folio.bookmarks.v1',
    claps: 'folio.claps.v1',
    follows: 'folio.follows.v1',
    userStories: 'folio.userStories.v1',
    responses: 'folio.responses.v1',
    draft: 'folio.draft.v1',
    forumThreads: 'folio.forumThreads.v1',
    forumVotes: 'folio.forumVotes.v1',
    forumReplies: 'folio.forumReplies.v1',
    userBooks: 'folio.userBooks.v1',
    bookShelf: 'folio.bookShelf.v1',
    bookStars: 'folio.bookStars.v1',
    chapterComments: 'folio.chapterComments.v1',
    chapterFontSize: 'folio.chapterFontSize.v1'
  };

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function applyTheme(next) {
    var theme = next === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    writeJson(KEYS.theme, theme);
  }

  applyTheme(readJson(KEYS.theme, 'light'));
  document.querySelectorAll('[data-folio-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });
  });

  function showNotice(text, title) {
    if (window.KaalonChrome && typeof window.KaalonChrome.toast === 'function') {
      window.KaalonChrome.toast(title || 'Folio', text, 'success');
      return;
    }
    var el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:200;padding:10px 16px;border-radius:999px;background:#191919;color:#ffffff;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,0.22);';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }

  function getAllStories() {
    var userList = readJson(KEYS.userStories, []);
    return userList.concat(BUILTIN_STORIES);
  }

  function renderBookmarksSidebar() {
    var mount = document.getElementById('folio-reading-list');
    if (!mount) return;
    var saved = readJson(KEYS.bookmarks, []);
    mount.textContent = '';
    if (!saved.length) {
      mount.textContent = 'Click the bookmark icon on any story to save it here for later reading.';
      return;
    }
    var stories = getAllStories();
    saved.forEach(function (slug) {
      var st = stories.find(function (x) { return x.slug === slug; });
      if (!st) return;
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px;';
      var link = document.createElement('a');
      link.href = 'story.html?slug=' + encodeURIComponent(st.slug);
      link.textContent = st.title;
      link.style.cssText = 'color:inherit;font-size:13px;font-weight:600;text-decoration:none;';
      var rm = document.createElement('button');
      rm.type = 'button';
      rm.textContent = 'Remove';
      rm.style.cssText = 'border:none;background:none;color:#6b6b6b;font-size:11.5px;cursor:pointer;';
      rm.addEventListener('click', function () {
        toggleBookmark(slug);
      });
      row.appendChild(link);
      row.appendChild(rm);
      mount.appendChild(row);
    });
  }

  function syncBookmarkButtons() {
    var saved = readJson(KEYS.bookmarks, []);
    document.querySelectorAll('[data-bookmark-slug]').forEach(function (btn) {
      var slug = btn.getAttribute('data-bookmark-slug');
      btn.classList.toggle('is-saved', saved.indexOf(slug) !== -1);
    });
  }

  function toggleBookmark(slug) {
    var saved = readJson(KEYS.bookmarks, []);
    var idx = saved.indexOf(slug);
    if (idx === -1) {
      saved.unshift(slug);
      showNotice('Saved to your reading list');
    } else {
      saved.splice(idx, 1);
      showNotice('Removed from reading list');
    }
    writeJson(KEYS.bookmarks, saved);
    syncBookmarkButtons();
    renderBookmarksSidebar();
  }

  // User-published stories feed mount
  var userMount = document.getElementById('folio-user-feed');
  if (userMount) {
    var published = readJson(KEYS.userStories, []);
    published.forEach(function (st) {
      var art = document.createElement('article');
      art.className = 'folio-story-row';
      art.setAttribute('data-topic', st.topic);
      art.setAttribute('data-search', (st.title + ' ' + st.subtitle + ' ' + st.author + ' ' + st.topic).toLowerCase());
      var col = document.createElement('div');
      col.className = 'folio-story-content';

      var by = document.createElement('div');
      by.className = 'folio-byline';
      var auth = document.createElement('span');
      auth.className = 'folio-byline-author';
      auth.textContent = st.author;
      by.appendChild(auth);

      var h2 = document.createElement('h2');
      h2.className = 'folio-story-title';
      var a = document.createElement('a');
      a.className = 'folio-story-link';
      a.href = 'story.html?slug=' + encodeURIComponent(st.slug);
      a.textContent = st.title;
      h2.appendChild(a);

      var p = document.createElement('p');
      p.className = 'folio-story-excerpt';
      p.textContent = st.subtitle || '';

      var meta = document.createElement('div');
      meta.className = 'folio-meta-left';
      var d = document.createElement('span');
      d.className = 'folio-meta-text';
      d.textContent = st.date + ' | ' + st.readTime;
      var pill = document.createElement('span');
      pill.className = 'folio-topic-pill';
      pill.textContent = st.topic;
      meta.appendChild(d);
      meta.appendChild(pill);

      col.appendChild(by);
      col.appendChild(h2);
      col.appendChild(p);
      col.appendChild(meta);
      art.appendChild(col);
      userMount.appendChild(art);
    });
  }

  // Feed filter + live search
  var activeTopic = new URLSearchParams(window.location.search).get('topic') || 'For You';
  var searchQuery = '';

  function filterFeed() {
    var rows = document.querySelectorAll('.folio-story-row');
    if (!rows.length) return;
    var visible = 0;
    rows.forEach(function (row) {
      var rowTopic = row.getAttribute('data-topic') || '';
      var hay = row.getAttribute('data-search') || '';
      var matchTopic = activeTopic === 'For You' || rowTopic.toLowerCase() === activeTopic.toLowerCase();
      var matchQuery = !searchQuery || hay.indexOf(searchQuery) !== -1;
      var show = matchTopic && matchQuery;
      row.hidden = !show;
      if (show) visible += 1;
    });
    var empty = document.getElementById('folio-empty-feed');
    if (empty) empty.hidden = visible > 0;
    document.querySelectorAll('.folio-tab-btn').forEach(function (btn) {
      var t = btn.getAttribute('data-filter-topic');
      btn.classList.toggle('is-active', t && t.toLowerCase() === activeTopic.toLowerCase());
    });
  }

  document.querySelectorAll('.folio-tab-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeTopic = btn.getAttribute('data-filter-topic') || 'For You';
      filterFeed();
    });
  });

  document.querySelectorAll('[data-folio-search]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      searchQuery = inp.value.trim().toLowerCase();
      filterFeed();
    });
  });

  var resetFeedBtn = document.getElementById('folio-reset-feed');
  if (resetFeedBtn) {
    resetFeedBtn.addEventListener('click', function () {
      activeTopic = 'For You';
      searchQuery = '';
      document.querySelectorAll('[data-folio-search]').forEach(function (inp) { inp.value = ''; });
      filterFeed();
    });
  }

  document.querySelectorAll('[data-bookmark-slug]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      toggleBookmark(btn.getAttribute('data-bookmark-slug'));
    });
  });

  syncBookmarkButtons();
  renderBookmarksSidebar();
  filterFeed();

  // Follow buttons (Story Reader + Topics)
  function syncFollowButtons() {
    var followed = readJson(KEYS.follows, []);
    document.querySelectorAll('[data-follow-target]').forEach(function (btn) {
      var target = btn.getAttribute('data-follow-target');
      var active = followed.indexOf(target) !== -1;
      btn.classList.toggle('is-following', active);
      btn.textContent = active ? 'Following' : 'Follow';
    });
  }

  document.querySelectorAll('[data-follow-target]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-follow-target');
      var followed = readJson(KEYS.follows, []);
      var idx = followed.indexOf(target);
      if (idx === -1) followed.push(target);
      else followed.splice(idx, 1);
      writeJson(KEYS.follows, followed);
      syncFollowButtons();
    });
  });
  syncFollowButtons();

  // Topics filter
  var topicSearch = document.getElementById('folio-topic-search');
  if (topicSearch) {
    var applyTopicSearch = function () {
      var q = topicSearch.value.trim().toLowerCase();
      document.querySelectorAll('[data-topic-item]').forEach(function (item) {
        var hay = item.getAttribute('data-topic-item') || '';
        item.hidden = Boolean(q && hay.indexOf(q) === -1);
      });
    };
    topicSearch.addEventListener('input', applyTopicSearch);
    var urlQ = new URLSearchParams(window.location.search).get('q');
    if (urlQ) {
      topicSearch.value = urlQ;
      applyTopicSearch();
    }
  }

  // Story Reader hydration + claps + comments + scroll progress
  var readerMain = document.querySelector('[data-story-reader]');
  if (readerMain) {
    var slug = new URLSearchParams(window.location.search).get('slug') || BUILTIN_STORIES[0].slug;
    var story = getAllStories().find(function (s) { return s.slug === slug; }) || BUILTIN_STORIES[0];

    document.title = story.title + ' — Folio';
    var titleEl = document.getElementById('folio-article-title');
    var subEl = document.getElementById('folio-article-subtitle');
    var authEl = document.getElementById('folio-article-author');
    var metaEl = document.getElementById('folio-article-meta');
    var followEl = document.getElementById('folio-follow-author');
    var bodyEl = document.getElementById('folio-article-body');

    if (titleEl) titleEl.textContent = story.title;
    if (subEl) subEl.textContent = story.subtitle;
    if (authEl) authEl.textContent = story.author;
    if (metaEl) metaEl.textContent = 'Published in ' + story.publication + ' | ' + story.readTime + ' | ' + story.date;
    if (followEl) {
      followEl.setAttribute('data-follow-target', story.author);
      syncFollowButtons();
    }

    if (bodyEl) {
      bodyEl.textContent = '';
      story.paragraphs.forEach(function (para, idx) {
        if (idx === 1 && story.headings && story.headings[0]) {
          var h2a = document.createElement('h2');
          h2a.textContent = story.headings[0];
          bodyEl.appendChild(h2a);
        }
        if (idx === 2 && story.blockquote) {
          var bq = document.createElement('blockquote');
          bq.textContent = story.blockquote;
          bodyEl.appendChild(bq);
          if (story.headings && story.headings[1]) {
            var h2b = document.createElement('h2');
            h2b.textContent = story.headings[1];
            bodyEl.appendChild(h2b);
          }
        }
        var p = document.createElement('p');
        p.textContent = para;
        bodyEl.appendChild(p);
        if (idx === 2 && story.codeSnippet) {
          var pre = document.createElement('pre');
          pre.className = 'folio-code-block';
          var code = document.createElement('code');
          code.textContent = story.codeSnippet;
          pre.appendChild(code);
          bodyEl.appendChild(pre);
        }
      });
    }

    var clapBtn = document.getElementById('folio-clap-btn');
    var clapCountEl = document.getElementById('folio-clap-count');
    var clapsStore = readJson(KEYS.claps, {});
    var addedClaps = clapsStore[story.slug] || 0;
    if (clapCountEl) clapCountEl.textContent = String((story.claps || 0) + addedClaps);
    if (clapBtn && addedClaps > 0) clapBtn.classList.add('is-active');
    if (clapBtn) {
      clapBtn.addEventListener('click', function () {
        if (addedClaps >= 50) {
          showNotice('Maximum 50 claps per story reached');
          return;
        }
        addedClaps += 1;
        clapsStore[story.slug] = addedClaps;
        writeJson(KEYS.claps, clapsStore);
        clapBtn.classList.add('is-active');
        if (clapCountEl) clapCountEl.textContent = String((story.claps || 0) + addedClaps);
      });
    }

    var articleBm = document.getElementById('folio-article-bookmark');
    if (articleBm) {
      articleBm.setAttribute('data-bookmark-slug', story.slug);
      syncBookmarkButtons();
      articleBm.addEventListener('click', function () {
        toggleBookmark(story.slug);
      });
    }

    var shareBtn = document.getElementById('folio-share-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(window.location.href).then(function () {
            showNotice('Story link copied');
          }).catch(function () {
            showNotice('Link ready in address bar');
          });
        } else {
          showNotice('Link ready in address bar');
        }
      });
    }

    var respListEl = document.getElementById('folio-response-list');
    var respCountEl = document.getElementById('folio-response-count');
    var respStore = readJson(KEYS.responses, {});
    var renderResponses = function () {
      if (!respListEl) return;
      var combined = (story.responses || []).concat(respStore[story.slug] || []);
      if (respCountEl) respCountEl.textContent = String(combined.length);
      respListEl.textContent = '';
      combined.forEach(function (item) {
        var box = document.createElement('div');
        box.className = 'folio-response-item';
        var head = document.createElement('div');
        head.className = 'folio-response-meta';
        var who = document.createElement('strong');
        who.textContent = item.author;
        var dt = document.createElement('span');
        dt.className = 'folio-meta-text';
        dt.textContent = item.date;
        head.appendChild(who);
        head.appendChild(dt);
        var txt = document.createElement('p');
        txt.className = 'folio-response-body';
        txt.textContent = item.text;
        box.appendChild(head);
        box.appendChild(txt);
        respListEl.appendChild(box);
      });
    };
    renderResponses();

    var respForm = document.getElementById('folio-response-form');
    if (respForm) {
      respForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var authorIn = respForm.querySelector('[name="author"]');
        var textIn = respForm.querySelector('[name="comment"]');
        var author = authorIn && authorIn.value.trim();
        var text = textIn && textIn.value.trim();
        if (!author || !text) return;
        respStore[story.slug] = respStore[story.slug] || [];
        respStore[story.slug].unshift({ author: author, date: 'Just now', text: text });
        writeJson(KEYS.responses, respStore);
        respForm.reset();
        renderResponses();
        showNotice('Response published');
      });
    }

    var progressBar = document.getElementById('folio-read-progress');
    if (progressBar) {
      var updateProgress = function () {
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        progressBar.style.width = pct.toFixed(1) + '%';
      };
      window.addEventListener('scroll', updateProgress, { passive: true });
      updateProgress();
    }
  }

  // Distraction-free Write editor
  var editorForm = document.getElementById('folio-editor-form');
  if (editorForm) {
    var titleIn = document.getElementById('folio-write-title');
    var subIn = document.getElementById('folio-write-subtitle');
    var authIn = document.getElementById('folio-write-author');
    var topicIn = document.getElementById('folio-write-topic');
    var bodyIn = document.getElementById('folio-write-body');
    var wcEl = document.getElementById('folio-word-count');
    var statusEl = document.getElementById('folio-draft-status');

    var savedDraft = readJson(KEYS.draft, null);
    if (savedDraft) {
      if (titleIn && savedDraft.title) titleIn.value = savedDraft.title;
      if (subIn && savedDraft.subtitle) subIn.value = savedDraft.subtitle;
      if (authIn && savedDraft.author) authIn.value = savedDraft.author;
      if (topicIn && savedDraft.topic) topicIn.value = savedDraft.topic;
      if (bodyIn && savedDraft.body) bodyIn.value = savedDraft.body;
    }

    var syncEditorMeta = function () {
      var txt = (bodyIn ? bodyIn.value : '').trim();
      var words = txt ? txt.split(/\\s+/).length : 0;
      var mins = Math.max(1, Math.ceil(words / 220));
      if (wcEl) wcEl.textContent = words + ' words (' + mins + ' min read)';
    };
    var persistDraft = function () {
      writeJson(KEYS.draft, {
        title: titleIn ? titleIn.value : '',
        subtitle: subIn ? subIn.value : '',
        author: authIn ? authIn.value : 'Guest Writer',
        topic: topicIn ? topicIn.value : 'Engineering',
        body: bodyIn ? bodyIn.value : ''
      });
      if (statusEl) statusEl.textContent = 'Draft saved locally';
      syncEditorMeta();
    };
    [titleIn, subIn, authIn, topicIn, bodyIn].forEach(function (inp) {
      if (inp) inp.addEventListener('input', persistDraft);
    });
    syncEditorMeta();

    document.querySelectorAll('[data-insert-md]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!bodyIn) return;
        var snippet = btn.getAttribute('data-insert-md') || '';
        var start = bodyIn.selectionStart || bodyIn.value.length;
        bodyIn.value = bodyIn.value.slice(0, start) + snippet + bodyIn.value.slice(start);
        bodyIn.focus();
        persistDraft();
      });
    });

    var clearBtn = document.getElementById('folio-clear-draft');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        editorForm.reset();
        writeJson(KEYS.draft, {});
        if (statusEl) statusEl.textContent = 'Draft cleared';
        syncEditorMeta();
      });
    }

    var writeModeBtns = document.querySelectorAll('[data-write-mode]');
    var bookRow = document.getElementById('folio-write-book-row');
    var bookTitleIn = document.getElementById('folio-write-book-title');
    var chapterLabelIn = document.getElementById('folio-write-chapter-label');
    var publishBtn = document.getElementById('folio-publish-btn');
    var initialMode = new URLSearchParams(window.location.search).get('mode');
    var activeWriteMode = (initialMode === 'forum' || initialMode === 'chapter') ? initialMode : 'essay';

    var syncWriteModeUi = function () {
      writeModeBtns.forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-write-mode') === activeWriteMode);
      });
      if (bookRow) bookRow.hidden = activeWriteMode !== 'chapter';
      if (titleIn) {
        titleIn.placeholder = activeWriteMode === 'forum'
          ? 'Discussion thread title or specific question'
          : activeWriteMode === 'chapter'
            ? 'Chapter headline (e.g. Harbor Lights)'
            : 'Title';
      }
      if (publishBtn) {
        publishBtn.textContent = activeWriteMode === 'forum'
          ? 'Post thread'
          : activeWriteMode === 'chapter'
            ? 'Publish chapter'
            : 'Publish essay';
      }
    };
    writeModeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeWriteMode = btn.getAttribute('data-write-mode') || 'essay';
        syncWriteModeUi();
      });
    });
    syncWriteModeUi();

    editorForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var t = titleIn ? titleIn.value.trim() : '';
      var b = bodyIn ? bodyIn.value.trim() : '';
      if (!t || !b) return;
      var authorVal = (authIn && authIn.value.trim()) || 'Guest Writer';
      var topicVal = (topicIn && topicIn.value) || 'Engineering';
      var paras = b.split(/\\n\\n+/).filter(Boolean);

      if (activeWriteMode === 'forum') {
        var newThr = {
          id: 'thr-' + Date.now().toString().slice(-6),
          title: t,
          category: topicVal,
          author: authorVal,
          timeAgo: 'Just now',
          votes: 1,
          summary: (subIn && subIn.value.trim()) || b.slice(0, 140),
          body: b,
          replies: []
        };
        var fList = readJson(KEYS.forumThreads, []);
        fList.unshift(newThr);
        writeJson(KEYS.forumThreads, fList);
        writeJson(KEYS.draft, {});
        window.location.href = 'forum.html?thread=' + encodeURIComponent(newThr.id);
        return;
      }

      if (activeWriteMode === 'chapter') {
        var bookName = (bookTitleIn && bookTitleIn.value.trim()) || t;
        var chapterTitle = (chapterLabelIn && chapterLabelIn.value.trim()) || t;
        var bookSlug = bookName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString().slice(-4);
        var uBooks = readJson(KEYS.userBooks, []);
        var genreVal = ['Sci-Fi', 'Mystery', 'Literary', 'Fantasy'].indexOf(topicVal) !== -1 ? topicVal : 'Sci-Fi';
        uBooks.unshift({
          slug: bookSlug,
          title: bookName,
          author: authorVal,
          genre: genreVal,
          status: 'Ongoing',
          reads: '1',
          votes: 1,
          blurb: (subIn && subIn.value.trim()) || b.slice(0, 140),
          chapters: [{ title: chapterTitle, paragraphs: paras.length ? paras : [b] }]
        });
        writeJson(KEYS.userBooks, uBooks);
        writeJson(KEYS.draft, {});
        window.location.href = 'stories.html?book=' + encodeURIComponent(bookSlug);
        return;
      }

      var slug = t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString().slice(-4);
      var words = b.split(/\\s+/).length;
      var mins = Math.max(1, Math.ceil(words / 220));
      var newStory = {
        slug: slug,
        title: t,
        subtitle: (subIn && subIn.value.trim()) || b.slice(0, 140),
        author: authorVal,
        publication: 'Independent',
        topic: topicVal,
        date: 'Today',
        readTime: mins + ' min read',
        claps: 1,
        headings: ['', ''],
        blockquote: '',
        codeSnippet: '',
        paragraphs: paras,
        responses: []
      };
      var list = readJson(KEYS.userStories, []);
      list.unshift(newStory);
      writeJson(KEYS.userStories, list);
      writeJson(KEYS.draft, {});
      window.location.href = 'story.html?slug=' + encodeURIComponent(slug);
    });
  }

  // Community Forum workspace (forum.html)
  var forumMain = document.querySelector('[data-folio-forum]');
  if (forumMain) {
    var forumListEl = document.getElementById('folio-forum-list');
    var forumSortEl = document.getElementById('folio-forum-sort');
    var activeCat = 'All';
    var activeSort = 'top';
    var forumRepliesStore = readJson(KEYS.forumReplies, {});
    var forumVotesStore = readJson(KEYS.forumVotes, {});

    var getAllThreads = function () {
      return readJson(KEYS.forumThreads, []).concat(BUILTIN_THREADS);
    };

    var initialThreadId = new URLSearchParams(window.location.search).get('thread');
    var selectedThreadId = initialThreadId || BUILTIN_THREADS[0].id;

    var renderThreadDetail = function () {
      var thr = getAllThreads().find(function (x) { return x.id === selectedThreadId; }) || getAllThreads()[0];
      if (!thr) return;
      selectedThreadId = thr.id;
      var dCat = document.getElementById('folio-detail-cat');
      var dTitle = document.getElementById('folio-detail-title');
      var dMeta = document.getElementById('folio-detail-meta');
      var dBody = document.getElementById('folio-detail-body');
      var dReplies = document.getElementById('folio-detail-replies');
      if (dCat) dCat.textContent = thr.category;
      if (dTitle) dTitle.textContent = thr.title;
      if (dMeta) dMeta.textContent = thr.author + ' | ' + thr.timeAgo;
      if (dBody) dBody.textContent = thr.body;
      if (dReplies) {
        dReplies.textContent = '';
        var combinedReplies = (thr.replies || []).concat(forumRepliesStore[thr.id] || []);
        combinedReplies.forEach(function (rep) {
          var item = document.createElement('div');
          item.className = 'folio-response-item';
          var head = document.createElement('div');
          head.className = 'folio-response-meta';
          var who = document.createElement('strong');
          who.textContent = rep.author;
          var tm = document.createElement('span');
          tm.className = 'folio-meta-text';
          tm.textContent = rep.timeAgo || 'Just now';
          head.appendChild(who);
          head.appendChild(tm);
          var txt = document.createElement('p');
          txt.className = 'folio-response-body';
          txt.textContent = rep.text;
          item.appendChild(head);
          item.appendChild(txt);
          dReplies.appendChild(item);
        });
      }
    };

    var renderForumList = function () {
      if (!forumListEl) return;
      var q = (document.querySelector('[data-folio-search]') && document.querySelector('[data-folio-search]').value || '').trim().toLowerCase();
      var list = getAllThreads().filter(function (thr) {
        var catMatch = activeCat === 'All' || thr.category === activeCat;
        var qMatch = !q || (thr.title + ' ' + thr.summary + ' ' + thr.author + ' ' + thr.category).toLowerCase().indexOf(q) !== -1;
        return catMatch && qMatch;
      });
      if (activeSort === 'top') {
        list = list.slice().sort(function (a, b) {
          var va = a.votes + (forumVotesStore[a.id] ? 1 : 0);
          var vb = b.votes + (forumVotesStore[b.id] ? 1 : 0);
          return vb - va;
        });
      }
      forumListEl.textContent = '';
      list.forEach(function (thr) {
        var voted = Boolean(forumVotesStore[thr.id]);
        var voteTotal = thr.votes + (voted ? 1 : 0);
        var replyTotal = (thr.replies || []).length + (forumRepliesStore[thr.id] || []).length;

        var row = document.createElement('article');
        row.className = 'folio-thread-row' + (thr.id === selectedThreadId ? ' is-selected' : '');
        row.addEventListener('click', function () {
          selectedThreadId = thr.id;
          renderThreadDetail();
          renderForumList();
        });

        var voteBtn = document.createElement('button');
        voteBtn.type = 'button';
        voteBtn.className = 'folio-vote-btn' + (voted ? ' is-voted' : '');
        voteBtn.setAttribute('aria-label', 'Upvote thread ' + thr.title);
        var arrow = document.createElement('span');
        arrow.textContent = '^';
        var vNum = document.createElement('span');
        vNum.className = 'folio-tabular';
        vNum.textContent = String(voteTotal);
        voteBtn.appendChild(arrow);
        voteBtn.appendChild(vNum);
        voteBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (forumVotesStore[thr.id]) {
            delete forumVotesStore[thr.id];
          } else {
            forumVotesStore[thr.id] = true;
            showNotice('Upvoted thread', 'Forum');
          }
          writeJson(KEYS.forumVotes, forumVotesStore);
          renderForumList();
        });

        var content = document.createElement('div');
        var h3 = document.createElement('h3');
        h3.className = 'folio-thread-title';
        h3.textContent = thr.title;
        var sum = document.createElement('p');
        sum.className = 'folio-thread-summary';
        sum.textContent = thr.summary;
        var meta = document.createElement('div');
        meta.className = 'folio-thread-meta';
        var pill = document.createElement('span');
        pill.className = 'folio-topic-pill';
        pill.textContent = thr.category;
        var auth = document.createElement('span');
        auth.textContent = thr.author + ' | ' + thr.timeAgo;
        var repSpan = document.createElement('span');
        repSpan.className = 'folio-tabular';
        repSpan.textContent = replyTotal + ' replies';
        meta.appendChild(pill);
        meta.appendChild(auth);
        meta.appendChild(repSpan);

        content.appendChild(h3);
        content.appendChild(sum);
        content.appendChild(meta);
        row.appendChild(voteBtn);
        row.appendChild(content);
        forumListEl.appendChild(row);
      });
    };

    document.querySelectorAll('.folio-forum-cat-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.getAttribute('data-forum-cat') || 'All';
        document.querySelectorAll('.folio-forum-cat-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderForumList();
      });
    });

    if (forumSortEl) {
      forumSortEl.addEventListener('change', function () {
        activeSort = forumSortEl.value;
        renderForumList();
      });
    }

    var searchBoxForum = document.querySelector('[data-folio-search]');
    if (searchBoxForum) {
      searchBoxForum.addEventListener('input', renderForumList);
    }

    var replyForm = document.getElementById('folio-forum-reply-form');
    if (replyForm) {
      replyForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var authField = replyForm.querySelector('[name="author"]');
        var bodyField = replyForm.querySelector('[name="reply"]');
        var author = authField && authField.value.trim();
        var text = bodyField && bodyField.value.trim();
        if (!author || !text) return;
        forumRepliesStore[selectedThreadId] = forumRepliesStore[selectedThreadId] || [];
        forumRepliesStore[selectedThreadId].push({ author: author, timeAgo: 'Just now', text: text });
        writeJson(KEYS.forumReplies, forumRepliesStore);
        if (bodyField) bodyField.value = '';
        renderThreadDetail();
        renderForumList();
        showNotice('Reply posted to thread', 'Forum');
      });
    }

    var threadModal = document.getElementById('folio-thread-modal');
    var threadForm = document.getElementById('folio-thread-form');
    var closeThreadModal = function () {
      if (!threadModal) return;
      if (window.KaalonChrome && typeof window.KaalonChrome.closeDialog === 'function') {
        window.KaalonChrome.closeDialog(threadModal);
      } else {
        threadModal.hidden = true;
      }
    };
    if (threadModal) {
      threadModal.querySelectorAll('[data-kaalon-close-dialog]').forEach(function (btn) {
        btn.addEventListener('click', closeThreadModal);
      });
    }
    if (threadForm) {
      threadForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var tIn = document.getElementById('folio-thread-title-in');
        var aIn = document.getElementById('folio-thread-author-in');
        var cIn = document.getElementById('folio-thread-cat-in');
        var bIn = document.getElementById('folio-thread-body-in');
        var title = tIn ? tIn.value.trim() : '';
        var body = bIn ? bIn.value.trim() : '';
        if (!title || !body) return;
        var created = {
          id: 'thr-' + Date.now().toString().slice(-6),
          title: title,
          category: (cIn && cIn.value) || 'Engineering',
          author: (aIn && aIn.value.trim()) || 'Guest Member',
          timeAgo: 'Just now',
          votes: 1,
          summary: body.slice(0, 130),
          body: body,
          replies: []
        };
        var userThreads = readJson(KEYS.forumThreads, []);
        userThreads.unshift(created);
        writeJson(KEYS.forumThreads, userThreads);
        selectedThreadId = created.id;
        threadForm.reset();
        closeThreadModal();
        renderThreadDetail();
        renderForumList();
        showNotice('Published new discussion thread', 'Forum');
      });
    }

    renderThreadDetail();
    renderForumList();
  }

  // Wattpad Serialized Books & Interactive Chapter Reader (stories.html)
  var serialsMain = document.querySelector('[data-folio-serials]');
  if (serialsMain) {
    var getAllBooks = function () {
      return readJson(KEYS.userBooks, []).concat(BUILTIN_BOOKS);
    };

    var booksGridEl = document.getElementById('folio-books-grid');
    if (booksGridEl) {
      var userAddedBooks = readJson(KEYS.userBooks, []);
      userAddedBooks.forEach(function (bk) {
        var card = document.createElement('article');
        card.className = 'folio-book-card';
        card.setAttribute('data-genre', bk.genre);
        card.setAttribute('data-book-slug', bk.slug);
        var cov = document.createElement('div');
        cov.className = 'folio-book-cover';
        cov.style.cssText = 'min-height:146px;border-radius:4px;background:#132238;color:#ffffff;display:flex;align-items:center;justify-content:center;padding:12px;text-align:center;font-family:Georgia,serif;font-weight:700;font-size:15px;';
        cov.textContent = bk.title;
        var body = document.createElement('div');
        body.className = 'folio-book-body';
        var bTitle = document.createElement('h2');
        bTitle.className = 'folio-book-title';
        bTitle.textContent = bk.title;
        var bAuth = document.createElement('p');
        bAuth.className = 'folio-meta-text';
        bAuth.textContent = 'by ' + bk.author + ' | ' + bk.genre;
        var bBlurb = document.createElement('p');
        bBlurb.className = 'folio-book-blurb';
        bBlurb.textContent = bk.blurb;
        var bActions = document.createElement('div');
        bActions.className = 'folio-book-actions';
        var readBtn = document.createElement('button');
        readBtn.type = 'button';
        readBtn.className = 'folio-btn-dark folio-btn-sm';
        readBtn.setAttribute('data-open-book', bk.slug);
        readBtn.textContent = 'Read Chapter 1';
        var saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'folio-btn-outline folio-btn-sm';
        saveBtn.setAttribute('data-shelf-book', bk.slug);
        saveBtn.textContent = 'Save to shelf';
        bActions.appendChild(readBtn);
        bActions.appendChild(saveBtn);
        body.appendChild(bTitle);
        body.appendChild(bAuth);
        body.appendChild(bBlurb);
        body.appendChild(bActions);
        card.appendChild(cov);
        card.appendChild(body);
        booksGridEl.insertBefore(card, booksGridEl.firstChild);
      });
    }

    var activeGenre = 'All';
    var urlBook = new URLSearchParams(window.location.search).get('book');
    var currentBook = getAllBooks().find(function (b) { return b.slug === urlBook; }) || getAllBooks()[0];
    var currentChapterIdx = 0;

    var renderShelf = function () {
      var shelfEl = document.getElementById('folio-book-shelf');
      if (!shelfEl) return;
      var savedSlugs = readJson(KEYS.bookShelf, []);
      shelfEl.textContent = '';
      if (!savedSlugs.length) {
        shelfEl.textContent = 'Save any book to track new chapters here.';
        return;
      }
      var allB = getAllBooks();
      savedSlugs.forEach(function (slug) {
        var b = allB.find(function (x) { return x.slug === slug; });
        if (!b) return;
        var row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px;';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = b.title;
        btn.style.cssText = 'border:none;background:none;padding:0;color:inherit;font-size:13px;font-weight:600;text-align:left;cursor:pointer;';
        btn.addEventListener('click', function () {
          openBookReader(b.slug, 0);
        });
        row.appendChild(btn);
        shelfEl.appendChild(row);
      });
    };

    var syncShelfButtons = function () {
      var savedSlugs = readJson(KEYS.bookShelf, []);
      document.querySelectorAll('[data-shelf-book]').forEach(function (btn) {
        var slug = btn.getAttribute('data-shelf-book');
        var saved = savedSlugs.indexOf(slug) !== -1;
        btn.textContent = saved ? 'In Shelf' : 'Save to shelf';
      });
    };

    var renderChapterComments = function () {
      var cMount = document.getElementById('folio-chapter-comments');
      if (!cMount || !currentBook) return;
      var key = currentBook.slug + '::' + currentChapterIdx;
      var comments = readJson(KEYS.chapterComments, {})[key] || [];
      cMount.textContent = '';
      comments.forEach(function (c) {
        var box = document.createElement('div');
        box.className = 'folio-response-item';
        var head = document.createElement('div');
        head.className = 'folio-response-meta';
        var w = document.createElement('strong');
        w.textContent = c.author;
        head.appendChild(w);
        var p = document.createElement('p');
        p.className = 'folio-response-body';
        p.textContent = c.note;
        box.appendChild(head);
        box.appendChild(p);
        cMount.appendChild(box);
      });
    };

    var renderChapterReader = function () {
      if (!currentBook) return;
      var chs = currentBook.chapters || [];
      if (currentChapterIdx < 0) currentChapterIdx = 0;
      if (currentChapterIdx >= chs.length) currentChapterIdx = Math.max(0, chs.length - 1);
      var ch = chs[currentChapterIdx];
      var gEl = document.getElementById('folio-reader-genre');
      var tEl = document.getElementById('folio-reader-book');
      var cnEl = document.getElementById('folio-reader-chapter-name');
      var selEl = document.getElementById('folio-chapter-select');
      var bodyEl = document.getElementById('folio-chapter-body');
      var prevBtn = document.getElementById('folio-prev-chapter');
      var nextBtn = document.getElementById('folio-next-chapter');
      var starsEl = document.getElementById('folio-chapter-stars');
      var starBtn = document.getElementById('folio-chapter-star-btn');

      if (gEl) gEl.textContent = currentBook.genre;
      if (tEl) tEl.textContent = currentBook.title;
      if (cnEl && ch) cnEl.textContent = ch.title + ' (Chapter ' + (currentChapterIdx + 1) + ' of ' + chs.length + ')';
      if (selEl) {
        selEl.textContent = '';
        chs.forEach(function (item, idx) {
          var opt = document.createElement('option');
          opt.value = String(idx);
          opt.textContent = item.title;
          selEl.appendChild(opt);
        });
        selEl.value = String(currentChapterIdx);
      }
      if (bodyEl && ch) {
        bodyEl.textContent = '';
        (ch.paragraphs || []).forEach(function (para) {
          var p = document.createElement('p');
          p.textContent = para;
          bodyEl.appendChild(p);
        });
        var savedSize = readJson(KEYS.chapterFontSize, 18);
        bodyEl.style.fontSize = savedSize + 'px';
      }
      if (prevBtn) prevBtn.disabled = currentChapterIdx === 0;
      if (nextBtn) nextBtn.disabled = currentChapterIdx >= chs.length - 1;
      var starStore = readJson(KEYS.bookStars, {});
      var voted = Boolean(starStore[currentBook.slug]);
      if (starsEl) starsEl.textContent = String((currentBook.votes || 0) + (voted ? 1 : 0));
      if (starBtn) starBtn.classList.toggle('is-saved', voted);
      renderChapterComments();
    };

    var openBookReader = function (slug, chIdx) {
      var found = getAllBooks().find(function (b) { return b.slug === slug; });
      if (!found) return;
      currentBook = found;
      currentChapterIdx = chIdx || 0;
      renderChapterReader();
      var readerPanel = document.getElementById('folio-chapter-reader');
      if (readerPanel) readerPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    document.querySelectorAll('.folio-genre-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeGenre = btn.getAttribute('data-book-genre') || 'All';
        document.querySelectorAll('.folio-genre-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        document.querySelectorAll('.folio-book-card').forEach(function (card) {
          var g = card.getAttribute('data-genre') || '';
          card.hidden = activeGenre !== 'All' && g !== activeGenre;
        });
      });
    });

    document.querySelectorAll('[data-open-book]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openBookReader(btn.getAttribute('data-open-book'), 0);
      });
    });

    document.querySelectorAll('[data-shelf-book]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var slug = btn.getAttribute('data-shelf-book');
        var saved = readJson(KEYS.bookShelf, []);
        var i = saved.indexOf(slug);
        if (i === -1) {
          saved.unshift(slug);
          showNotice('Added book to Reading Shelf', 'Serials');
        } else {
          saved.splice(i, 1);
          showNotice('Removed book from Reading Shelf', 'Serials');
        }
        writeJson(KEYS.bookShelf, saved);
        syncShelfButtons();
        renderShelf();
      });
    });

    var prevChBtn = document.getElementById('folio-prev-chapter');
    var nextChBtn = document.getElementById('folio-next-chapter');
    var selChEl = document.getElementById('folio-chapter-select');
    if (prevChBtn) {
      prevChBtn.addEventListener('click', function () {
        if (currentChapterIdx > 0) {
          currentChapterIdx -= 1;
          renderChapterReader();
        }
      });
    }
    if (nextChBtn) {
      nextChBtn.addEventListener('click', function () {
        if (currentBook && currentChapterIdx < currentBook.chapters.length - 1) {
          currentChapterIdx += 1;
          renderChapterReader();
        }
      });
    }
    if (selChEl) {
      selChEl.addEventListener('change', function () {
        currentChapterIdx = Number(selChEl.value) || 0;
        renderChapterReader();
      });
    }

    var fDown = document.getElementById('folio-font-down');
    var fUp = document.getElementById('folio-font-up');
    if (fDown) {
      fDown.addEventListener('click', function () {
        var next = Math.max(15, readJson(KEYS.chapterFontSize, 18) - 1);
        writeJson(KEYS.chapterFontSize, next);
        renderChapterReader();
      });
    }
    if (fUp) {
      fUp.addEventListener('click', function () {
        var next = Math.min(23, readJson(KEYS.chapterFontSize, 18) + 1);
        writeJson(KEYS.chapterFontSize, next);
        renderChapterReader();
      });
    }

    var starBtnEl = document.getElementById('folio-chapter-star-btn');
    if (starBtnEl) {
      starBtnEl.addEventListener('click', function () {
        if (!currentBook) return;
        var starStore = readJson(KEYS.bookStars, {});
        if (starStore[currentBook.slug]) delete starStore[currentBook.slug];
        else {
          starStore[currentBook.slug] = true;
          showNotice('Voted star for chapter', 'Serials');
        }
        writeJson(KEYS.bookStars, starStore);
        renderChapterReader();
      });
    }

    var chCommentForm = document.getElementById('folio-chapter-comment-form');
    if (chCommentForm) {
      chCommentForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!currentBook) return;
        var aIn = chCommentForm.querySelector('[name="author"]');
        var nIn = chCommentForm.querySelector('[name="note"]');
        var author = aIn && aIn.value.trim();
        var note = nIn && nIn.value.trim();
        if (!author || !note) return;
        var key = currentBook.slug + '::' + currentChapterIdx;
        var allC = readJson(KEYS.chapterComments, {});
        allC[key] = allC[key] || [];
        allC[key].unshift({ author: author, note: note });
        writeJson(KEYS.chapterComments, allC);
        chCommentForm.reset();
        renderChapterComments();
        showNotice('Chapter note posted', 'Serials');
      });
    }

    syncShelfButtons();
    renderShelf();
    renderChapterReader();
  }

  // Membership billing toggle (Monthly <-> Annual)
  var billBtn = document.getElementById('folio-billing-toggle');
  if (billBtn) {
    var annual = false;
    billBtn.addEventListener('click', function () {
      annual = !annual;
      var priceEl = document.getElementById('folio-member-price');
      var intervalEl = document.getElementById('folio-member-interval');
      if (priceEl) priceEl.textContent = annual ? '$50' : '$5';
      if (intervalEl) intervalEl.textContent = annual ? '/ year' : '/ month';
      billBtn.textContent = annual
        ? 'Switch to Monthly Billing'
        : 'Switch to Annual Billing (Save 16%)';
    });
  }
})();
`;
}

function buildFolioProject(): KaalonProject {
  uid = 0;
  const digestIds = {
    formId: 'folio-digest-form',
    emailId: 'folio-digest-email',
    statusId: 'folio-digest-status',
  };
  const billingIds = {
    toggleBtnId: 'folio-billing-toggle',
    priceId: 'folio-member-price',
    intervalId: 'folio-member-interval',
  };

  // Assemble the entire Folio multi-platform site through Kaalon's Studio Store APIs
  const store = new KaalonStore(createEmptyProject('Folio'));

  store.setDesignTokens({
    'bg-canvas': '#ffffff',
    'ink-primary': '#242424',
    'ink-secondary': '#6b6b6b',
    'accent-editorial': '#1a8917',
  });
  store.setGlobalPalette('editorial-print');

  const editorialChrome = UI_CHROME_PRESETS.find((p) => p.id === 'medium-editorial')?.chrome ?? UI_CHROME_PRESETS[0].chrome;
  store.setUiChrome({
    ...editorialChrome,
    scrollbar: { ...editorialChrome.scrollbar, thumbHoverColor: '#1a8917' },
    toast: { ...editorialChrome.toast, position: 'bottom-right', accentColor: '#1a8917' },
  });

  store.setSiteSeo({
    baseUrl: 'https://folio.example.org',
    defaultOgImage: 'https://folio.example.org/favicon.svg',
    twitterHandle: '@foliopublish',
    robotsMode: 'allow',
    customRobotsTxt: '',
    redirects: [{ from: '/new-story', to: '/write.html', status: 302 }],
  });

  store.setSiteContextMenu({
    enabled: true,
    items: [
      { id: 'ctx-feed', label: 'Open Editorial Feed', action: 'navigate', targetUrl: 'index.html' },
      { id: 'ctx-forum', label: 'Browse Community Forum', action: 'navigate', targetUrl: 'forum.html' },
      { id: 'ctx-serials', label: 'Read Serialized Books', action: 'navigate', targetUrl: 'stories.html' },
      { id: 'ctx-write', label: 'Write Essay / Thread / Chapter', action: 'navigate', targetUrl: 'write.html' },
      { id: 'ctx-copy', label: 'Copy Page Link', action: 'copy-url' },
    ],
  });

  // Seed connected Mock Data collections via Kaalon CMS & DB Seeder
  const storiesCollection = createMockCollection('medium-stories', {
    sourceMode: 'local-db',
    tableName: 'stories',
    mockFallbackOnPreviewOnly: true,
  });
  storiesCollection.items = STORIES.map((s) => ({
    slug: s.slug,
    title: s.title,
    author: s.author,
    publication: s.publication,
    topic: s.topic,
    date: s.date,
    readTime: s.readTime,
    claps: String(s.claps),
  }));
  store.upsertCmsCollection(storiesCollection);

  const forumCollection = createMockCollection('forum-threads', {
    sourceMode: 'local-db',
    tableName: 'forum_threads',
    mockFallbackOnPreviewOnly: true,
  });
  forumCollection.items = FORUM_THREADS.map((t) => ({
    id: t.id,
    title: t.title,
    category: t.category,
    author: t.author,
    votes: String(t.votes),
    repliesCount: String(t.replies.length),
  }));
  store.upsertCmsCollection(forumCollection);

  const booksCollection = createMockCollection('wattpad-books', {
    sourceMode: 'local-db',
    tableName: 'wattpad_books',
    mockFallbackOnPreviewOnly: true,
  });
  booksCollection.items = WATTPAD_BOOKS.map((b) => ({
    slug: b.slug,
    title: b.title,
    author: b.author,
    genre: b.genre,
    status: b.status,
    reads: b.reads,
    votes: String(b.votes),
    chapters: String(b.chapters.length),
  }));
  store.upsertCmsCollection(booksCollection);

  // Helper to write a full built KaalonPage into KaalonStore via addPage + insertNode
  const applyPageTree = (built: KaalonPage, isStarterHome = false) => {
    let targetPage = store.getActivePage()!;
    if (!isStarterHome) {
      store.addPage(built.name, built.filename);
      targetPage = store.getActivePage()!;
    }
    const pageId = targetPage.id;
    const rootId = targetPage.root.id;
    for (const child of built.root.children) {
      store.insertNode(child, rootId);
    }
    store.applyProjectMutator((draft) => {
      const p = draft.pages.find((pg) => pg.id === pageId);
      if (p) {
        p.title = built.title;
        p.filename = built.filename;
        p.name = built.name;
        p.seo = built.seo;
        p.root.styles = built.root.styles;
      }
    });
  };

  applyPageTree(buildHomePage(digestIds), true);
  applyPageTree(buildStoryPage());
  applyPageTree(buildForumPage());
  applyPageTree(buildSerialsPage());
  applyPageTree(buildWritePage());
  applyPageTree(buildTopicsPage());
  applyPageTree(buildMembershipPage(billingIds));

  // Wire Visual Logic Stacks directly through KaalonStore
  const grpEditorial = store.addLogicGroup('Editorial Flows', 'Forms & Auth', '#1a8917');
  const stkDigest = store.addLogicStack(
    'Weekly Digest Subscription',
    'event-submit',
    { targetId: digestIds.formId },
    { groupId: grpEditorial, category: 'Forms & Auth', color: '#1a8917', boardX: 64, boardY: 96 }
  );
  store.insertLogicBlockAt(stkDigest, 'action-set-text', {
    targetId: digestIds.statusId,
    text: 'Subscribed! First issue arrives Sunday morning.',
  });
  store.insertLogicBlockAt(stkDigest, 'ui-show-custom-toast', {
    title: 'Weekly Digest',
    message: 'Subscribed to Folio Weekly Digest',
    tone: 'success',
  });

  const grpForum = store.addLogicGroup('Forum Flows', 'Interaction', '#2563eb');
  const stkNewThread = store.addLogicStack(
    'Open New Forum Thread Modal',
    'event-click',
    { targetId: 'folio-open-thread-dialog' },
    { groupId: grpForum, category: 'Interaction', color: '#2563eb', boardX: 528, boardY: 96 }
  );
  store.insertLogicBlockAt(stkNewThread, 'ui-open-custom-dialog', {
    targetId: 'folio-thread-modal',
    action: 'open',
  });

  const grpMembership = store.addLogicGroup('Membership Pricing', 'Commerce', '#059669');
  const stkBilling = store.addLogicStack(
    'Membership Billing Toggle',
    'event-click',
    { targetId: billingIds.toggleBtnId },
    { groupId: grpMembership, category: 'Commerce', color: '#059669', boardX: 992, boardY: 96 }
  );
  store.insertLogicBlockAt(stkBilling, 'ui-show-custom-toast', {
    title: 'Membership',
    message: 'Updated membership billing preview',
    tone: 'info',
  });

  store.applyProjectMutator((draft) => {
    draft.manifest.includeCodeGuides = true;
    draft.customCss = CUSTOM_CSS;
    draft.customJs = buildCustomJs();
    draft.files = {
      'favicon.svg': FAVICON_SVG,
      '_headers': `/*\n  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; frame-ancestors 'none'\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n\n/*.env*\n  X-Robots-Tag: noindex\n`,
    };
  });

  return store.getState().project;
}

function main() {
  const outDir = resolve(process.cwd(), 'sites/folio-medium');
  const project = buildFolioProject();

  const diags = validateProject(project);
  const errors = diags.filter((d) => d.severity === 'error');
  const warnings = diags.filter((d) => d.severity === 'warning');
  console.log(`Kaalon diagnostics: ${errors.length} error(s), ${warnings.length} warning(s)`);
  if (diags.length > 0) {
    console.log(JSON.stringify(diags, null, 2));
  }

  const securityFindings = scanProjectSecurity(project);
  const critHigh = securityFindings.filter((f) => f.severity === 'critical' || f.severity === 'high');
  console.log(`Security audit: ${securityFindings.length} finding(s) (${critHigh.length} critical/high)`);
  if (critHigh.length > 0) {
    console.log(JSON.stringify(critHigh, null, 2));
  }

  if (errors.length > 0 || critHigh.length > 0) {
    process.exit(1);
  }

  const compiledFiles = compileProjectToFiles(project);

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  for (const [relPath, content] of Object.entries(compiledFiles)) {
    const abs = resolve(outDir, relPath);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, content, 'utf8');
  }

  console.log(`Compiled ${Object.keys(compiledFiles).length} files to ${outDir}:`);
  for (const k of Object.keys(compiledFiles).sort()) {
    console.log(` - ${k}`);
  }
}

main();
