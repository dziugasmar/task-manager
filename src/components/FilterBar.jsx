import { ALL_TAGS, TAG_META } from '../data/seedData';

const DUE_FILTERS = [
  { id: 'overdue', label: 'Overdue' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
];

export default function FilterBar({ filters, onChange, swimlaneGrouping, onSwimlaneChange }) {
  const toggleTag = (tag) => {
    const next = filters.tags.includes(tag)
      ? filters.tags.filter(t => t !== tag)
      : [...filters.tags, tag];
    onChange({ ...filters, tags: next });
  };

  const togglePriority = (p) => {
    const next = filters.priorities.includes(p)
      ? filters.priorities.filter(x => x !== p)
      : [...filters.priorities, p];
    onChange({ ...filters, priorities: next });
  };

  const setDue = (id) => {
    onChange({ ...filters, dueFilter: filters.dueFilter === id ? null : id });
  };

  const hasFilters = filters.tags.length > 0 || filters.priorities.length > 0 || filters.dueFilter;

  return (
    <div className="filter-bar">
      <span className="filter-label">Filter</span>
      <div className="filter-sep" />

      {/* Tag filters */}
      {ALL_TAGS.slice(0, 6).map(tag => {
        const meta = TAG_META[tag];
        const active = filters.tags.includes(tag);
        return (
          <button
            key={tag}
            className={`filter-chip ${active ? 'active' : ''}`}
            onClick={() => toggleTag(tag)}
            style={active ? { borderColor: meta.color, color: meta.color, background: meta.bg } : {}}
          >
            <span className="chip-dot" style={{ background: meta.color }} />
            {tag}
          </button>
        );
      })}

      <div className="filter-sep" />

      {/* Priority filters */}
      {[{id:'p0',label:'P0'},{id:'p1',label:'P1'},{id:'p2',label:'P2'}].map(p => (
        <button
          key={p.id}
          className={`filter-chip ${filters.priorities.includes(p.id) ? 'active' : ''}`}
          onClick={() => togglePriority(p.id)}
        >
          {p.label}
        </button>
      ))}

      <div className="filter-sep" />

      {/* Due date filters */}
      {DUE_FILTERS.map(f => (
        <button
          key={f.id}
          className={`filter-chip ${filters.dueFilter === f.id ? 'active' : ''}`}
          onClick={() => setDue(f.id)}
        >
          {f.label}
        </button>
      ))}

      {hasFilters && (
        <button className="filter-clear" onClick={() => onChange({ tags: [], priorities: [], dueFilter: null })}>
          Clear all
        </button>
      )}

      <select
        className="swimlane-group-select"
        value={swimlaneGrouping}
        onChange={e => onSwimlaneChange(e.target.value)}
      >
        <option value="none">No grouping</option>
        <option value="priority">Group by priority</option>
        <option value="tag">Group by tag</option>
      </select>
    </div>
  );
}
