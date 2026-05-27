import React, { useMemo, useState } from 'react'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { enGB } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'

const locales = { 'en-GB': enGB }
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

function eventStyleGetter(event) {
  const colors = {
    deadline:  { background: '#ef4444', color: '#fff' },
    interview: { background: '#4f6ef7', color: '#fff' },
    oa:        { background: '#d97706', color: '#fff' },
    applied:   { background: '#3b82f6', color: '#fff' },
    ac:        { background: '#7c3aed', color: '#fff' },
    offer:     { background: '#059669', color: '#fff' },
  }
  const c = colors[event.type] || { background: 'var(--bg-raised)', color: 'var(--text-1)' }
  return { style: { background: c.background, color: c.color, borderRadius: 3, border: 'none', fontSize: 11, padding: '2px 5px' } }
}

export default function CalendarView({ apps, onSelectApp }) {
  const [date, setDate] = useState(new Date())
  const [view, setView] = useState('month')

  const events = useMemo(() => {
    const evs = []
    apps.forEach(app => {
      if (app.deadline) {
        const d = new Date(app.deadline + 'T09:00:00')
        evs.push({
          id: `dl_${app.id}`, appId: app.id,
          title: `⚠ ${app.company} deadline`,
          start: d, end: d, allDay: true, type: 'deadline',
        })
      }
      if (app.appliedDate && app.status !== 'Saved') {
        const d = new Date(app.appliedDate + 'T10:00:00')
        evs.push({
          id: `ap_${app.id}`, appId: app.id,
          title: `Applied — ${app.company}`,
          start: d, end: d, allDay: true, type: 'applied',
        })
      }
      if (app.status === 'OA Pending' && app.updatedAt) {
        const d = new Date(app.updatedAt)
        evs.push({
          id: `oa_${app.id}`, appId: app.id,
          title: `📝 OA — ${app.company}`,
          start: d, end: d, allDay: true, type: 'oa',
        })
      }
      if (app.status === 'Interview' && app.updatedAt) {
        const d = new Date(app.updatedAt)
        evs.push({
          id: `iv_${app.id}`, appId: app.id,
          title: `🎤 Interview — ${app.company}`,
          start: d, end: d, allDay: true, type: 'interview',
        })
      }
      if (app.status === 'Assessment Centre' && app.updatedAt) {
        const d = new Date(app.updatedAt)
        evs.push({
          id: `ac_${app.id}`, appId: app.id,
          title: `🏢 AC — ${app.company}`,
          start: d, end: d, allDay: true, type: 'ac',
        })
      }
      if (['Offer', 'Accepted'].includes(app.status) && app.updatedAt) {
        const d = new Date(app.updatedAt)
        evs.push({
          id: `of_${app.id}`, appId: app.id,
          title: `🎉 Offer — ${app.company}`,
          start: d, end: d, allDay: true, type: 'offer',
        })
      }
    })
    return evs
  }, [apps])

  const legend = [
    { type: 'deadline', color: '#ef4444', label: 'Deadline' },
    { type: 'applied', color: '#3b82f6', label: 'Applied' },
    { type: 'interview', color: '#4f6ef7', label: 'Interview' },
    { type: 'oa', color: '#d97706', label: 'OA / Test' },
    { type: 'ac', color: '#7c3aed', label: 'Assessment centre' },
    { type: 'offer', color: '#059669', label: 'Offer' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Legend */}
      <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 14, flexShrink: 0 }}>
        {legend.map(l => (
          <span key={l.type} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-2)' }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: l.color, flexShrink: 0 }} />
            {l.label}
          </span>
        ))}
      </div>

      <div style={{ flex: 1, overflow: 'hidden', padding: '0 16px 16px' }}>
        <Calendar
          localizer={localizer}
          events={events}
          date={date}
          view={view}
          onNavigate={setDate}
          onView={setView}
          views={['month', 'week', 'agenda']}
          eventPropGetter={eventStyleGetter}
          onSelectEvent={event => onSelectApp && onSelectApp(event.appId)}
          style={{ height: '100%' }}
          popup
        />
      </div>
    </div>
  )
}
