export default function TopBar({ boardName, onBoardNameChange, view, onViewChange, searchQuery, onSearchChange, notifCount, onNotifClick, onQuickAdd, onTweaksClick }) {
  return (
    <div className="topbar">
      <input
        className="board-name-input"
        value={boardName}
        onChange={e => onBoardNameChange(e.target.value)}
      />

      <div className="topbar-spacer" />

      {view === 'board' && (
        <div className="search-wrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="search-input"
            placeholder="Search… (S)"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
          />
        </div>
      )}

      <div className="view-switcher">
        <button className={`view-btn ${view === 'board' ? 'active' : ''}`} onClick={() => onViewChange('board')}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="9" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/>
          </svg>
          Board
        </button>
        <button className={`view-btn ${view === 'stats' ? 'active' : ''}`} onClick={() => onViewChange('stats')}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
          Stats
        </button>
        <button className={`view-btn ${view === 'calendar' ? 'active' : ''}`} onClick={() => onViewChange('calendar')}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          Calendar
        </button>
      </div>

      {/* Tweaks */}
      <button className="icon-btn" onClick={onTweaksClick} title="Tweaks">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.07 4.93l-1.41 1.41M5.34 18.66l-1.41 1.41M21 12h-2M5 12H3M19.07 19.07l-1.41-1.41M5.34 5.34L3.93 3.93M12 21v-2M12 5V3"/>
        </svg>
      </button>

      {/* Notifications */}
      <button className="icon-btn notif-btn" onClick={onNotifClick} title="Notifications">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
        </svg>
        {notifCount > 0 && <span className="notif-badge" />}
      </button>

      {/* Quick Add */}
      <button className="quick-add-btn" onClick={onQuickAdd}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Add task
        <span className="kbd-hint">⌘K</span>
      </button>
    </div>
  );
}
