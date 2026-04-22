import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { format, subDays, parseISO, differenceInCalendarDays, eachDayOfInterval } from 'date-fns';
import { TAG_META } from '../data/seedData';

const PIE_COLORS = Object.values(TAG_META).map(m => m.color);

const RANGES = { '7d': 7, '30d': 30, 'all': 365 };

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', borderRadius: 8, padding: '8px 12px', boxShadow: 'var(--shadow-md)', fontSize: 12 }}>
      <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-primary)' }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color || 'var(--text-secondary)' }}>{p.name}: {p.value}</div>
      ))}
    </div>
  );
}

export default function StatsView({ tasks }) {
  const [range, setRange] = useState('30d');

  const days = RANGES[range];

  const doneTasks = useMemo(() => {
    const cutoff = subDays(new Date(), days);
    return tasks.filter(t => t.status === 'done' && new Date(t.updatedAt) >= cutoff);
  }, [tasks, days]);

  // Bar chart: completions by day of week
  const byDow = useMemo(() => {
    const labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const counts = Array(7).fill(0);
    doneTasks.forEach(t => {
      const d = new Date(t.updatedAt);
      const dow = (d.getDay() + 6) % 7; // Mon=0
      counts[dow]++;
    });
    return labels.map((l, i) => ({ day: l, completed: counts[i] }));
  }, [doneTasks]);

  // Tag distribution
  const tagDist = useMemo(() => {
    const counts = {};
    tasks.forEach(t => t.tags.forEach(tag => { counts[tag] = (counts[tag] || 0) + 1; }));
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value).slice(0, 8);
  }, [tasks]);

  // Priority breakdown
  const priorityBreakdown = useMemo(() => {
    const cols = ['todo', 'inProgress', 'done'];
    return cols.map(col => ({
      col: col === 'todo' ? 'To Do' : col === 'inProgress' ? 'In Progress' : 'Done',
      p0: tasks.filter(t => t.status === col && t.priority === 'p0').length,
      p1: tasks.filter(t => t.status === col && t.priority === 'p1').length,
      p2: tasks.filter(t => t.status === col && t.priority === 'p2').length,
    }));
  }, [tasks]);

  // Cycle time (avg days from creation to done)
  const avgCycleTime = useMemo(() => {
    const times = doneTasks.map(t => differenceInCalendarDays(new Date(t.updatedAt), new Date(t.createdAt)));
    if (!times.length) return null;
    return (times.reduce((a, b) => a + b, 0) / times.length).toFixed(1);
  }, [doneTasks]);

  const totalTasks = tasks.length;
  const inProgress = tasks.filter(t => t.status === 'inProgress').length;
  const overdueCount = tasks.filter(t => {
    if (!t.dueDate || t.status === 'done') return false;
    return new Date(t.dueDate) < new Date();
  }).length;

  return (
    <div className="stats-view">
      <div className="stats-header">
        <div className="stats-title">Stats</div>
        <select className="date-range-select" value={range} onChange={e => setRange(e.target.value)}>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="all">All time</option>
        </select>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-label">Completed</div>
          <div className="stat-card-value stat-positive">{doneTasks.length}</div>
          <div className="stat-card-sub">in the last {days === 365 ? 'year' : `${days} days`}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">In Progress</div>
          <div className="stat-card-value">{inProgress}</div>
          <div className="stat-card-sub">active right now</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Total Tasks</div>
          <div className="stat-card-value">{totalTasks}</div>
          <div className="stat-card-sub">across this board</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Avg Cycle Time</div>
          <div className={`stat-card-value ${avgCycleTime > 5 ? 'stat-negative' : 'stat-positive'}`}>
            {avgCycleTime ?? '—'}
          </div>
          <div className="stat-card-sub">days to complete</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Overdue</div>
          <div className={`stat-card-value ${overdueCount > 0 ? 'stat-negative' : ''}`}>{overdueCount}</div>
          <div className="stat-card-sub">tasks past due date</div>
        </div>
      </div>

      <div className="chart-card">
        <div className="chart-card-title">Completions by Day of Week</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={byDow} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={25} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="completed" name="Completed" fill="oklch(0.62 0.15 240)" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="charts-row">
        <div className="chart-card">
          <div className="chart-card-title">Tag Distribution</div>
          {tagDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={tagDist} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
                  {tagDist.map((entry, i) => (
                    <Cell key={entry.name} fill={TAG_META[entry.name]?.color || PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={v => <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 24 }}>No data yet</p>
          )}
        </div>

        <div className="chart-card">
          <div className="chart-card-title">Priority by Column</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={priorityBreakdown} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="col" axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={25} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="p0" name="P0" stackId="a" fill="#dc2626" radius={[0,0,0,0]} />
              <Bar dataKey="p1" name="P1" stackId="a" fill="#d97706" />
              <Bar dataKey="p2" name="P2" stackId="a" fill="#2563eb" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
