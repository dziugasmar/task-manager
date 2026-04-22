import { useState, useEffect, useCallback } from 'react';
import { differenceInCalendarDays } from 'date-fns';
import { useLocalStorage } from './hooks/useLocalStorage';
import { INITIAL_BOARDS, INITIAL_TASKS } from './data/seedData';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import FilterBar from './components/FilterBar';
import KanbanBoard from './components/KanbanBoard';
import TaskDetail from './components/TaskDetail';
import StatsView from './components/StatsView';
import CalendarView from './components/CalendarView';
import QuickAdd from './components/QuickAdd';
import NotificationsPanel from './components/NotificationsPanel';
import TweaksPanel from './components/TweaksPanel';

function NewBoardModal({ onConfirm, onClose }) {
  const [name, setName] = useState('');
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">New Board</div>
        <input
          autoFocus
          placeholder="Board name…"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && name.trim()) onConfirm(name.trim()); if (e.key === 'Escape') onClose(); }}
        />
        <div className="modal-actions">
          <button className="btn-sm btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-sm btn-primary" onClick={() => name.trim() && onConfirm(name.trim())}>Create</button>
        </div>
      </div>
    </div>
  );
}

function KbdHelp({ onClose }) {
  return (
    <div className="kbd-help-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="kbd-help-modal">
        <div className="kbd-help-header">
          Keyboard Shortcuts
          <button className="drawer-close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div className="kbd-help-list">
          {[
            ['⌘ K', 'Quick add task'],
            ['S', 'Focus search'],
            ['F', 'Toggle filter bar'],
            ['B', 'Board view'],
            ['G', 'Stats view'],
            ['Esc', 'Close panel / modal'],
            ['?', 'Show this help'],
          ].map(([k, d]) => (
            <div key={k} className="kbd-row">
              <span className="kbd-desc">{d}</span>
              <div className="kbd-keys">{k.split(' ').map(key => <kbd key={key}>{key}</kbd>)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [boards, setBoards] = useLocalStorage('fb-boards', INITIAL_BOARDS);
  const [tasks, setTasks] = useLocalStorage('fb-tasks', INITIAL_TASKS);
  const [activeBoardId, setActiveBoardId] = useLocalStorage('fb-active-board', INITIAL_BOARDS[0].id);

  const [settings, setSettings] = useLocalStorage('fb-settings', {
    darkMode: false,
    cardDensity: 'comfortable',
    showFilterBar: true,
    boardLayout: 'classic',
    swimlaneGrouping: 'none',
  });

  const [view, setView] = useState('board');
  const [selectedTask, setSelectedTask] = useState(null);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTweaks, setShowTweaks] = useState(false);
  const [showKbdHelp, setShowKbdHelp] = useState(false);
  const [showNewBoard, setShowNewBoard] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({ tags: [], priorities: [], dueFilter: null });

  // Apply dark mode
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.darkMode ? 'dark' : 'light');
  }, [settings.darkMode]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      const key = e.key;
      const meta = e.metaKey || e.ctrlKey;

      if (key === 'Escape') {
        if (showKbdHelp) { setShowKbdHelp(false); return; }
        if (showQuickAdd) { setShowQuickAdd(false); return; }
        if (showNotifications) { setShowNotifications(false); return; }
        if (showTweaks) { setShowTweaks(false); return; }
        if (selectedTask) { setSelectedTask(null); return; }
      }
      if (meta && (key === 'k' || key === 'K')) {
        e.preventDefault();
        setShowQuickAdd(true);
        return;
      }
      if (inInput) return;
      if (key === '?') { setShowKbdHelp(h => !h); return; }
      if (key === 's' || key === 'S') { document.querySelector('.search-input')?.focus(); return; }
      if (key === 'f' || key === 'F') { setSettings(s => ({ ...s, showFilterBar: !s.showFilterBar })); return; }
      if (key === 'b' || key === 'B') { setView('board'); return; }
      if (key === 'g' || key === 'G') { setView('stats'); return; }
      if (key === 'c' || key === 'C') { setView('calendar'); return; }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showKbdHelp, showQuickAdd, showNotifications, showTweaks, selectedTask, settings]);

  const activeBoard = boards.find(b => b.id === activeBoardId) || boards[0];
  const boardTasks = tasks.filter(t => t.boardId === activeBoardId);

  const filteredTasks = boardTasks.filter(task => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!task.title.toLowerCase().includes(q) &&
          !(task.description || '').toLowerCase().includes(q) &&
          !task.tags.some(t => t.toLowerCase().includes(q))) return false;
    }
    if (filters.tags.length > 0 && !filters.tags.some(tag => task.tags.includes(tag))) return false;
    if (filters.priorities.length > 0 && !filters.priorities.includes(task.priority)) return false;
    if (filters.dueFilter) {
      if (!task.dueDate) return false;
      const diff = differenceInCalendarDays(new Date(task.dueDate), new Date());
      if (filters.dueFilter === 'overdue' && diff >= 0) return false;
      if (filters.dueFilter === 'today' && diff !== 0) return false;
      if (filters.dueFilter === 'week' && (diff < 0 || diff > 7)) return false;
    }
    return true;
  });

  const notifCount = boardTasks.filter(t => {
    if (t.status === 'done') return false;
    if (t.dueDate && new Date(t.dueDate) < new Date()) return true;
    if (t.status === 'inProgress' && differenceInCalendarDays(new Date(), new Date(t.updatedAt)) >= 3) return true;
    return false;
  }).length;

  const handleTaskMove = useCallback((taskId, newStatus) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const log = [...(t.activityLog || []), {
        id: `al-${Date.now()}`,
        type: 'status_changed',
        description: `Moved to ${newStatus === 'todo' ? 'To Do' : newStatus === 'inProgress' ? 'In Progress' : 'Done'}`,
        timestamp: new Date().toISOString(),
      }];
      return { ...t, status: newStatus, updatedAt: new Date().toISOString(), activityLog: log };
    }));
  }, []);

  const handleTasksReorder = useCallback((status, orderedIds) => {
    setTasks(prev => {
      const colTasks = orderedIds.map(id => prev.find(t => t.id === id)).filter(Boolean);
      const others = prev.filter(t => !(t.status === status && t.boardId === activeBoardId));
      return [...others, ...colTasks];
    });
  }, [activeBoardId]);

  const handleTaskUpdate = useCallback((updated) => {
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
    if (selectedTask?.id === updated.id) setSelectedTask(updated);
  }, [selectedTask]);

  const handleTaskDelete = useCallback((taskId) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    if (selectedTask?.id === taskId) setSelectedTask(null);
  }, [selectedTask]);

  const handleAddTask = useCallback((task) => {
    setTasks(prev => [...prev, task]);
  }, []);

  const handleNewBoard = (name) => {
    const b = { id: `board-${Date.now()}`, name, wipLimits: { todo: 10, inProgress: 5, done: 20 }, scratchpad: '' };
    setBoards(prev => [...prev, b]);
    setActiveBoardId(b.id);
    setShowNewBoard(false);
  };

  const handleDeleteBoard = (boardId) => {
    const remaining = boards.filter(b => b.id !== boardId);
    if (remaining.length === 0) return; // shouldn't happen; button hidden when only one board
    setBoards(remaining);
    setTasks(prev => prev.filter(t => t.boardId !== boardId));
    if (activeBoardId === boardId) setActiveBoardId(remaining[0].id);
  };

  return (
    <div className="app-shell">
      <Sidebar
        boards={boards}
        activeBoardId={activeBoardId}
        tasks={tasks}
        onBoardSelect={setActiveBoardId}
        onNewBoard={() => setShowNewBoard(true)}
        onDeleteBoard={handleDeleteBoard}
        scratchpad={activeBoard?.scratchpad || ''}
        onScratchpadChange={(val) => setBoards(prev => prev.map(b => b.id === activeBoardId ? { ...b, scratchpad: val } : b))}
        darkMode={settings.darkMode}
        onToggleDark={() => setSettings(s => ({ ...s, darkMode: !s.darkMode }))}
      />

      <div className="main-area">
        <TopBar
          boardName={activeBoard?.name || ''}
          onBoardNameChange={(name) => setBoards(prev => prev.map(b => b.id === activeBoardId ? { ...b, name } : b))}
          view={view}
          onViewChange={setView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifCount={notifCount}
          onNotifClick={() => { setShowNotifications(n => !n); setShowTweaks(false); }}
          onQuickAdd={() => setShowQuickAdd(true)}
          onTweaksClick={() => { setShowTweaks(t => !t); setShowNotifications(false); }}
        />

        {settings.showFilterBar && view === 'board' && (
          <FilterBar
            filters={filters}
            onChange={setFilters}
            swimlaneGrouping={settings.swimlaneGrouping}
            onSwimlaneChange={sg => setSettings(s => ({ ...s, swimlaneGrouping: sg }))}
          />
        )}

        {view === 'board' && (
          <div className="board-container">
            <KanbanBoard
              tasks={filteredTasks}
              wipLimits={activeBoard?.wipLimits}
              swimlaneGrouping={settings.swimlaneGrouping}
              boardLayout={settings.boardLayout}
              onTaskClick={setSelectedTask}
              onTaskMove={handleTaskMove}
              onTaskDelete={handleTaskDelete}
              onTasksReorder={handleTasksReorder}
            />
          </div>
        )}
        {view === 'stats' && <StatsView tasks={boardTasks} />}
        {view === 'calendar' && (
          <CalendarView tasks={tasks} onTaskClick={setSelectedTask} />
        )}
      </div>

      {selectedTask && (
        <TaskDetail
          key={selectedTask.id}
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleTaskUpdate}
          onDelete={handleTaskDelete}
        />
      )}

      {showQuickAdd && (
        <QuickAdd boardId={activeBoardId} onAdd={handleAddTask} onClose={() => setShowQuickAdd(false)} />
      )}

      {showNotifications && (
        <NotificationsPanel
          tasks={boardTasks}
          onTaskClick={(t) => { setSelectedTask(t); setShowNotifications(false); }}
          onClose={() => setShowNotifications(false)}
        />
      )}

      {showTweaks && (
        <TweaksPanel settings={settings} onChange={setSettings} onClose={() => setShowTweaks(false)} />
      )}

      {showKbdHelp && <KbdHelp onClose={() => setShowKbdHelp(false)} />}
      {showNewBoard && <NewBoardModal onConfirm={handleNewBoard} onClose={() => setShowNewBoard(false)} />}
    </div>
  );
}
