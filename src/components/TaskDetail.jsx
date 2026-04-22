import { useState, useEffect } from 'react';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { ALL_TAGS, TAG_META, FAKE_GCAL_EVENT } from '../data/seedData';

function ActivityIcon({ type }) {
  const icons = {
    created: '✦',
    status_changed: '→',
    priority_changed: '◉',
    tag_added: '⊕',
    attachment_added: '⊘',
    updated: '✎',
  };
  return <span style={{ fontSize: 12 }}>{icons[type] || '·'}</span>;
}

export default function TaskDetail({ task, onClose, onUpdate, onDelete }) {
  const [title, setTitle] = useState(task.title);
  const [status, setStatus] = useState(task.status);
  const [priority, setPriority] = useState(task.priority);
  const [tags, setTags] = useState(task.tags);
  const [dueDate, setDueDate] = useState(task.dueDate || '');
  const [description, setDescription] = useState(task.description || '');
  const [attachments, setAttachments] = useState(task.attachments || []);
  const [newUrl, setNewUrl] = useState('');
  const [gcalConnected, setGcalConnected] = useState(false);
  const [showActivity, setShowActivity] = useState(true);

  // Flush changes upward on blur/change
  useEffect(() => {
    const updated = { ...task, title, status, priority, tags, dueDate: dueDate || null, description: description || null, attachments };
    // Debounce-free: just keep in sync via explicit save
    // We'll auto-save on every meaningful change
  }, [title, status, priority, tags, dueDate, description, attachments]);

  const save = (patch = {}) => {
    const activityEntries = [];
    if (patch.status && patch.status !== task.status) {
      activityEntries.push({ id: `al-${Date.now()}`, type: 'status_changed', description: `Moved to ${patch.status === 'todo' ? 'To Do' : patch.status === 'inProgress' ? 'In Progress' : 'Done'}`, timestamp: new Date().toISOString() });
    }
    if (patch.priority && patch.priority !== task.priority) {
      activityEntries.push({ id: `al-${Date.now()+1}`, type: 'priority_changed', description: `Priority changed to ${(patch.priority||priority).toUpperCase()}`, timestamp: new Date().toISOString() });
    }
    const newLog = [...(task.activityLog || []), ...activityEntries];
    onUpdate({
      ...task,
      title,
      status,
      priority,
      tags,
      dueDate: dueDate || null,
      description: description || null,
      attachments,
      updatedAt: new Date().toISOString(),
      activityLog: newLog,
      ...patch,
    });
  };

  const toggleTag = (tag) => {
    const next = tags.includes(tag) ? tags.filter(t => t !== tag) : [...tags, tag];
    setTags(next);
    onUpdate({ ...task, tags: next, updatedAt: new Date().toISOString() });
  };

  const handleStatusChange = (e) => {
    const next = e.target.value;
    setStatus(next);
    save({ status: next });
  };

  const handlePriorityChange = (p) => {
    setPriority(p);
    save({ priority: p });
  };

  const addAttachment = () => {
    if (!newUrl.trim()) return;
    let url = newUrl.trim();
    if (!url.startsWith('http')) url = 'https://' + url;
    const item = { id: `a-${Date.now()}`, type: 'url', url, title: url.replace(/^https?:\/\//, '').split('/')[0] };
    const next = [...attachments, item];
    setAttachments(next);
    setNewUrl('');
    const log = [...(task.activityLog || []), { id: `al-${Date.now()}`, type: 'attachment_added', description: `Link added: ${item.title}`, timestamp: new Date().toISOString() }];
    onUpdate({ ...task, attachments: next, activityLog: log, updatedAt: new Date().toISOString() });
  };

  const removeAttachment = (id) => {
    const next = attachments.filter(a => a.id !== id);
    setAttachments(next);
    onUpdate({ ...task, attachments: next, updatedAt: new Date().toISOString() });
  };

  const hasGcalEvent = task.gcalEventId && gcalConnected;
  const gcalEvent = task.gcalEventId ? FAKE_GCAL_EVENT : null;

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-header">
          <textarea
            className="drawer-title-input"
            value={title}
            rows={1}
            onChange={e => setTitle(e.target.value)}
            onBlur={() => save()}
          />
          <button className="drawer-close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          {/* Status */}
          <div className="drawer-row">
            <span className="drawer-row-label">Status</span>
            <select className="status-select" value={status} onChange={handleStatusChange}>
              <option value="todo">To Do</option>
              <option value="inProgress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          {/* Priority */}
          <div className="drawer-row">
            <span className="drawer-row-label">Priority</span>
            <div className="priority-seg">
              {['p0','p1','p2'].map(p => (
                <button key={p}
                  className={`priority-seg-btn ${priority === p ? `active-${p}` : ''}`}
                  onClick={() => handlePriorityChange(p)}>
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div className="drawer-row">
            <span className="drawer-row-label">Due date</span>
            <input type="date" className="date-input"
              value={dueDate}
              onChange={e => { setDueDate(e.target.value); save({ dueDate: e.target.value || null }); }}
            />
          </div>

          {/* Tags */}
          <div className="drawer-row" style={{ alignItems: 'flex-start' }}>
            <span className="drawer-row-label">Tags</span>
            <div className="tag-multi">
              {ALL_TAGS.map(tag => {
                const meta = TAG_META[tag];
                const active = tags.includes(tag);
                return (
                  <button key={tag} className={`tag-toggle ${active ? 'active' : ''}`}
                    style={active ? { color: meta.color, borderColor: meta.color, background: meta.bg } : {}}
                    onClick={() => toggleTag(tag)}>
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="drawer-divider" />

          {/* Description */}
          <div>
            <div className="drawer-section-title">Description</div>
            <textarea
              className="desc-textarea"
              placeholder="Add a description… (markdown supported)"
              value={description}
              rows={4}
              onChange={e => setDescription(e.target.value)}
              onBlur={() => save()}
            />
          </div>

          {/* Attachments */}
          <div>
            <div className="drawer-section-title">Attachments & Links</div>
            <div className="attachments-list">
              {attachments.map(a => (
                <div key={a.id} className="attachment-item">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-tertiary)', flexShrink: 0 }}>
                    <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
                  </svg>
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className="attachment-link">{a.title || a.url}</a>
                  <button className="attachment-remove" onClick={() => removeAttachment(a.id)}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>
              ))}
              <div className="add-attachment-input">
                <input
                  type="text"
                  placeholder="Paste a URL…"
                  value={newUrl}
                  onChange={e => setNewUrl(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addAttachment()}
                />
                <button className="btn-sm btn-primary" onClick={addAttachment}>Add</button>
              </div>
            </div>
          </div>

          <div className="drawer-divider" />

          {/* Google Calendar */}
          <div>
            <div className="drawer-section-title">Google Calendar</div>
            {!gcalConnected ? (
              <div className="gcal-connect">
                <span style={{ fontSize: 22 }}>📅</span>
                <p>Connect Google Calendar to see events linked to this task</p>
                <button className="btn-sm btn-ghost" onClick={() => setGcalConnected(true)}>
                  Connect Calendar
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {gcalEvent ? (
                  <div className="gcal-event">
                    <div className="gcal-event-dot" />
                    <div className="gcal-event-info">
                      <div className="gcal-event-title">{gcalEvent.title}</div>
                      <div className="gcal-event-time">{format(new Date(gcalEvent.start), 'MMM d, h:mm a')} · {gcalEvent.calendar}</div>
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize: 12.5, color: 'var(--text-tertiary)' }}>No calendar events on this due date.</p>
                )}
              </div>
            )}
          </div>

          <div className="drawer-divider" />

          {/* Activity Log */}
          <div>
            <div className="drawer-section-title">
              Activity
              <button className="collapse-toggle-btn" onClick={() => setShowActivity(s => !s)}>
                {showActivity ? 'Hide' : 'Show'}
              </button>
            </div>
            {showActivity && (
              <div className="activity-log">
                {[...(task.activityLog || [])].reverse().map(entry => (
                  <div key={entry.id} className="activity-entry">
                    <div className="activity-dot" />
                    <div className="activity-text">
                      <ActivityIcon type={entry.type} /> {entry.description}
                    </div>
                    <div className="activity-time">
                      {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Keyboard hints */}
          <div style={{ padding: '8px 0 4px', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {[['Esc','Close'],['→','Move forward'],['←','Move back']].map(([k,d]) => (
              <span key={k} style={{ fontSize: 11, color: 'var(--text-muted)', display:'flex', gap:4, alignItems:'center' }}>
                <kbd>{k}</kbd> {d}
              </span>
            ))}
          </div>

          {/* Delete */}
          <button className="btn-sm btn-ghost" style={{ color: 'var(--danger)', borderColor: 'var(--p0-border)' }}
            onClick={() => { onDelete(task.id); onClose(); }}>
            Delete task
          </button>
        </div>
      </div>
    </>
  );
}
