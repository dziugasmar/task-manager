# FlowBoard — Task Manager

A locally-hosted personal kanban task manager built with React + Vite. All data lives in `localStorage` — no backend, no auth, no network required.

## Running the app

```bash
# requires Node via nvm
export PATH="$HOME/.nvm/versions/node/v24.15.0/bin:$PATH"
npm install       # first time only
npm run dev       # opens at http://localhost:5173
npm run build     # production bundle → dist/
```

---

## Tech stack

| Concern | Library |
|---|---|
| UI framework | React 18 + Vite 8 |
| Drag and drop | `@dnd-kit/core` + `@dnd-kit/sortable` |
| Charts | `recharts` |
| Date utilities | `date-fns` |
| Persistence | `localStorage` via `useLocalStorage` hook |
| Typography | IBM Plex Sans (UI) + IBM Plex Mono (numerics/code) via Google Fonts |
| Styling | Single global CSS file with CSS custom properties (`src/index.css`) |

No CSS-in-JS, no Tailwind, no state management library. All state lives in `App.jsx` via `useState` / `useLocalStorage`.

---

## Architecture

```
App.jsx                  — root state, keyboard shortcuts, router between Board/Stats views
├── Sidebar.jsx          — board switcher, scratchpad textarea, dark mode toggle
├── TopBar.jsx           — board name, search, view switcher, notifications bell, tweaks, quick-add
├── FilterBar.jsx        — tag/priority/due-date filter chips + swimlane grouping selector
├── KanbanBoard.jsx      — DndContext wrapper; produces "live tasks" during drag for cross-column preview
│   └── Column.jsx       — single kanban column (useDroppable + SortableContext)
│       └── TaskCard.jsx — draggable card (useSortable); hover action bar
├── TaskDetail.jsx       — right-side drawer; full task edit form + activity log + GCal stub
├── StatsView.jsx        — recharts bar/pie/stacked-bar charts with date range selector
├── QuickAdd.jsx         — ⌘K command-palette modal with inline tag/priority/date parsing
├── NotificationsPanel.jsx — overdue + stuck-in-progress notifications dropdown
└── TweaksPanel.jsx      — card density, board layout variant, swimlane grouping, filter bar toggle
```

---

## Data model

Everything is stored in `localStorage` under these keys:

| Key | Shape |
|---|---|
| `fb-boards` | `Board[]` |
| `fb-tasks` | `Task[]` |
| `fb-active-board` | `string` (board id) |
| `fb-settings` | `Settings` |

### Board
```ts
{
  id: string;           // e.g. "board-1"
  name: string;
  wipLimits: {
    todo: number;       // warn when column exceeds this count
    inProgress: number;
    done: number;
  };
  scratchpad: string;   // per-board freeform notes
}
```

### Task
```ts
{
  id: string;           // e.g. "t1"
  boardId: string;
  title: string;
  description: string | null;   // markdown-ish freeform text
  status: 'todo' | 'inProgress' | 'done';
  priority: 'p0' | 'p1' | 'p2';
  tags: string[];       // values from ALL_TAGS in seedData.js
  dueDate: string | null;       // ISO date "yyyy-MM-dd"
  attachments: Attachment[];
  createdAt: string;    // ISO datetime
  updatedAt: string;    // ISO datetime; used for Done-column age and "stuck" detection
  activityLog: ActivityEntry[];
  gcalEventId?: string; // links to a fake FAKE_GCAL_EVENT for the demo
}
```

### Attachment
```ts
{ id: string; type: 'url'; url: string; title: string; }
```

### ActivityEntry
```ts
{
  id: string;
  type: 'created' | 'status_changed' | 'priority_changed' | 'tag_added' | 'attachment_added' | 'updated';
  description: string;
  timestamp: string;    // ISO datetime
}
```

### Settings
```ts
{
  darkMode: boolean;
  cardDensity: 'comfortable' | 'compact';
  showFilterBar: boolean;
  boardLayout: 'classic' | 'dense' | 'timeline';
  swimlaneGrouping: 'none' | 'priority' | 'tag';
}
```

---

## Drag and drop

Uses `@dnd-kit`. The architecture is:

- `DndContext` lives in `KanbanBoard.jsx` and handles the full drag lifecycle.
- Each `Column` registers itself as a `useDroppable` (the entire column div is the droppable target so there's always a large hit area, even on empty columns).
- Each `TaskCard` uses `useSortable` — this handles both within-column reordering and acts as a cross-column drop target.
- Collision detection uses `pointerWithin` first (exact pointer hit), falling back to `closestCenter` for near misses.
- **Live preview**: `KanbanBoard` tracks `activeId` + `overId` and derives `liveTasks` — a version of the task list where the dragged card's `status` is temporarily set to the target column. Columns receive `liveTasks`, so the card visually moves across columns during drag. The actual `status` mutation (which also writes the activity log) only fires on `dragEnd`.
- Within-column reordering uses `arrayMove` from `@dnd-kit/sortable` and calls `onTasksReorder` which rewrites the order in the `tasks` array.

---

## Design system

Defined entirely in `src/index.css` as CSS custom properties on `:root` (light) and `[data-theme="dark"]`.

### Colour tokens
```
--bg-primary / --bg-secondary / --bg-card / --bg-sidebar / --bg-hover / --bg-selected
--text-primary / --text-secondary / --text-tertiary / --text-muted
--border-subtle / --border-default / --border-strong
--accent        oklch(0.62 0.15 240)  — sky/cool blue
--p0            #dc2626  red    (critical)
--p1            #d97706  amber  (high)
--p2            #2563eb  blue   (normal)
```

### Tag colours
Defined in `src/data/seedData.js` as `TAG_META`:

| Tag | Colour |
|---|---|
| A/B Testing | teal `#0d9488` |
| Analysis | violet `#7c3aed` |
| Ad-hoc | orange `#ea580c` |
| Feature | blue `#2563eb` |
| Bug | red `#dc2626` |
| Documentation | slate `#6b7280` |
| Research | indigo `#4338ca` |
| Infrastructure | dark slate `#475569` |
| Data Pipeline | emerald `#059669` |
| Experiment | fuchsia `#a21caf` |

To add a new tag: add an entry to `TAG_META` in `seedData.js`. Everything else (filter chips, card pills, task detail toggles) picks it up automatically.

### Typography
- UI text: IBM Plex Sans (300/400/500/600/700)
- Numerics, dates, code: IBM Plex Mono (400/500)
- Base size: 14px

### Spacing / radius
- Card radius: `10px` (`--radius-md`)
- Modals / drawers: `14px` (`--radius-lg`)
- Shadows: `--shadow-sm` on cards, `--shadow-md` on hover, `--shadow-lg` on modals

---

## Features

### Kanban board
- Three columns: **To Do**, **In Progress**, **Done**
- Drag cards between columns and reorder within a column
- WIP limit badge (amber warning) when a column exceeds its configured limit
- Done column auto-collapses cards older than 7 days; "Show N older" toggle reveals them
- **Board layout variants** (via Tweaks panel):
  - `classic` — standard 300px columns
  - `dense` — 260px columns, smaller card padding/text
  - `timeline` — coloured top border per column (red/amber/green)

### Task cards
- Priority-coloured left border (P0=red, P1=amber, P2=blue)
- Tag pills with per-tag background/text colour
- Due date badge: green (future) → amber (≤2 days) → red (overdue/today)
- Paperclip icon with count when attachments exist
- Hover action bar: move left, move right, edit, delete

### Task detail drawer
- Slides in from the right; board stays visible behind it
- Inline edits: title, status, priority, due date, tags, description
- Attachments: paste a URL, saved with domain as title; click opens in new tab
- Google Calendar: shows "Connect" empty state; clicking Connect reveals a fake linked event (demo only — no real OAuth)
- Activity log: reverse-chronological timeline of all mutations with relative timestamps
- Delete task button at the bottom

### Filtering & search
- Filter bar: tag multi-select, priority multi-select, due date shortcuts (Overdue / Today / This week)
- Global search (TopBar): matches task title, description, and tags across the active board
- Filter bar can be hidden via `F` key or Tweaks panel toggle
- Swimlane grouping: None / Group by Priority / Group by Tag (via filter bar dropdown or Tweaks panel)

### Multiple boards
- Sidebar lists all boards with an active-task count badge
- Clicking "New board" opens a modal; new board gets default WIP limits
- Board name is editable inline in the TopBar
- Each board has its own scratchpad (sidebar bottom)

### Quick add (`⌘K`)
- Command-palette style modal
- Parses inline shortcuts: `#analysis` → tag, `!p0` → priority, `@today`/`@tomorrow`/`@friday`/`@monday` → due date
- Live preview bar shows parsed tags/priority/date before submitting
- Press `Enter` to add to To Do, `Esc` to close

### Stats view
- Switch via TopBar view switcher or `G` key
- Date range selector: Last 7 days / Last 30 days / All time
- Metrics: completed count, in-progress count, total tasks, avg cycle time, overdue count
- Bar chart: completions by day of week (Mon–Sun)
- Donut chart: tag distribution across all tasks
- Stacked bar chart: P0/P1/P2 breakdown per column
- Recharts tooltips with custom styled components

### Notifications
- Bell icon (TopBar) with red dot when alerts exist
- Alerts: overdue tasks, tasks due within 48h, tasks stuck in In Progress for ≥3 days
- Clicking a notification opens the task detail drawer

### Tweaks panel (settings)
Accessible via the gear icon in TopBar:
- Dark/light mode toggle (also available in sidebar footer)
- Show/hide filter bar
- Card density: Comfortable / Compact
- Board layout: Classic / Dense / Timeline
- Swimlane grouping: None / Priority / Tag

### Keyboard shortcuts
| Key | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Open Quick Add |
| `S` | Focus search input |
| `F` | Toggle filter bar |
| `B` | Switch to Board view |
| `G` | Switch to Stats view |
| `Esc` | Close drawer / modal / panel |
| `?` | Show keyboard shortcuts overlay |

---

## Seed data

`src/data/seedData.js` ships 27 realistic tasks across 3 boards designed for a data/product team context. Dates are computed relative to the current date via `date-fns` so overdue/soon states are always realistic regardless of when the app is first opened.

To reset to seed data, clear `localStorage`:
```js
// browser console
['fb-boards','fb-tasks','fb-active-board','fb-settings'].forEach(k => localStorage.removeItem(k))
// then refresh
```

---

## Adding features

### New tag
1. Add to `TAG_META` in `src/data/seedData.js` with `color`, `bg`, `border`, `darkBg` fields.
2. Done — filter chips, card pills, detail drawer toggles, and stats donut all read from `TAG_META` dynamically.

### New board layout variant
1. Add a CSS class `.board-layout-yourname` to `src/index.css` that styles `.column` and `.task-card` as needed.
2. Add the option to the `boardLayout` seg control in `TweaksPanel.jsx`.

### New task field
1. Add the field to the `Task` type comment above and to `INITIAL_TASKS` entries in `seedData.js`.
2. Render it in `TaskCard.jsx` (card compact view) and `TaskDetail.jsx` (drawer edit view).
3. If it should be filterable, add filter state in `App.jsx` and a chip in `FilterBar.jsx`.

### Replacing localStorage with a real backend
The single integration point is `src/hooks/useLocalStorage.js`. Replace the `useState` + `useEffect` pair with a hook that fetches/persists to an API, keeping the same `[value, setValue]` return signature. No component changes required.
