import { differenceInCalendarDays, differenceInDays, parseISO, formatDistanceToNow } from 'date-fns';

export default function NotificationsPanel({ tasks, onTaskClick, onClose }) {
  const now = new Date();

  const overdue = tasks.filter(t => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < now);
  const dueSoon = tasks.filter(t => {
    if (t.status === 'done' || !t.dueDate) return false;
    const diff = differenceInCalendarDays(new Date(t.dueDate), now);
    return diff >= 0 && diff <= 2;
  });
  const stuck = tasks.filter(t => {
    if (t.status === 'done' || t.status === 'todo') return false;
    return differenceInDays(now, new Date(t.updatedAt)) >= 3;
  });

  const all = [
    ...overdue.map(t => ({ task: t, type: 'overdue', icon: '🔴', label: `Overdue by ${Math.abs(differenceInCalendarDays(new Date(t.dueDate), now))}d` })),
    ...dueSoon.map(t => ({ task: t, type: 'soon', icon: '🟡', label: `Due ${formatDistanceToNow(new Date(t.dueDate), { addSuffix: true })}` })),
    ...stuck.map(t => ({ task: t, type: 'stuck', icon: '⏸', label: `Stuck in progress for ${differenceInDays(now, new Date(t.updatedAt))}d` })),
  ];

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, zIndex: 149 }} onClick={onClose} />
      <div className="notif-panel">
        <div className="notif-header">
          Notifications {all.length > 0 && <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-tertiary)' }}>({all.length})</span>}
          <button className="notif-mark-read" onClick={onClose}>Dismiss</button>
        </div>
        <div className="notif-list">
          {all.length === 0 ? (
            <div className="notif-empty">All clear 🎉</div>
          ) : all.map(({ task, type, icon, label }) => (
            <div
              key={task.id + type}
              className={`notif-item notif-${type}`}
              onClick={() => { onTaskClick(task); onClose(); }}
            >
              <div className="notif-icon">{icon}</div>
              <div className="notif-content">
                <div className="notif-title">{task.title}</div>
                <div className="notif-sub">{label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
