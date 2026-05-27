import React, { useRef } from 'react'
import {
  Table2, BarChart2, Calendar, Download, Upload,
  ChevronLeft, ChevronRight, Bell, Archive, FileJson
} from 'lucide-react'

const NAV = [
  { id: 'tracker',   icon: Table2,    label: 'Applications' },
  { id: 'analytics', icon: BarChart2, label: 'Analytics' },
  { id: 'calendar',  icon: Calendar,  label: 'Calendar' },
]

const s = {
  sidebar: (collapsed) => ({
    width: collapsed ? 52 : 196,
    minWidth: collapsed ? 52 : 196,
    background: 'var(--bg-surface)',
    borderRight: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column',
    transition: 'width 0.2s ease, min-width 0.2s ease',
    overflow: 'hidden',
  }),
  top: {
    height: 48, display: 'flex', alignItems: 'center',
    padding: '0 14px', borderBottom: '1px solid var(--border)',
    gap: 10, flexShrink: 0,
  },
  brand: {
    fontSize: 13, fontWeight: 600, color: 'var(--text-1)',
    flex: 1, whiteSpace: 'nowrap', overflow: 'hidden',
  },
  collapseBtn: {
    color: 'var(--text-3)', cursor: 'pointer', padding: 4,
    borderRadius: 5, background: 'none', border: 'none',
    display: 'flex', alignItems: 'center',
    transition: 'color 0.15s',
  },
  nav: { flex: 1, padding: '8px 0', overflow: 'hidden' },
  navItem: (active, collapsed) => ({
    display: 'flex', alignItems: 'center', gap: 10,
    padding: collapsed ? '10px 0' : '9px 14px',
    justifyContent: collapsed ? 'center' : 'flex-start',
    cursor: 'pointer', fontSize: 13, fontWeight: active ? 500 : 400,
    color: active ? 'var(--text-1)' : 'var(--text-2)',
    background: active ? 'var(--bg-active)' : 'transparent',
    borderLeft: `2px solid ${active ? 'var(--accent)' : 'transparent'}`,
    transition: 'all 0.15s', userSelect: 'none',
    whiteSpace: 'nowrap', overflow: 'hidden',
  }),
  bottom: {
    padding: '8px 0', borderTop: '1px solid var(--border)', flexShrink: 0,
  },
  bottomItem: (collapsed) => ({
    display: 'flex', alignItems: 'center', gap: 10,
    padding: collapsed ? '8px 0' : '8px 14px',
    justifyContent: collapsed ? 'center' : 'flex-start',
    cursor: 'pointer', fontSize: 12, color: 'var(--text-3)',
    transition: 'color 0.15s', border: 'none', background: 'none',
    width: '100%', textAlign: 'left', whiteSpace: 'nowrap',
  }),
  notifBadge: {
    background: 'var(--red)', color: '#fff',
    borderRadius: 10, fontSize: 10, fontWeight: 600,
    padding: '1px 5px', marginLeft: 'auto',
  },
}

export default function Sidebar({
  view, setView, collapsed, setCollapsed,
  notifications, onExportCSV, onExportJSON,
  onImport, onEnableNotifications
}) {
  const fileRef = useRef()

  return (
    <div style={s.sidebar(collapsed)}>
      <div style={s.top}>
        {!collapsed && <span style={s.brand}>⚡ AppTrack</span>}
        <button
          style={s.collapseBtn}
          onClick={() => setCollapsed(c => !c)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      <nav style={s.nav}>
        {NAV.map(({ id, icon: Icon, label }) => (
          <div
            key={id}
            style={s.navItem(view === id, collapsed)}
            onClick={() => setView(id)}
            title={collapsed ? label : undefined}
          >
            <Icon size={16} />
            {!collapsed && <span>{label}</span>}
            {!collapsed && id === 'analytics' && notifications.length > 0 && (
              <span style={s.notifBadge}>{notifications.length}</span>
            )}
          </div>
        ))}
      </nav>

      <div style={s.bottom}>
        {[
          { icon: Bell, label: 'Enable notifications', action: onEnableNotifications },
          { icon: Download, label: 'Export CSV', action: onExportCSV },
          { icon: FileJson, label: 'Export JSON', action: onExportJSON },
          { icon: Upload, label: 'Import file', action: () => fileRef.current?.click() },
        ].map(({ icon: Icon, label, action }) => (
          <button
            key={label}
            style={s.bottomItem(collapsed)}
            onClick={action}
            title={collapsed ? label : undefined}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-1)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
          >
            <Icon size={14} />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".csv,.json"
        style={{ display: 'none' }}
        onChange={e => { if (e.target.files[0]) onImport(e.target.files[0]); e.target.value = '' }}
      />
    </div>
  )
}
