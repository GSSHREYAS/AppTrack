import React from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { STATUSES } from '../utils/constants'

const STATUS_COLORS = {
  'Saved': '#555568', 'Applied': '#60a5fa', 'OA Pending': '#f5a623',
  'OA Completed': '#3ecf8e', 'Interview': '#4f6ef7', 'Assessment Centre': '#a78bfa',
  'Final Round': '#c084fc', 'Offer': '#34d399', 'Rejected': '#ef4444',
  'Ghosted': '#44444e', 'Accepted': '#10b981',
}

const Card = ({ children, style }) => (
  <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px', ...style }}>
    {children}
  </div>
)

const StatCard = ({ label, value, color, sub }) => (
  <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 8, padding: '12px 14px' }}>
    <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: 24, fontWeight: 600, color: color || 'var(--text-1)' }}>{value}</div>
    {sub && <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 2 }}>{sub}</div>}
  </div>
)

export default function AnalyticsView({ apps }) {
  const total = apps.length
  const applied = apps.filter(a => a.status !== 'Saved').length
  const interviews = apps.filter(a => ['Interview', 'Assessment Centre', 'Final Round'].includes(a.status)).length
  const offers = apps.filter(a => ['Offer', 'Accepted'].includes(a.status)).length
  const rejected = apps.filter(a => a.status === 'Rejected').length
  const responseRate = applied > 0 ? Math.round((apps.filter(a => !['Saved', 'Applied', 'Ghosted'].includes(a.status)).length / applied) * 100) : 0
  const interviewRate = applied > 0 ? Math.round((interviews / applied) * 100) : 0

  // Status distribution
  const statusData = STATUSES
    .map(s => ({ name: s, value: apps.filter(a => a.status === s).length }))
    .filter(d => d.value > 0)

  // Applications by month
  const byMonth = {}
  apps.filter(a => a.appliedDate).forEach(a => {
    const m = a.appliedDate.slice(0, 7)
    byMonth[m] = (byMonth[m] || 0) + 1
  })
  const timeData = Object.keys(byMonth).sort().map(k => ({
    month: k.slice(5) + '/' + k.slice(2, 4),
    applications: byMonth[k],
  }))

  // Funnel
  const funnelData = [
    { stage: 'Saved', count: apps.filter(a => a.status === 'Saved').length },
    { stage: 'Applied', count: apps.filter(a => a.appliedDate).length },
    { stage: 'OA/Test', count: apps.filter(a => ['OA Pending', 'OA Completed', 'Interview', 'Assessment Centre', 'Final Round', 'Offer', 'Accepted'].includes(a.status)).length },
    { stage: 'Interview', count: apps.filter(a => ['Interview', 'Assessment Centre', 'Final Round', 'Offer', 'Accepted'].includes(a.status)).length },
    { stage: 'Final+', count: apps.filter(a => ['Final Round', 'Offer', 'Accepted'].includes(a.status)).length },
    { stage: 'Offer', count: apps.filter(a => ['Offer', 'Accepted'].includes(a.status)).length },
  ]

  return (
    <div style={{ padding: 18, maxWidth: 900 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Analytics</h2>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 18 }}>
        <StatCard label="Total tracked" value={total} />
        <StatCard label="Applied" value={applied} color="var(--blue)" />
        <StatCard label="Interviews" value={interviews} color="var(--purple)" />
        <StatCard label="Offers" value={offers} color="var(--green)" sub="including accepted" />
        <StatCard label="Rejected" value={rejected} color="var(--red)" />
        <StatCard label="Response rate" value={`${responseRate}%`} sub="of applications sent" />
        <StatCard label="Interview rate" value={`${interviewRate}%`} color="var(--accent)" sub="of applications sent" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
        {/* Status breakdown */}
        <Card>
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)', marginBottom: 12 }}>Status breakdown</div>
          {statusData.length ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#555'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', marginTop: 6 }}>
                {statusData.map(d => (
                  <span key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: 'var(--text-2)' }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: STATUS_COLORS[d.name], flexShrink: 0 }} />
                    {d.name} ({d.value})
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 12 }}>No data yet</div>
          )}
        </Card>

        {/* Applications over time */}
        <Card>
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)', marginBottom: 12 }}>Applications over time</div>
          {timeData.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={timeData}>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-3)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-3)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 11 }} />
                <Line type="monotone" dataKey="applications" stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 12 }}>Add applications with dates to see trend</div>
          )}
        </Card>
      </div>

      {/* Funnel */}
      <Card>
        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)', marginBottom: 12 }}>Pipeline funnel</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {funnelData.map((d, i) => {
            const maxCount = Math.max(...funnelData.map(x => x.count), 1)
            const pct = Math.round((d.count / maxCount) * 100)
            const colors = ['#555568', '#60a5fa', '#f5a623', '#4f6ef7', '#a78bfa', '#34d399']
            return (
              <div key={d.stage} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 11, color: 'var(--text-3)', minWidth: 70 }}>{d.stage}</span>
                <div style={{ flex: 1, background: 'var(--bg-hover)', borderRadius: 3, height: 20, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: colors[i], borderRadius: 3, display: 'flex', alignItems: 'center', paddingLeft: 8, transition: 'width 0.4s ease' }}>
                    {d.count > 0 && <span style={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>{d.count}</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Priority breakdown */}
      <Card style={{ marginTop: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)', marginBottom: 12 }}>Applications by priority</div>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={[
            { name: 'High', value: apps.filter(a => a.priority === 'High').length, fill: '#ef4444' },
            { name: 'Medium', value: apps.filter(a => a.priority === 'Medium').length, fill: '#f5a623' },
            { name: 'Low', value: apps.filter(a => a.priority === 'Low').length, fill: '#555568' },
          ]}>
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-3)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: 'var(--text-3)' }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 11 }} />
            <Bar dataKey="value" radius={[3, 3, 0, 0]}>
              {['#ef4444', '#f5a623', '#555568'].map((color, i) => <Cell key={i} fill={color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}
