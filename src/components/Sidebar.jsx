export default function Sidebar({ boards, activeBoardId, tasks, onBoardSelect, onNewBoard, onDeleteBoard, scratchpad, onScratchpadChange, darkMode, onToggleDark }) {
  const boardTaskCount = (boardId) => tasks.filter(t => t.boardId === boardId && t.status !== 'done').length;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
        </svg>
        FlowBoard
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-label">Boards</div>
        {boards.map(b => (
          <div
            key={b.id}
            className={`sidebar-board-item ${b.id === activeBoardId ? 'active' : ''}`}
            onClick={() => onBoardSelect(b.id)}
          >
            <div className="board-icon">{b.name.charAt(0)}</div>
            {b.name}
            <span className="board-count">{boardTaskCount(b.id)}</span>
            {boards.length > 1 && (
              <button
                className="board-delete-btn"
                title="Delete board"
                onClick={e => { e.stopPropagation(); onDeleteBoard(b.id); }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            )}
          </div>
        ))}
        <div className="sidebar-add-board" onClick={onNewBoard}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New board
        </div>
      </div>

      <div className="sidebar-scratchpad">
        <div className="scratchpad-header">Scratchpad</div>
        <textarea
          className="scratchpad-textarea"
          placeholder="Notes, ideas, links…"
          value={scratchpad}
          onChange={e => onScratchpadChange(e.target.value)}
        />
      </div>

      <div className="sidebar-footer">
        <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </span>
        <button className={`icon-btn ${darkMode ? 'active' : ''}`} onClick={onToggleDark} title="Toggle dark mode">
          {darkMode
            ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
            : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
          }
        </button>
      </div>
    </aside>
  );
}
