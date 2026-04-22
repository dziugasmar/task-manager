import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { differenceInCalendarDays, parseISO, isToday } from 'date-fns';
import { TAG_META } from '../data/seedData';

function dueDateClass(dateStr) {
  if (!dateStr) return null;
  const d = parseISO(dateStr);
  if (isToday(d)) return 'today';
  const diff = differenceInCalendarDays(d, new Date());
  if (diff < 0) return 'overdue';
  if (diff <= 2) return 'soon';
  return 'future';
}

function formatDue(dateStr) {
  if (!dateStr) return null;
  const d = parseISO(dateStr);
  if (isToday(d)) return 'Today';
  const diff = differenceInCalendarDays(d, new Date());
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff === 1) return 'Tomorrow';
  if (diff <= 7) return `${diff}d`;
  return dateStr.slice(5); // MM-DD
}

export default function TaskCard({ task, onClick, onMove, onDelete, isDragOverlay }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const dueClass = dueDateClass(task.dueDate);
  const dueLabel = formatDue(task.dueDate);

  const handleClick = (e) => {
    if (e.target.closest('.card-action-btn') || e.target.closest('.drag-handle')) return;
    onClick(task);
  };

  const columns = ['todo', 'inProgress', 'done'];
  const currentIdx = columns.indexOf(task.status);
  const canMoveNext = currentIdx < columns.length - 1;
  const canMovePrev = currentIdx > 0;
  const colLabels = ['To Do', 'In Progress', 'Done'];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`task-card priority-${task.priority} ${isDragging ? 'dragging' : ''} ${isDragOverlay ? 'drag-overlay' : ''}`}
      onClick={handleClick}
    >
      <span className="drag-handle" {...attributes} {...listeners}>
        <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor">
          <circle cx="2" cy="3" r="1.5"/><circle cx="8" cy="3" r="1.5"/>
          <circle cx="2" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/>
          <circle cx="2" cy="13" r="1.5"/><circle cx="8" cy="13" r="1.5"/>
        </svg>
      </span>

      <div className="card-title">{task.title}</div>

      {task.tags.length > 0 && (
        <div className="card-tags">
          {task.tags.map(tag => {
            const meta = TAG_META[tag] || { color: '#6b7280', bg: '#f9fafb' };
            return (
              <span key={tag} className="card-tag" style={{ color: meta.color, background: meta.bg }}>
                {tag}
              </span>
            );
          })}
        </div>
      )}

      <div className="card-meta">
        <span className={`priority-badge ${task.priority}`}>{task.priority.toUpperCase()}</span>
        {dueLabel && (
          <span className={`due-date-badge ${dueClass}`}>
            {dueClass === 'overdue' && '⚠ '}
            {dueClass === 'today' && '◎ '}
            {dueLabel}
          </span>
        )}
        {task.attachments?.length > 0 && (
          <span className="card-attach-icon">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
            </svg>
            {task.attachments.length}
          </span>
        )}
      </div>

      <div className="card-actions" onClick={e => e.stopPropagation()}>
        {canMovePrev && (
          <button className="card-action-btn" title={`Move to ${colLabels[currentIdx - 1]}`}
            onClick={() => onMove(task.id, columns[currentIdx - 1])}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
        )}
        {canMoveNext && (
          <button className="card-action-btn" title={`Move to ${colLabels[currentIdx + 1]}`}
            onClick={() => onMove(task.id, columns[currentIdx + 1])}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        )}
        <button className="card-action-btn" title="Edit" onClick={() => onClick(task)}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button className="card-action-btn danger" title="Delete" onClick={() => onDelete(task.id)}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
            <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
