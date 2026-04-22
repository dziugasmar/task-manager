import { useState, useEffect, useMemo } from 'react';
import {
  format, addMonths, subMonths, addWeeks, subWeeks,
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameDay, isSameMonth, isToday,
  parseISO, getHours, getMinutes, differenceInMinutes,
  startOfDay, setHours, isBefore, isAfter,
} from 'date-fns';
import { useGoogleCalendar } from '../hooks/useGoogleCalendar';
import { TAG_META } from '../data/seedData';

// Google Calendar event colors
const GCAL_COLORS = {
  '1':'#7986cb','2':'#33b679','3':'#8e24aa','4':'#e67c73',
  '5':'#f6bf26','6':'#f4511e','7':'#039be5','8':'#616161',
  '9':'#3f51b5','10':'#0b8043','11':'#d50000',
};
const ACCENT = 'oklch(0.62 0.15 240)';

// ── Helpers ────────────────────────────────────────────────────
function eventColor(event) {
  if (event._isTask) return ACCENT;
  return GCAL_COLORS[event.colorId] || ACCENT;
}

function eventStart(event) {
  if (event._isTask) return event._date;
  return event.start?.dateTime ? parseISO(event.start.dateTime) : parseISO(event.start.date);
}

function eventEnd(event) {
  if (event._isTask) return event._date;
  return event.end?.dateTime ? parseISO(event.end.dateTime) : parseISO(event.end.date);
}

function isAllDay(event) {
  if (event._isTask) return true;
  return Boolean(event.start?.date);
}

function eventTitle(event) {
  if (event._isTask) return `📋 ${event.summary}`;
  return event.summary || '(No title)';
}

// Returns events that overlap a given calendar day
function eventsForDay(date, events) {
  const dayStr = format(date, 'yyyy-MM-dd');
  return events.filter(ev => {
    if (ev._isTask) return ev._dateStr === dayStr;
    const s = ev.start.date || ev.start.dateTime?.slice(0, 10);
    const e = ev.end.date || ev.end.dateTime?.slice(0, 10);
    if (!s) return false;
    // All-day: end is exclusive in GCal
    if (ev.start.date) return s <= dayStr && dayStr < e;
    return s === dayStr;
  });
}

// Convert FlowBoard tasks with due dates to pseudo-events
function tasksToEvents(tasks) {
  return tasks
    .filter(t => t.dueDate && t.status !== 'done')
    .map(t => ({
      id: `task-${t.id}`,
      summary: t.title,
      _isTask: true,
      _taskId: t.id,
      _date: parseISO(t.dueDate),
      _dateStr: t.dueDate,
      _priority: t.priority,
    }));
}

// ── Setup Screen ───────────────────────────────────────────────
function SetupScreen({ onSave }) {
  const [value, setValue] = useState('');
  return (
    <div className="cal-setup">
      <div className="cal-setup-icon">📅</div>
      <h2 className="cal-setup-title">Connect Google Calendar</h2>
      <p className="cal-setup-desc">
        To display your calendar, you need a Google OAuth Client ID.
        This stays in your browser — nothing is sent anywhere.
      </p>
      <ol className="cal-setup-steps">
        <li>Go to <strong>console.cloud.google.com</strong> → New Project</li>
        <li>Enable <strong>Google Calendar API</strong></li>
        <li>Create <strong>OAuth 2.0 Web Application</strong> credentials</li>
        <li>Add <code>http://localhost:5173</code> to <strong>Authorised JavaScript origins</strong></li>
        <li>Copy your <strong>Client ID</strong> and paste it below</li>
      </ol>
      <div className="cal-setup-input-row">
        <input
          className="cal-setup-input"
          placeholder="xxxxxxxx.apps.googleusercontent.com"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && value.trim() && onSave(value)}
        />
        <button className="btn-sm btn-primary" onClick={() => value.trim() && onSave(value)} disabled={!value.trim()}>
          Save &amp; Connect
        </button>
      </div>
    </div>
  );
}

// ── Month View ─────────────────────────────────────────────────
function MonthView({ currentDate, events, onDayClick, selectedDay }) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  return (
    <div className="cal-month">
      <div className="cal-month-dow-row">
        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (
          <div key={d} className="cal-month-dow">{d}</div>
        ))}
      </div>
      <div className="cal-month-grid">
        {days.map(day => {
          const dayEvents = eventsForDay(day, events);
          const isSelected = selectedDay && isSameDay(day, selectedDay);
          const isOtherMonth = !isSameMonth(day, currentDate);
          return (
            <div
              key={day.toISOString()}
              className={`cal-day-cell ${isToday(day) ? 'today' : ''} ${isOtherMonth ? 'other-month' : ''} ${isSelected ? 'selected' : ''}`}
              onClick={() => onDayClick(day)}
            >
              <div className="cal-day-num">{format(day, 'd')}</div>
              <div className="cal-day-events">
                {dayEvents.slice(0, 3).map(ev => (
                  <div
                    key={ev.id}
                    className={`cal-event-pill ${ev._isTask ? 'task-event' : ''}`}
                    style={{ background: eventColor(ev) }}
                    title={eventTitle(ev)}
                  >
                    {!isAllDay(ev) && (
                      <span className="cal-event-time">{format(eventStart(ev), 'h:mm')}</span>
                    )}
                    <span className="cal-event-label">{eventTitle(ev)}</span>
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="cal-event-more">+{dayEvents.length - 3} more</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Week View ──────────────────────────────────────────────────
const WEEK_START_HOUR = 7;
const WEEK_END_HOUR = 21;
const HOUR_HEIGHT = 56; // px per hour

function WeekView({ currentDate, events, onDayClick, selectedDay }) {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: endOfWeek(currentDate, { weekStartsOn: 1 }) });
  const hours = Array.from({ length: WEEK_END_HOUR - WEEK_START_HOUR }, (_, i) => i + WEEK_START_HOUR);

  function eventTop(ev) {
    const s = eventStart(ev);
    const mins = (getHours(s) - WEEK_START_HOUR) * 60 + getMinutes(s);
    return Math.max(0, mins / 60 * HOUR_HEIGHT);
  }

  function eventHeight(ev) {
    const s = eventStart(ev);
    const e = eventEnd(ev);
    const mins = Math.max(30, differenceInMinutes(e, s));
    return mins / 60 * HOUR_HEIGHT;
  }

  return (
    <div className="cal-week">
      {/* Day headers */}
      <div className="cal-week-header">
        <div className="cal-week-time-gutter" />
        {days.map(day => (
          <div
            key={day.toISOString()}
            className={`cal-week-day-header ${isToday(day) ? 'today' : ''} ${selectedDay && isSameDay(day, selectedDay) ? 'selected' : ''}`}
            onClick={() => onDayClick(day)}
          >
            <span className="cal-week-dow">{format(day, 'EEE')}</span>
            <span className={`cal-week-date-num ${isToday(day) ? 'today-badge' : ''}`}>{format(day, 'd')}</span>
          </div>
        ))}
      </div>

      {/* All-day row */}
      <div className="cal-week-allday-row">
        <div className="cal-week-time-gutter cal-week-allday-label">all-day</div>
        {days.map(day => {
          const allDay = eventsForDay(day, events).filter(isAllDay);
          return (
            <div key={day.toISOString()} className="cal-week-allday-cell">
              {allDay.map(ev => (
                <div key={ev.id} className="cal-event-pill" style={{ background: eventColor(ev) }} title={eventTitle(ev)}>
                  <span className="cal-event-label">{eventTitle(ev)}</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Time grid */}
      <div className="cal-week-body">
        <div className="cal-week-time-col">
          {hours.map(h => (
            <div key={h} className="cal-week-hour-label" style={{ height: HOUR_HEIGHT }}>
              {format(setHours(new Date(), h), 'ha')}
            </div>
          ))}
        </div>

        {days.map(day => {
          const timedEvents = eventsForDay(day, events).filter(ev => !isAllDay(ev));
          return (
            <div key={day.toISOString()} className={`cal-week-day-col ${isToday(day) ? 'today' : ''}`}>
              {/* Hour lines */}
              {hours.map(h => <div key={h} className="cal-week-hour-line" style={{ height: HOUR_HEIGHT }} />)}
              {/* Events */}
              {timedEvents.map(ev => (
                <div
                  key={ev.id}
                  className="cal-event-block"
                  style={{
                    top: eventTop(ev),
                    height: Math.max(eventHeight(ev), 22),
                    background: eventColor(ev),
                  }}
                  title={eventTitle(ev)}
                >
                  <div className="cal-event-block-title">{eventTitle(ev)}</div>
                  <div className="cal-event-block-time">
                    {format(eventStart(ev), 'h:mm')}–{format(eventEnd(ev), 'h:mm a')}
                  </div>
                </div>
              ))}
              {/* Current time line */}
              {isToday(day) && <NowLine />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NowLine() {
  const now = new Date();
  const mins = (getHours(now) - WEEK_START_HOUR) * 60 + getMinutes(now);
  const top = mins / 60 * HOUR_HEIGHT;
  if (top < 0 || top > (WEEK_END_HOUR - WEEK_START_HOUR) * HOUR_HEIGHT) return null;
  return <div className="cal-now-line" style={{ top }} />;
}

// ── Day Panel ──────────────────────────────────────────────────
function DayPanel({ day, events, tasks, onTaskClick, onClose }) {
  const dayEvents = eventsForDay(day, events);
  const timed = dayEvents.filter(ev => !isAllDay(ev)).sort((a,b) => eventStart(a) - eventStart(b));
  const allDay = dayEvents.filter(isAllDay);

  return (
    <div className="cal-day-panel">
      <div className="cal-day-panel-header">
        <div>
          <div className="cal-day-panel-date">{format(day, 'EEEE')}</div>
          <div className="cal-day-panel-num">{format(day, 'MMMM d')}</div>
        </div>
        <button className="drawer-close" onClick={onClose}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div className="cal-day-panel-body">
        {dayEvents.length === 0 && (
          <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '12px 0' }}>No events or tasks</div>
        )}
        {allDay.length > 0 && (
          <div className="cal-day-section">
            <div className="cal-day-section-label">All day</div>
            {allDay.map(ev => <DayEventRow key={ev.id} ev={ev} tasks={tasks} onTaskClick={onTaskClick} />)}
          </div>
        )}
        {timed.length > 0 && (
          <div className="cal-day-section">
            <div className="cal-day-section-label">Timed</div>
            {timed.map(ev => <DayEventRow key={ev.id} ev={ev} tasks={tasks} onTaskClick={onTaskClick} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function DayEventRow({ ev, tasks, onTaskClick }) {
  const color = eventColor(ev);
  const task = ev._isTask ? tasks.find(t => t.id === ev._taskId) : null;
  return (
    <div
      className={`cal-day-event-row ${ev._isTask ? 'clickable' : ''}`}
      onClick={() => task && onTaskClick(task)}
    >
      <div className="cal-day-event-dot" style={{ background: color }} />
      <div className="cal-day-event-info">
        <div className="cal-day-event-title">{eventTitle(ev)}</div>
        {!isAllDay(ev) && (
          <div className="cal-day-event-time">
            {format(eventStart(ev), 'h:mm')}–{format(eventEnd(ev), 'h:mm a')}
          </div>
        )}
        {ev._isTask && (
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>
            FlowBoard task · {ev._priority?.toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main CalendarView ──────────────────────────────────────────
export default function CalendarView({ tasks, onTaskClick }) {
  const {
    clientId, saveClientId, clearClientId,
    isConnected, isLoading, scriptsReady, error,
    events: gcalEvents,
    connect, disconnect, fetchEvents,
  } = useGoogleCalendar();

  const [calView, setCalView] = useState('month'); // 'month' | 'week'
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [showSetup, setShowSetup] = useState(false);

  // Fetch events when connected or when navigating
  useEffect(() => {
    if (isConnected) fetchEvents();
  }, [isConnected]); // eslint-disable-line react-hooks/exhaustive-deps

  const taskEvents = useMemo(() => tasksToEvents(tasks), [tasks]);
  const allEvents = useMemo(() => [...gcalEvents, ...taskEvents], [gcalEvents, taskEvents]);

  const goNext = () => setCurrentDate(d => calView === 'month' ? addMonths(d, 1) : addWeeks(d, 1));
  const goPrev = () => setCurrentDate(d => calView === 'month' ? subMonths(d, 1) : subWeeks(d, 1));
  const goToday = () => { setCurrentDate(new Date()); setSelectedDay(new Date()); };

  const headerLabel = calView === 'month'
    ? format(currentDate, 'MMMM yyyy')
    : `${format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'MMM d')} – ${format(endOfWeek(currentDate, { weekStartsOn: 1 }), 'MMM d, yyyy')}`;

  return (
    <div className="cal-container">
      {/* Top bar */}
      <div className="cal-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="cal-nav-btn" onClick={goPrev}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button className="cal-nav-btn" onClick={goNext}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <button className="cal-today-btn" onClick={goToday}>Today</button>
          <span className="cal-header-label">{headerLabel}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Month / Week switcher */}
          <div className="view-switcher">
            <button className={`view-btn ${calView === 'month' ? 'active' : ''}`} onClick={() => setCalView('month')}>Month</button>
            <button className={`view-btn ${calView === 'week' ? 'active' : ''}`} onClick={() => setCalView('week')}>Week</button>
          </div>

          {/* GCal status */}
          {!clientId ? (
            <button className="cal-gcal-btn setup" onClick={() => setShowSetup(true)}>
              <span>📅</span> Connect Google Calendar
            </button>
          ) : !isConnected ? (
            <button className="cal-gcal-btn connect" onClick={connect} disabled={isLoading || !scriptsReady}>
              {isLoading ? 'Connecting…' : scriptsReady ? '🔗 Sign in with Google' : '⏳ Loading…'}
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }} />
                Calendar connected
              </span>
              <button className="icon-btn" title="Refresh events" onClick={() => fetchEvents()}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/>
                </svg>
              </button>
              <button className="icon-btn" title="Settings" onClick={() => setShowSetup(s => !s)}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M5.34 18.66l-1.41 1.41M21 12h-2M5 12H3M19.07 19.07l-1.41-1.41M5.34 5.34L3.93 3.93M12 21v-2M12 5V3"/>
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="cal-error-banner">
          ⚠ {error}
          <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }} onClick={() => {}}>×</button>
        </div>
      )}

      {/* Legend */}
      {(isConnected || taskEvents.length > 0) && (
        <div className="cal-legend">
          {isConnected && <span className="cal-legend-item"><span className="cal-legend-dot" style={{ background: ACCENT }} />Google Calendar</span>}
          {taskEvents.length > 0 && <span className="cal-legend-item"><span className="cal-legend-dot task" style={{ background: ACCENT, opacity: 0.6 }} />FlowBoard tasks</span>}
          {isLoading && <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Refreshing…</span>}
        </div>
      )}

      <div className="cal-body">
        {/* Setup panel (inline, not a modal) */}
        {showSetup && (
          <div className="cal-setup-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>Google Calendar Setup</div>
              <button className="drawer-close" onClick={() => setShowSetup(false)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <ClientIdForm
              currentId={clientId}
              onSave={(id) => { saveClientId(id); setShowSetup(false); }}
              onDisconnect={() => { disconnect(); clearClientId(); setShowSetup(false); }}
              isConnected={isConnected}
            />
          </div>
        )}

        {/* Calendar grid */}
        <div className="cal-grid-area">
          {!clientId && !showSetup ? (
            <SetupScreen onSave={(id) => { saveClientId(id); }} />
          ) : calView === 'month' ? (
            <MonthView
              currentDate={currentDate}
              events={allEvents}
              onDayClick={setSelectedDay}
              selectedDay={selectedDay}
            />
          ) : (
            <WeekView
              currentDate={currentDate}
              events={allEvents}
              onDayClick={setSelectedDay}
              selectedDay={selectedDay}
            />
          )}
        </div>

        {/* Day detail panel */}
        {selectedDay && (
          <DayPanel
            day={selectedDay}
            events={allEvents}
            tasks={tasks}
            onTaskClick={onTaskClick}
            onClose={() => setSelectedDay(null)}
          />
        )}
      </div>
    </div>
  );
}

function ClientIdForm({ currentId, onSave, onDisconnect, isConnected }) {
  const [value, setValue] = useState(currentId || '');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        Make sure <code style={{ fontSize: 11 }}>http://localhost:5173</code> is listed under{' '}
        <em>Authorised JavaScript origins</em> in Google Cloud Console.
      </div>
      <input
        style={{ padding: '7px 10px', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-secondary)', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-primary)', outline: 'none' }}
        placeholder="xxxxxxxx.apps.googleusercontent.com"
        value={value}
        onChange={e => setValue(e.target.value)}
      />
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn-sm btn-primary" onClick={() => value.trim() && onSave(value)}>Save</button>
        {isConnected && (
          <button className="btn-sm btn-ghost" style={{ color: 'var(--danger)' }} onClick={onDisconnect}>Disconnect</button>
        )}
      </div>
    </div>
  );
}
