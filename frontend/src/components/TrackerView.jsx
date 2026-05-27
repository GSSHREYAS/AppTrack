import React, { useCallback } from 'react'
import { Star, ExternalLink, Archive, ChevronUp, ChevronDown, Plus } from 'lucide-react'
import {
  deadlineLabel, deadlineClass, relativeTime, formatDateShort
} from '../utils/helpers'
import { STATUS_BADGE, PRIORITY_BADGE } from '../utils/constants'

const COL_WIDTHS = {
  pin: 32, company: 140, role: 170, status: 130,
  deadline: 90, priority: 80, applied: 80, updated: 90,
  notes: 160, actions: 72,
}

function SortIcon({ col, sortCol, sortDir }) {
  if (sortCol !== col) return <span style={{ color: 'var(--text-4)', marginLeft: 3, fontSize: 10 }}>↕</span>
  return sortDir === -1
    ? <ChevronDown size={11} style={{ marginLeft: 2 }} />
    : <ChevronUp size={11} style={{ marginLeft: 2 }} />
}

const TH = ({ label, col, sortCol, sortDir, onSort, width, style }) => (
  <th
    style={{
      position: 'sticky', top: 0, zIndex: 2,
      background: 'var(--bg-raised)',
      borderBottom: '1px solid var(--border-mid)',
      padding: '6px 10px', textAlign: 'left',
      fontSize: 11, fontWeight: 500, color: 'var(--text-2)',
      cursor: onSort ? 'pointer' : 'default',
      userSelect: 'none', whiteSpace: 'nowrap',
      width, minWidth: width, ...style,
    }}
    onClick={onSort ? () => onSort(col) : undefined}
  >
    {label}
    {onSort && <SortIcon col={col} sortCol={sortCol} sortDir={sortDir} />}
  </th>
)

export default function TrackerView({
  apps, allApps, filter, selectedId,
  onSelect, onTogglePin, onArchive, onUpdate, onAddApp
}) {
  const { sortCol, sortDir, toggleSort } = filter

  const handleRowClick = useCallback((id) => {
    onSelect(id)
  }, [onSelect])

  if (!apps.length) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <TableToolbar filter={filter} allApps={allApps} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, color: 'var(--text-3)' }}>
          <div style={{ fontSize: 32 }}>📭</div>
          <div style={{ fontSize: 14, color: 'var(--text-2)' }}>
            {filter.showArchived ? 'No archived applications' : 'No applications found'}
          </div>
          {!filter.showArchived && !filter.search && (
            <button onClick={onAddApp} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 6, background: 'var(--accent)', border: 'none', color: '#fff', fontSize: 13, cursor: 'pointer' }}>
              <Plus size={14} /> Add your first application
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <TableToolbar filter={filter} allApps={allApps} count={apps.length} />
      <div style={{ flex: 1, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
          <colgroup>
            {Object.values(COL_WIDTHS).map((w, i) => <col key={i} style={{ width: w }} />)}
          </colgroup>
          <thead>
            <tr>
              <TH label="" col="pin" width={COL_WIDTHS.pin} />
              <TH label="Company"  col="company"     sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} width={COL_WIDTHS.company} />
              <TH label="Role"     col="role"        sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} width={COL_WIDTHS.role} />
              <TH label="Status"   col="status"      sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} width={COL_WIDTHS.status} />
              <TH label="Deadline" col="deadline"    sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} width={COL_WIDTHS.deadline} />
              <TH label="Priority" col="priority"    sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} width={COL_WIDTHS.priority} />
              <TH label="Applied"  col="appliedDate" sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} width={COL_WIDTHS.applied} />
              <TH label="Updated"  col="updatedAt"   sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} width={COL_WIDTHS.updated} />
              <TH label="Notes"    col="notesGeneral" width={COL_WIDTHS.notes} />
              <TH label=""         col="actions"     width={COL_WIDTHS.actions} />
            </tr>
          </thead>
          <tbody>
            {apps.map(app => (
              <AppRow
                key={app.id}
                app={app}
                selected={app.id === selectedId}
                onClick={() => handleRowClick(app.id)}
                onTogglePin={onTogglePin}
                onArchive={onArchive}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TableToolbar({ filter, allApps, count }) {
  const active = allApps.filter(a => !a.archived)
  const urgent = active.filter(a => deadlineClass(a.deadline) === 'dl-urgent').length

  return (
    <div style={{
      padding: '6px 12px', borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0,
      background: 'var(--bg-surface)',
    }}>
      {urgent > 0 && (
        <span style={{ fontSize: 11, color: 'var(--red)', background: 'var(--red-dim)', padding: '2px 8px', borderRadius: 10, fontWeight: 500 }}>
          ⚠ {urgent} urgent deadline{urgent > 1 ? 's' : ''}
        </span>
      )}
      <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-3)' }}>
        {count !== undefined ? `${count} application${count !== 1 ? 's' : ''}` : ''}
      </span>
    </div>
  )
}

function AppRow({ app, selected, onClick, onTogglePin, onArchive }) {
  const dlClass = deadlineClass(app.deadline)
  const dlLabel = deadlineLabel(app.deadline)

  return (
    <tr
      onClick={onClick}
      style={{
        background: selected ? 'var(--bg-active)' : 'transparent',
        cursor: 'pointer', transition: 'background 0.1s',
        borderBottom: '1px solid var(--border)',
      }}
      onMouseEnter={e => { if (!selected) e.currentTarget.style.background = 'var(--bg-hover)' }}
      onMouseLeave={e => { if (!selected) e.currentTarget.style.background = 'transparent' }}
    >
      {/* Pin */}
      <td style={{ padding: '5px 6px', textAlign: 'center' }}>
        <button
          onClick={e => { e.stopPropagation(); onTogglePin(app.id) }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 2, borderRadius: 3 }}
          title={app.pinned ? 'Unpin' : 'Pin'}
        >
          <Star size={13} fill={app.pinned ? 'var(--yellow)' : 'none'} color={app.pinned ? 'var(--yellow)' : 'var(--text-4)'} />
        </button>
      </td>

      {/* Company */}
      <td style={{ padding: '5px 10px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        <span style={{ fontWeight: 500, fontSize: 12 }} title={app.company}>{app.company}</span>
      </td>

      {/* Role */}
      <td style={{ padding: '5px 10px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-2)', fontSize: 12 }} title={app.role}>
        {app.role}
      </td>

      {/* Status */}
      <td style={{ padding: '5px 10px' }}>
        <span className={`badge ${STATUS_BADGE[app.status] || 'badge-saved'}`}>{app.status}</span>
      </td>

      {/* Deadline */}
      <td style={{ padding: '5px 10px' }}>
        {app.deadline && (
          <span className={`dl-badge ${dlClass}`} style={{ fontSize: 11, fontWeight: 500 }}>
            {dlLabel}
          </span>
        )}
      </td>

      {/* Priority */}
      <td style={{ padding: '5px 10px' }}>
        <span className={`badge ${PRIORITY_BADGE[app.priority] || ''}`} style={{ fontSize: 10 }}>{app.priority}</span>
      </td>

      {/* Applied */}
      <td style={{ padding: '5px 10px', color: 'var(--text-3)', fontSize: 11, whiteSpace: 'nowrap' }}>
        {formatDateShort(app.appliedDate)}
      </td>

      {/* Updated */}
      <td style={{ padding: '5px 10px', color: 'var(--text-3)', fontSize: 11, whiteSpace: 'nowrap' }}>
        {relativeTime(app.updatedAt)}
      </td>

      {/* Notes preview */}
      <td style={{ padding: '5px 10px', color: 'var(--text-3)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={app.notesGeneral}>
        {(app.notesGeneral || '').slice(0, 45)}
      </td>

      {/* Actions */}
      <td style={{ padding: '5px 8px' }}>
        <div className="row-actions" style={{ display: 'flex', gap: 2, opacity: 0 }} onMouseEnter={e => e.currentTarget.style.opacity = 1} onMouseLeave={e => e.currentTarget.style.opacity = 0}>
          {app.jobUrl && (
            <a href={app.jobUrl} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} style={{ display: 'flex', padding: 4, borderRadius: 4, color: 'var(--text-3)', transition: 'color 0.1s' }} title="Open job posting">
              <ExternalLink size={13} />
            </a>
          )}
          <button
            onClick={e => { e.stopPropagation(); onArchive(app.id) }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 4, color: 'var(--text-3)', display: 'flex' }}
            title="Archive"
          >
            <Archive size={13} />
          </button>
        </div>
      </td>
    </tr>
  )
}
