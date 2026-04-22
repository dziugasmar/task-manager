import { useState, useMemo } from 'react';
import { DndContext, DragOverlay, pointerWithin, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import Column from './Column';
import TaskCard from './TaskCard';

const COLUMNS = ['todo', 'inProgress', 'done'];

export default function KanbanBoard({ tasks, wipLimits, swimlaneGrouping, boardLayout, onTaskClick, onTaskMove, onTaskDelete, onTasksReorder }) {
  const [activeId, setActiveId] = useState(null);
  const [overId, setOverId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // Resolve an id (column id or task id) to a column status string
  function findColumn(id) {
    if (!id) return null;
    if (COLUMNS.includes(id)) return id;
    return tasks.find(t => t.id === id)?.status ?? null;
  }

  // During drag: show a live preview of the dragged card in its target column
  // This is purely visual — the actual state update happens only on dragEnd
  const liveTasks = useMemo(() => {
    if (!activeId || !overId) return tasks;
    const activeTask = tasks.find(t => t.id === activeId);
    if (!activeTask) return tasks;
    const toCol = findColumn(overId);
    if (!toCol || toCol === activeTask.status) return tasks;
    return tasks.map(t => t.id === activeId ? { ...t, status: toCol } : t);
  }, [tasks, activeId, overId]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeTask = tasks.find(t => t.id === activeId) ?? null;

  function handleDragStart({ active }) {
    setActiveId(active.id);
    setOverId(null);
  }

  function handleDragOver({ over }) {
    setOverId(over?.id ?? null);
  }

  function handleDragEnd({ active, over }) {
    setActiveId(null);
    setOverId(null);
    if (!over) return;

    const fromCol = findColumn(active.id);
    const toCol = findColumn(over.id);
    if (!fromCol || !toCol) return;

    if (fromCol !== toCol) {
      // Cross-column: commit the move (adds activity log entry)
      onTaskMove(active.id, toCol);
    } else {
      // Same column: reorder
      const colTasks = tasks.filter(t => t.status === fromCol);
      const oldIdx = colTasks.findIndex(t => t.id === active.id);
      const newIdx = colTasks.findIndex(t => t.id === over.id);
      if (oldIdx !== -1 && newIdx !== -1 && oldIdx !== newIdx) {
        onTasksReorder(fromCol, arrayMove(colTasks, oldIdx, newIdx).map(t => t.id));
      }
    }
  }

  // Prefer exact pointer-within hit; fall back to closest-center for nearby misses
  const collisionDetection = (args) => {
    const pw = pointerWithin(args);
    if (pw.length > 0) return pw;
    return closestCenter(args);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className={`board-scroll board-layout-${boardLayout}`}>
        {COLUMNS.map(col => (
          <Column
            key={col}
            columnId={col}
            tasks={liveTasks.filter(t => t.status === col)}
            wipLimit={wipLimits?.[col]}
            swimlaneGrouping={swimlaneGrouping}
            boardLayout={boardLayout}
            onTaskClick={onTaskClick}
            onTaskMove={onTaskMove}
            onTaskDelete={onTaskDelete}
            isDraggingActive={activeId !== null}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={null}>
        {activeTask ? (
          <div className="drag-overlay">
            <TaskCard task={activeTask} onClick={() => {}} onMove={() => {}} onDelete={() => {}} isDragOverlay />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
