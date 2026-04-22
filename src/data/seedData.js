import { format, subDays, addDays, subHours, subMinutes } from 'date-fns';

const now = new Date();
const d = (offset) => format(offset >= 0 ? addDays(now, offset) : subDays(now, -offset), 'yyyy-MM-dd');
const ts = (hoursAgo) => subHours(now, hoursAgo).toISOString();

export const TAG_META = {
  'A/B Testing':    { color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', darkBg: '#0d2420' },
  'Analysis':       { color: '#7c3aed', bg: '#faf5ff', border: '#d8b4fe', darkBg: '#1a1030' },
  'Ad-hoc':         { color: '#ea580c', bg: '#fff7ed', border: '#fed7aa', darkBg: '#2d1508' },
  'Feature':        { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', darkBg: '#0a1628' },
  'Bug':            { color: '#dc2626', bg: '#fef2f2', border: '#fecaca', darkBg: '#2a0f0f' },
  'Documentation':  { color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb', darkBg: '#1c1917' },
  'Research':       { color: '#4338ca', bg: '#eef2ff', border: '#c7d2fe', darkBg: '#0f1230' },
  'Infrastructure': { color: '#475569', bg: '#f8fafc', border: '#cbd5e1', darkBg: '#151a24' },
  'Data Pipeline':  { color: '#059669', bg: '#ecfdf5', border: '#a7f3d0', darkBg: '#0a1f18' },
  'Experiment':     { color: '#a21caf', bg: '#fdf4ff', border: '#f0abfc', darkBg: '#1f0a24' },
};

export const ALL_TAGS = Object.keys(TAG_META);

export const INITIAL_BOARDS = [
  { id: 'board-1', name: 'Sprint 24', wipLimits: { todo: 10, inProgress: 5, done: 20 }, scratchpad: '## Sprint 24 Notes\n\n- Focus on checkout funnel improvements\n- Sync with mobile team on Thursday\n- Don\'t forget to update Confluence after A/B results' },
  { id: 'board-2', name: 'Q2 Analysis', wipLimits: { todo: 8, inProgress: 4, done: 15 }, scratchpad: '' },
  { id: 'board-3', name: 'Infrastructure', wipLimits: { todo: 6, inProgress: 3, done: 10 }, scratchpad: '## Infra tasks\n\n- Check Datadog alerts\n- Review cost report end of month' },
];

export const INITIAL_TASKS = [
  // ───────────────── SPRINT 24 ─────────────────
  // Todo
  {
    id: 't1', boardId: 'board-1', title: 'Set up A/B test for new checkout button',
    description: 'Configure the experiment in our feature flag system. Target 10% of buyers on mobile web. Primary metric: checkout conversion rate.',
    status: 'todo', priority: 'p0',
    tags: ['A/B Testing', 'Feature'],
    dueDate: d(2), attachments: [{ id: 'a1', type: 'url', url: 'https://linear.app/vinted/issue/VIN-2341', title: 'VIN-2341 Linear ticket' }],
    createdAt: ts(48), updatedAt: ts(12),
    activityLog: [
      { id: 'al1', type: 'created', description: 'Task created', timestamp: ts(48) },
      { id: 'al2', type: 'priority_changed', description: 'Priority set to P0', timestamp: ts(24) },
      { id: 'al3', type: 'tag_added', description: 'Tag added: A/B Testing', timestamp: ts(12) },
    ],
    gcalEventId: 'fake-gcal-1',
  },
  {
    id: 't2', boardId: 'board-1', title: 'Review seller onboarding funnel drop-off',
    description: 'Segment data by device type and country. Focus on step 3 → 4 drop-off which is 34% this week.',
    status: 'todo', priority: 'p1',
    tags: ['Analysis'],
    dueDate: d(4), attachments: [],
    createdAt: ts(30), updatedAt: ts(30),
    activityLog: [{ id: 'al4', type: 'created', description: 'Task created', timestamp: ts(30) }],
  },
  {
    id: 't3', boardId: 'board-1', title: 'Write spec for saved search notifications',
    description: null,
    status: 'todo', priority: 'p1',
    tags: ['Feature', 'Documentation'],
    dueDate: d(6), attachments: [{ id: 'a2', type: 'url', url: 'https://docs.google.com/document/d/xyz', title: 'Draft spec doc' }],
    createdAt: ts(20), updatedAt: ts(20),
    activityLog: [{ id: 'al5', type: 'created', description: 'Task created', timestamp: ts(20) }],
  },
  {
    id: 't4', boardId: 'board-1', title: 'Fix image upload failure on Safari 17',
    description: 'Reproduced on Safari 17.2+ on macOS. File reader API behaves differently. Check MDN compat.',
    status: 'todo', priority: 'p0',
    tags: ['Bug'],
    dueDate: d(1), attachments: [],
    createdAt: ts(8), updatedAt: ts(4),
    activityLog: [
      { id: 'al6', type: 'created', description: 'Task created', timestamp: ts(8) },
      { id: 'al7', type: 'tag_added', description: 'Tag added: Bug', timestamp: ts(4) },
    ],
  },
  {
    id: 't5', boardId: 'board-1', title: 'Stakeholder sync prep — Q2 metrics',
    description: null,
    status: 'todo', priority: 'p2',
    tags: ['Ad-hoc'],
    dueDate: d(3), attachments: [],
    createdAt: ts(5), updatedAt: ts(5),
    activityLog: [{ id: 'al8', type: 'created', description: 'Task created', timestamp: ts(5) }],
  },
  // In Progress
  {
    id: 't6', boardId: 'board-1', title: 'Implement buyer protection badge on listings',
    description: 'Add the new trust badge component to all listing cards. Design in Figma is ready. QA sign-off needed.',
    status: 'inProgress', priority: 'p1',
    tags: ['Feature'],
    dueDate: d(1), attachments: [{ id: 'a3', type: 'url', url: 'https://www.figma.com/file/abc123', title: 'Figma – Trust Badge' }],
    createdAt: ts(72), updatedAt: ts(6),
    activityLog: [
      { id: 'al9', type: 'created', description: 'Task created', timestamp: ts(72) },
      { id: 'al10', type: 'status_changed', description: 'Moved to In Progress', timestamp: ts(24) },
      { id: 'al11', type: 'attachment_added', description: 'Link added: Figma – Trust Badge', timestamp: ts(6) },
    ],
  },
  {
    id: 't7', boardId: 'board-1', title: 'Analyze impact of last week\'s price algorithm change',
    description: 'Pull GMV, listings created, and sell-through rate. Segment by category. Compare 7 days pre/post.',
    status: 'inProgress', priority: 'p0',
    tags: ['Analysis', 'Data Pipeline'],
    dueDate: d(-1), attachments: [],
    createdAt: ts(96), updatedAt: ts(2),
    activityLog: [
      { id: 'al12', type: 'created', description: 'Task created', timestamp: ts(96) },
      { id: 'al13', type: 'status_changed', description: 'Moved to In Progress', timestamp: ts(48) },
    ],
  },
  {
    id: 't8', boardId: 'board-1', title: 'Experiment: personalized home feed ranking',
    description: 'Variant: re-rank using collaborative filtering score. Control: current chronological feed.',
    status: 'inProgress', priority: 'p1',
    tags: ['A/B Testing', 'Experiment'],
    dueDate: d(5), attachments: [],
    createdAt: ts(120), updatedAt: ts(10),
    activityLog: [
      { id: 'al14', type: 'created', description: 'Task created', timestamp: ts(120) },
      { id: 'al15', type: 'status_changed', description: 'Moved to In Progress', timestamp: ts(72) },
    ],
  },
  {
    id: 't9', boardId: 'board-1', title: 'Refactor notification service to use queue',
    description: 'Current synchronous approach causes latency spikes. Switch to async queue with dead-letter support.',
    status: 'inProgress', priority: 'p2',
    tags: ['Infrastructure', 'Feature'],
    dueDate: d(8), attachments: [],
    createdAt: ts(60), updatedAt: ts(18),
    activityLog: [
      { id: 'al16', type: 'created', description: 'Task created', timestamp: ts(60) },
      { id: 'al17', type: 'status_changed', description: 'Moved to In Progress', timestamp: ts(36) },
    ],
  },
  {
    id: 't10', boardId: 'board-1', title: 'Ad-hoc: export buyer cohort data for Finance',
    description: null,
    status: 'inProgress', priority: 'p1',
    tags: ['Ad-hoc', 'Analysis'],
    dueDate: d(0), attachments: [],
    createdAt: ts(10), updatedAt: ts(3),
    activityLog: [
      { id: 'al18', type: 'created', description: 'Task created', timestamp: ts(10) },
      { id: 'al19', type: 'status_changed', description: 'Moved to In Progress', timestamp: ts(3) },
    ],
  },
  // Done (recent)
  {
    id: 't11', boardId: 'board-1', title: 'Update search ranking for promoted listings',
    description: null,
    status: 'done', priority: 'p1',
    tags: ['Feature'],
    dueDate: d(-2), attachments: [],
    createdAt: ts(168), updatedAt: ts(30),
    activityLog: [
      { id: 'al20', type: 'created', description: 'Task created', timestamp: ts(168) },
      { id: 'al21', type: 'status_changed', description: 'Moved to Done', timestamp: ts(30) },
    ],
  },
  {
    id: 't12', boardId: 'board-1', title: 'Fix broken pagination on category pages',
    description: null,
    status: 'done', priority: 'p0',
    tags: ['Bug'],
    dueDate: d(-3), attachments: [],
    createdAt: ts(200), updatedAt: ts(50),
    activityLog: [{ id: 'al22', type: 'created', description: 'Task created', timestamp: ts(200) }, { id: 'al23', type: 'status_changed', description: 'Moved to Done', timestamp: ts(50) }],
  },
  {
    id: 't13', boardId: 'board-1', title: 'Weekly metrics report — wk18',
    description: null,
    status: 'done', priority: 'p2',
    tags: ['Ad-hoc', 'Analysis'],
    dueDate: d(-4), attachments: [{ id: 'a4', type: 'url', url: 'https://docs.google.com/spreadsheets/d/wk18', title: 'Wk18 metrics sheet' }],
    createdAt: ts(220), updatedAt: ts(90),
    activityLog: [{ id: 'al24', type: 'created', description: 'Task created', timestamp: ts(220) }, { id: 'al25', type: 'status_changed', description: 'Moved to Done', timestamp: ts(90) }],
  },
  {
    id: 't14', boardId: 'board-1', title: 'Spike: evaluate Amplitude vs Mixpanel for retention analysis',
    description: null,
    status: 'done', priority: 'p2',
    tags: ['Research'],
    dueDate: d(-5), attachments: [],
    createdAt: ts(250), updatedAt: ts(130),
    activityLog: [{ id: 'al26', type: 'created', description: 'Task created', timestamp: ts(250) }, { id: 'al27', type: 'status_changed', description: 'Moved to Done', timestamp: ts(130) }],
  },
  // Done (older — should collapse)
  {
    id: 't15', boardId: 'board-1', title: 'Document data model for seller tiers',
    status: 'done', priority: 'p2',
    tags: ['Documentation'],
    dueDate: d(-9), attachments: [], description: null,
    createdAt: ts(400), updatedAt: ts(200),
    activityLog: [{ id: 'al28', type: 'created', description: 'Task created', timestamp: ts(400) }, { id: 'al29', type: 'status_changed', description: 'Moved to Done', timestamp: ts(200) }],
  },
  {
    id: 't16', boardId: 'board-1', title: 'Deprecate old reporting API v1',
    status: 'done', priority: 'p1',
    tags: ['Infrastructure'],
    dueDate: d(-10), attachments: [], description: null,
    createdAt: ts(450), updatedAt: ts(230),
    activityLog: [{ id: 'al30', type: 'created', description: 'Task created', timestamp: ts(450) }, { id: 'al31', type: 'status_changed', description: 'Moved to Done', timestamp: ts(230) }],
  },
  {
    id: 't17', boardId: 'board-1', title: 'Localization update — FR strings for checkout',
    status: 'done', priority: 'p2',
    tags: ['Ad-hoc'],
    dueDate: d(-12), attachments: [], description: null,
    createdAt: ts(500), updatedAt: ts(280),
    activityLog: [{ id: 'al32', type: 'created', description: 'Task created', timestamp: ts(500) }, { id: 'al33', type: 'status_changed', description: 'Moved to Done', timestamp: ts(280) }],
  },
  {
    id: 't18', boardId: 'board-1', title: 'Run post-mortem on search outage',
    status: 'done', priority: 'p0',
    tags: ['Ad-hoc', 'Documentation'],
    dueDate: d(-14), attachments: [], description: null,
    createdAt: ts(550), updatedAt: ts(320),
    activityLog: [{ id: 'al34', type: 'created', description: 'Task created', timestamp: ts(550) }, { id: 'al35', type: 'status_changed', description: 'Moved to Done', timestamp: ts(320) }],
  },

  // ───────────────── Q2 ANALYSIS ─────────────────
  {
    id: 't19', boardId: 'board-2', title: 'Retention cohort analysis — March buyers',
    description: 'Compare day-7, day-30, day-90 retention across acquisition channels.',
    status: 'todo', priority: 'p1',
    tags: ['Analysis', 'Research'],
    dueDate: d(7), attachments: [], createdAt: ts(40), updatedAt: ts(40),
    activityLog: [{ id: 'al36', type: 'created', description: 'Task created', timestamp: ts(40) }],
  },
  {
    id: 't20', boardId: 'board-2', title: 'Build seller GMV dashboard in Looker',
    description: null,
    status: 'todo', priority: 'p2',
    tags: ['Data Pipeline', 'Analysis'],
    dueDate: d(14), attachments: [], createdAt: ts(25), updatedAt: ts(25),
    activityLog: [{ id: 'al37', type: 'created', description: 'Task created', timestamp: ts(25) }],
  },
  {
    id: 't21', boardId: 'board-2', title: 'Cross-market price sensitivity research',
    description: 'Focus on FR, DE, NL markets. How does listing price elasticity differ?',
    status: 'inProgress', priority: 'p1',
    tags: ['Research', 'Analysis'],
    dueDate: d(10), attachments: [], createdAt: ts(80), updatedAt: ts(15),
    activityLog: [
      { id: 'al38', type: 'created', description: 'Task created', timestamp: ts(80) },
      { id: 'al39', type: 'status_changed', description: 'Moved to In Progress', timestamp: ts(40) },
    ],
  },
  {
    id: 't22', boardId: 'board-2', title: 'Q1 year-on-year report',
    description: null,
    status: 'done', priority: 'p0',
    tags: ['Analysis', 'Documentation'],
    dueDate: d(-5), attachments: [{ id: 'a5', type: 'url', url: 'https://docs.google.com/presentation/d/q1-report', title: 'Q1 YoY Slides' }],
    createdAt: ts(300), updatedAt: ts(100),
    activityLog: [{ id: 'al40', type: 'created', description: 'Task created', timestamp: ts(300) }, { id: 'al41', type: 'status_changed', description: 'Moved to Done', timestamp: ts(100) }],
  },
  {
    id: 't23', boardId: 'board-2', title: 'Funnel drop-off heat map for mobile app',
    description: null,
    status: 'done', priority: 'p1',
    tags: ['Analysis', 'A/B Testing'],
    dueDate: d(-8), attachments: [], createdAt: ts(350), updatedAt: ts(150),
    activityLog: [{ id: 'al42', type: 'created', description: 'Task created', timestamp: ts(350) }, { id: 'al43', type: 'status_changed', description: 'Moved to Done', timestamp: ts(150) }],
  },

  // ───────────────── INFRASTRUCTURE ─────────────────
  {
    id: 't24', boardId: 'board-3', title: 'Migrate ElasticSearch cluster to v8',
    description: 'Check API breaking changes. Plan zero-downtime migration with blue/green.',
    status: 'todo', priority: 'p1',
    tags: ['Infrastructure'],
    dueDate: d(20), attachments: [], createdAt: ts(30), updatedAt: ts(30),
    activityLog: [{ id: 'al44', type: 'created', description: 'Task created', timestamp: ts(30) }],
  },
  {
    id: 't25', boardId: 'board-3', title: 'Set up Datadog SLO dashboards for core services',
    description: null,
    status: 'inProgress', priority: 'p1',
    tags: ['Infrastructure', 'Documentation'],
    dueDate: d(5), attachments: [], createdAt: ts(90), updatedAt: ts(20),
    activityLog: [
      { id: 'al45', type: 'created', description: 'Task created', timestamp: ts(90) },
      { id: 'al46', type: 'status_changed', description: 'Moved to In Progress', timestamp: ts(48) },
    ],
  },
  {
    id: 't26', boardId: 'board-3', title: 'Reduce AWS spend — right-size EC2 instances',
    description: 'Use Cost Explorer + Compute Optimizer recommendations.',
    status: 'todo', priority: 'p2',
    tags: ['Infrastructure', 'Ad-hoc'],
    dueDate: d(15), attachments: [], createdAt: ts(15), updatedAt: ts(15),
    activityLog: [{ id: 'al47', type: 'created', description: 'Task created', timestamp: ts(15) }],
  },
  {
    id: 't27', boardId: 'board-3', title: 'Upgrade Python runtime to 3.12 in CI',
    description: null,
    status: 'done', priority: 'p2',
    tags: ['Infrastructure', 'Data Pipeline'],
    dueDate: d(-6), attachments: [], createdAt: ts(200), updatedAt: ts(80),
    activityLog: [{ id: 'al48', type: 'created', description: 'Task created', timestamp: ts(200) }, { id: 'al49', type: 'status_changed', description: 'Moved to Done', timestamp: ts(80) }],
  },
];

export const FAKE_GCAL_EVENT = {
  id: 'fake-gcal-1',
  title: 'A/B Test Review — Checkout Button',
  start: addDays(now, 2).toISOString(),
  end: addDays(now, 2).toISOString(),
  calendar: 'Work',
};
