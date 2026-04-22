import { useState, useRef, useEffect } from 'react';
import { TAG_META } from '../data/seedData';

function parseInput(raw) {
  let title = raw;
  let tags = [];
  let priority = 'p2';
  let dueDate = null;

  // Extract #tags
  const tagMatches = raw.match(/#[\w/]+/g) || [];
  tagMatches.forEach(m => {
    const tag = m.slice(1);
    const match = Object.keys(TAG_META).find(t => t.toLowerCase().replace(/\s/g,'') === tag.toLowerCase());
    if (match) tags.push(match);
  });
  title = title.replace(/#[\w/]+/g, '').trim();

  // Extract !priority
  const priMatch = raw.match(/!(p0|p1|p2)/i);
  if (priMatch) {
    priority = priMatch[1].toLowerCase();
    title = title.replace(/!(p0|p1|p2)/i, '').trim();
  }

  // Extract @date shortcuts
  const today = new Date();
  if (/@today/i.test(raw)) {
    dueDate = today.toISOString().slice(0,10);
    title = title.replace(/@today/i, '').trim();
  } else if (/@tomorrow/i.test(raw)) {
    const t = new Date(today); t.setDate(t.getDate() + 1);
    dueDate = t.toISOString().slice(0,10);
    title = title.replace(/@tomorrow/i, '').trim();
  } else if (/@friday/i.test(raw)) {
    const t = new Date(today);
    const day = t.getDay();
    const diff = (5 - day + 7) % 7 || 7;
    t.setDate(t.getDate() + diff);
    dueDate = t.toISOString().slice(0,10);
    title = title.replace(/@friday/i, '').trim();
  } else if (/@monday/i.test(raw)) {
    const t = new Date(today);
    const day = t.getDay();
    const diff = (1 - day + 7) % 7 || 7;
    t.setDate(t.getDate() + diff);
    dueDate = t.toISOString().slice(0,10);
    title = title.replace(/@monday/i, '').trim();
  }

  // Clean up extra spaces
  title = title.replace(/\s{2,}/g, ' ').trim();

  return { title, tags, priority, dueDate };
}

export default function QuickAdd({ boardId, onAdd, onClose }) {
  const [raw, setRaw] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const parsed = parseInput(raw);

  const handleSubmit = () => {
    if (!parsed.title.trim()) return;
    const now = new Date().toISOString();
    onAdd({
      id: `t-${Date.now()}`,
      boardId,
      title: parsed.title,
      description: null,
      status: 'todo',
      priority: parsed.priority,
      tags: parsed.tags,
      dueDate: parsed.dueDate,
      attachments: [],
      createdAt: now,
      updatedAt: now,
      activityLog: [{ id: `al-${Date.now()}`, type: 'created', description: 'Task created via Quick Add', timestamp: now }],
    });
    onClose();
  };

  return (
    <div className="quick-add-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="quick-add-modal">
        <input
          ref={inputRef}
          className="quick-add-input"
          placeholder="Task title… #tag !p1 @tomorrow"
          value={raw}
          onChange={e => setRaw(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') handleSubmit();
            if (e.key === 'Escape') onClose();
          }}
        />
        <div className="quick-add-hints">
          <span className="quick-hint"><kbd>#analysis</kbd> add tag</span>
          <span className="quick-hint"><kbd>!p0</kbd> set priority</span>
          <span className="quick-hint"><kbd>@today</kbd> due today</span>
          <span className="quick-hint"><kbd>@friday</kbd> due Friday</span>
          <span className="quick-hint"><kbd>Enter</kbd> add</span>
          <span className="quick-hint"><kbd>Esc</kbd> close</span>
        </div>
        {(parsed.title || parsed.tags.length > 0) && (
          <div className="quick-add-preview">
            <span className={`priority-badge ${parsed.priority}`} style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>
              {parsed.priority.toUpperCase()}
            </span>
            {parsed.tags.map(tag => {
              const meta = TAG_META[tag];
              return <span key={tag} className="quick-preview-tag" style={{ color: meta.color, background: meta.bg }}>{tag}</span>;
            })}
            {parsed.dueDate && (
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                📅 {parsed.dueDate}
              </span>
            )}
            {parsed.title && (
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {parsed.title}
              </span>
            )}
            <button className="quick-add-submit" onClick={handleSubmit} disabled={!parsed.title.trim()}>
              Add task ↵
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
