import React, { useState, useRef, useEffect } from 'react'
import { Search, Plus, Bell, ChevronDown, X, Archive } from 'lucide-react'
import { FILTER_TABS } from '../utils/constants'

export default function Topbar({
  filter, apps, view, notifications,
  onDismiss, onDismissAll, onAddApp
}) {
  const [showNotifs, setShowNotifs] = useState(false)
  const notifRef = useRef()

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div style={{
      height: 48, borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '0 14px', background: 'var(--bg-surface)',
      flexShrink: 0, zIndex: 10,
    }}>
      {/* Search */}
      <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
        <Search size={13} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
        <input
          value={filter.search}
          onChange={e => filter.setSearch(e.target.value)}
          placeholder="Search company, role, notes..."
          style={{ width: '100%', padding: '6px 10px 6px 30px', background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12 }}
        />
        {filter.search && (
          <button
            onClick={() => filter.setSearch('')}
            style={{ position: 'absolute', right: 7, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', display: 'flex' }}
          >
            <X size={12} />
          </button>
        )}
      </div>

      {/* Filter tabs (tracker only) */}
      {view === 'tracker' && (
        <div style={{ display: 'flex', gap: 2, overflow: 'hidden' }}>
          {FILTER_TABS.map(tab => (
            <button
              key={tab.value}
              onClick={() => filter.setStatusFilter(tab.value)}
              style={{
                padding: '4px 10px', borderRadius: 5, border: 'none',
                background: filter.statusFilter === tab.value ? 'var(--bg-active)' : 'transparent',
                color: filter.statusFilter === tab.value ? 'var(--text-1)' : 'var(--text-3)',
                fontSize: 11, cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: filter.statusFilter === tab.value ? 500 : 400,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Archive toggle */}
      {view === 'tracker' && (
        <button
          onClick={() => filter.setShowArchived(v => !v)}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '4px 10px', borderRadius: 5,
            border: `1px solid ${filter.showArchived ? 'var(--border-mid)' : 'var(--border)'}`,
            background: filter.showArchived ? 'var(--bg-active)' : 'transparent',
            color: filter.showArchived ? 'var(--text-1)' : 'var(--text-3)',
            fontSize: 11, cursor: 'pointer',
          }}
        >
          <Archive size={12} />
          {filter.showArchived ? 'Archived' : 'Archive'}
        </button>
      )}

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
        {/* Notifications */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifs(v => !v)}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              padding: '6px 8px', borderRadius: 6,
              border: '1px solid var(--border)',
              background: showNotifs ? 'var(--bg-active)' : 'transparent',
              color: notifications.length ? 'var(--yellow)' : 'var(--text-3)',
              cursor: 'pointer', position: 'relative',
            }}
          >
            <Bell size={14} />
            {notifications.length > 0 && (
              <span style={{ background: 'var(--red)', color: '#fff', borderRadius: 10, fontSize: 10, fontWeight: 600, padding: '0 4px', minWidth: 16, textAlign: 'center' }}>
                {notifications.length}
              </span>
            )}
          </button>

          {showNotifs && (
            <div style={{
              position: 'absolute', right: 0, top: 36, width: 300,
              background: 'var(--bg-raised)', border: '1px solid var(--border)',
              borderRadius: 8, boxShadow: 'var(--shadow-md)', zIndex: 100, overflow: 'hidden',
            }}>
              <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, fontWeight: 500 }}>Notifications</span>
                {notifications.length > 0 && (
                  <button onClick={onDismissAll} style={{ fontSize: 11, color: 'var(--text-3)', background: 'none', border: 'none', cursor: 'pointer' }}>Dismiss all</button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: '16px 12px', textAlign: 'center', color: 'var(--text-3)', fontSize: 12 }}>All clear ✓</div>
              ) : (
                notifications.map(n => (
                  <div key={n.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
                    <span>{n.icon}</span>
                    <span style={{ flex: 1, color: 'var(--text-2)' }}>{n.text}</span>
                    <button onClick={() => onDismiss(n.id)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer' }}>
                      <X size={12} />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Add button */}
        <button
          onClick={onAddApp}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '6px 12px', borderRadius: 6,
            background: 'var(--accent)', border: 'none',
            color: '#fff', fontSize: 12, fontWeight: 500, cursor: 'pointer',
          }}
        >
          <Plus size={14} />
          Add
        </button>
      </div>
    </div>
  )
}
