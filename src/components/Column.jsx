import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { subDays } from 'date-fns';
import TaskCard from './TaskCard';
import { TAG_META } from '../data/seedData';

const COL_NAMES = { todo: 'To Do', inProgress: 'In Progress', done: 'Done' };
const OLDER_THRESHOLD_DAYS = 7;

function groupTasks(tasks, groupBy) {
  if (groupBy === 'none') return [{ label: null, tasks }];
  if (groupBy === 'priority') {
    return ['p0', 'p1', 'p2']
      .map(p => ({ label: p.toUpperCase(), tasks: tasks.filter(t => t.priority === p) }))
      .filter(g => g.tasks.length > 0);
  }
  if (groupBy === 'tag') {
    const allTags = [...new Set(tasks.flatMap(t => t.tags.length > 0 ? t.tags : ['Untagged']))];
    return allTags
      .map(tag => ({
        label: tag,
        color: TAG_META[tag]?.color,
        tasks: tasks.filter(t => tag === 'Untagged' ? t.tags.length === 0 : t.tags.includes(tag)),
      }))
      .filter(g => g.tasks.length > 0);
  }
  return [{ label: null, tasks }];
}

export default function Column({ columnId, tasks, wipLimit, swimlaneGrouping, onTaskClick, onTaskMove, onTaskDelete, boardLayout, isDraggingActive }) {
  const [collapsed, setCollapsed] = useState(false);
  const [showOlder, setShowOlder] = useState(false);

  // Register the entire column div as the droppable target so there's always
  // a large hit area — even when the column is empty or collapsed.
  const { setNodeRef, isOver } = useDroppable({ id: columnId });

  const isDone = columnId === 'done';
  const cutoff = subDays(new Date(), OLDER_THRESHOLD_DAYS);

  let recentTasks = tasks;
  let olderTasks = [];
  if (isDone) {
    recentTasks = tasks.filter(t => new Date(t.updatedAt) >= cutoff);
    olderTasks = tasks.filter(t => new Date(t.updatedAt) < cutoff);
  }

  const wipExceeded = wipLimit && tasks.length > wipLimit;
  const groups = groupTasks(recentTasks, swimlaneGrouping);

  // Highlight column when a card is being dragged over it
  const highlight = isOver && isDraggingActive;

  return (
    // Apply setNodeRef to the outer column so the entire surface is droppable
    <div
      ref={setNodeRef}
      className={`column ${highlight ? 'over' : ''} ${boardLayout === 'dense' ? 'dense' : ''}`}
    >
      <div className="column-header">
        <span className="column-name">{COL_NAMES[columnId]}</span>
        <span className="column-count">{tasks.length}</span>
        {wipExceeded && <span className="column-wip-warn">WIP {tasks.length}/{wipLimit}</span>}
        <span className="column-spacer" />
        <button
          className="column-collapse-btn"
          onClick={() => setCollapsed(c => !c)}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed
            ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
            : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="18 15 12 9 6 15"/></svg>
          }
        </button>
      </div>

      {!collapsed && (
        <div className="column-body">
          <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>

            {recentTasks.length === 0 && olderTasks.length === 0 && (
              <div className="column-empty">
                {isDraggingActive ? 'Drop here' : 'No tasks'}
              </div>
            )}

            {groups.map(group => (
              <div key={group.label ?? '_all'}>
                {group.label && (
                  <div className="swimlane-header" style={group.color ? { color: group.color } : {}}>
                    {group.label}
                  </div>
                )}
                {group.tasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={onTaskClick}
                    onMove={onTaskMove}
                    onDelete={onTaskDelete}
                  />
                ))}
              </div>
            ))}

            {isDone && olderTasks.length > 0 && (
              <>
                <button className="older-toggle" onClick={() => setShowOlder(s => !s)}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    {showOlder
                      ? <polyline points="18 15 12 9 6 15"/>
                      : <polyline points="6 9 12 15 18 9"/>
                    }
                  </svg>
                  {showOlder ? 'Hide' : `Show ${olderTasks.length} older`}
                </button>
                {showOlder && olderTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={onTaskClick}
                    onMove={onTaskMove}
                    onDelete={onTaskDelete}
                  />
                ))}
              </>
            )}

          </SortableContext>
        </div>
      )}
    </div>
  );
}
