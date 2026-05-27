import React, { useState, useEffect, useCallback } from 'react'
import { X, ExternalLink, Copy, Archive, Trash2, Check, RotateCcw } from 'lucide-react'
import { STATUSES, PRIORITIES, TIMELINE_STAGES, PREP_ITEMS, STATUS_BADGE, PRIORITY_BADGE } from '../utils/constants'
import { formatDate, formatDateFull, relativeTime, deadlineLabel, deadlineClass } from '../utils/helpers'

const Section = ({ title, children }) => (
  <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
    <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 10 }}>
      {title}
    </div>
    {children}
  </div>
)

const Field = ({ label, children }) => (
  <div style={{ marginBottom: 8 }}>
    <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 3 }}>{label}</div>
    {children}
  </div>
)

const PanelInput = ({ value, onChange, type = 'text', placeholder, style }) => (
  <input
    type={type}
    value={value || ''}
    onChange={e => onChange(e.target.value)}
    placeholder={placeholder}
    style={{ width: '100%', padding: '5px 8px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 5, fontSize: 12, color: 'var(--text-1)', ...style }}
  />
)

const PanelSelect = ({ value, options, onChange }) => (
  <select
    value={value || ''}
    onChange={e => onChange(e.target.value)}
    style={{ width: '100%', padding: '5px 8px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 5, fontSize: 12, color: 'var(--text-1)' }}
  >
    {options.map(o => <option key={o} value={o}>{o}</option>)}
  </select>
)

const PanelTextarea = ({ value, onChange, placeholder, rows = 3 }) => (
  <textarea
    value={value || ''}
    onChange={e => onChange(e.target.value)}
    placeholder={placeholder}
    rows={rows}
    style={{ width: '100%', padding: '6px 8px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 5, fontSize: 12, color: 'var(--text-1)', resize: 'vertical', fontFamily: 'var(--font-sans)' }}
  />
)

function LinkRow({ label, icon, url, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(url || '')

  useEffect(() => { setVal(url || '') }, [url])

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
      <span style={{ color: 'var(--text-3)', fontSize: 11, minWidth: 90 }}>{label}</span>
      {editing ? (
        <>
          <input
            autoFocus
            value={val}
            onChange={e => setVal(e.target.value)}
            onBlur={() => { onUpdate(val); setEditing(false) }}
            onKeyDown={e => e.key === 'Enter' && (onUpdate(val), setEditing(false))}
            placeholder="https://..."
            style={{ flex: 1, padding: '3px 6px', background: 'var(--bg-input)', border: '1px solid var(--border-mid)', borderRadius: 4, fontSize: 11, color: 'var(--text-1)' }}
          />
        </>
      ) : url ? (
        <>
          <a href={url} target="_blank" rel="noopener noreferrer" style={{ flex: 1, color: 'var(--accent)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11 }}>
            {url.replace('https://', '').slice(0, 40)}
          </a>
          <button onClick={() => navigator.clipboard.writeText(url)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', padding: 2 }} title="Copy">
            <Copy size={12} />
          </button>
          <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-3)', display: 'flex', padding: 2 }} title="Open">
            <ExternalLink size={12} />
          </a>
        </>
      ) : (
        <button onClick={() => setEditing(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: 11, padding: 0 }}>
          + Add link
        </button>
      )}
      {!editing && url && (
        <button onClick={() => setEditing(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: 10, marginLeft: 2 }}>edit</button>
      )}
    </div>
  )
}

function TimelineSection({ app, onCompleteStage }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0 }}>
        {TIMELINE_STAGES.map((stage, i) => {
          const done = app.timeline?.[stage]
          return (
            <React.Fragment key={stage}>
              <div
                style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}
                onClick={() => onCompleteStage(app.id, stage)}
                title={`Mark ${stage} ${done ? 'incomplete' : 'complete'}`}
              >
                <div style={{
                  width: 26, height: 26, borderRadius: '50%',
                  background: done ? 'var(--green-dim)' : 'var(--bg-raised)',
                  border: `2px solid ${done ? 'var(--green)' : 'var(--border-mid)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.15s', zIndex: 1, position: 'relative',
                }}>
                  {done ? <Check size={12} color="var(--green)" /> : <span style={{ fontSize: 9, color: 'var(--text-3)' }}>{i + 1}</span>}
                </div>
                <span style={{ fontSize: 9, color: done ? 'var(--green)' : 'var(--text-3)', marginTop: 4, textAlign: 'center', lineHeight: 1.2 }}>{stage}</span>
              </div>
              {i < TIMELINE_STAGES.length - 1 && (
                <div style={{
                  height: 2, flex: 0.5, marginTop: 12,
                  background: done ? 'var(--green)' : 'var(--border)',
                  transition: 'background 0.2s',
                }} />
              )}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

function PrepChecklist({ app, onTogglePrepItem }) {
  return (
    <div>
      {PREP_ITEMS.map(item => {
        const checked = app.prepChecklist?.[item.key]
        return (
          <div
            key={item.key}
            onClick={() => onTogglePrepItem(app.id, item.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 0', cursor: 'pointer',
              borderBottom: '1px solid var(--border)', fontSize: 12,
            }}
          >
            <div style={{
              width: 15, height: 15, borderRadius: 3, flexShrink: 0,
              background: checked ? 'var(--accent)' : 'transparent',
              border: `1.5px solid ${checked ? 'var(--accent)' : 'var(--border-mid)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s',
            }}>
              {checked && <Check size={9} color="#fff" />}
            </div>
            <span style={{ color: checked ? 'var(--text-3)' : 'var(--text-2)', textDecoration: checked ? 'line-through' : 'none', fontSize: 12 }}>
              {item.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default function SidePanel({ app, onClose, onUpdate, onArchive, onRestore, onDelete, onCompleteStage, onTogglePrepItem }) {
  const update = useCallback((field, val) => onUpdate(app.id, { [field]: val }), [app.id, onUpdate])

  return (
    <div style={{
      width: 360, minWidth: 360, borderLeft: '1px solid var(--border)',
      background: 'var(--bg-surface)', display: 'flex', flexDirection: 'column',
      overflow: 'hidden', height: '100%',
    }}>
      {/* Header */}
      <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', gap: 8, flexShrink: 0 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.company}</div>
          <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.role}</div>
          <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className={`badge ${STATUS_BADGE[app.status] || 'badge-saved'}`}>{app.status}</span>
            <span className={`badge ${PRIORITY_BADGE[app.priority] || ''}`} style={{ fontSize: 10 }}>{app.priority}</span>
            {app.deadline && <span style={{ fontSize: 11 }} className={deadlineClass(app.deadline)}>{deadlineLabel(app.deadline)} left</span>}
          </div>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', padding: 4, borderRadius: 4, flexShrink: 0 }}>
          <X size={15} />
        </button>
      </div>

      {/* Scrollable body */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {/* Overview */}
        <Section title="Overview">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Field label="Status">
              <PanelSelect value={app.status} options={STATUSES} onChange={v => update('status', v)} />
            </Field>
            <Field label="Priority">
              <PanelSelect value={app.priority} options={PRIORITIES} onChange={v => update('priority', v)} />
            </Field>
            <Field label="Deadline">
              <PanelInput type="date" value={app.deadline} onChange={v => update('deadline', v)} />
            </Field>
            <Field label="Applied date">
              <PanelInput type="date" value={app.appliedDate} onChange={v => update('appliedDate', v)} />
            </Field>
            <Field label="Location">
              <PanelInput value={app.location} onChange={v => update('location', v)} placeholder="London / Remote" />
            </Field>
            <Field label="Salary">
              <PanelInput value={app.salary} onChange={v => update('salary', v)} placeholder="£35,000" />
            </Field>
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 6 }}>
            Updated {relativeTime(app.updatedAt)} · Added {formatDate(new Date(app.createdAt).toISOString().slice(0, 10))}
          </div>
        </Section>

        {/* Links */}
        <Section title="Links">
          <LinkRow label="Job posting" url={app.jobUrl} onUpdate={v => update('jobUrl', v)} />
          <LinkRow label="Careers portal" url={app.careersUrl} onUpdate={v => update('careersUrl', v)} />
          <LinkRow label="OA platform" url={app.oaUrl} onUpdate={v => update('oaUrl', v)} />
          <LinkRow label="Interview link" url={app.interviewUrl} onUpdate={v => update('interviewUrl', v)} />
          <LinkRow label="Recruiter LinkedIn" url={app.recruiterUrl} onUpdate={v => update('recruiterUrl', v)} />
        </Section>

        {/* Timeline */}
        <Section title="Application timeline">
          <TimelineSection app={app} onCompleteStage={onCompleteStage} />
        </Section>

        {/* Notes */}
        <Section title="Notes">
          <Field label="General">
            <PanelTextarea value={app.notesGeneral} onChange={v => update('notesGeneral', v)} placeholder="General notes about this application..." rows={3} />
          </Field>
          <Field label="Recruiter">
            <PanelTextarea value={app.notesRecruiter} onChange={v => update('notesRecruiter', v)} placeholder="Recruiter name, contact, notes..." rows={2} />
          </Field>
          <Field label="Interview">
            <PanelTextarea value={app.notesInterview} onChange={v => update('notesInterview', v)} placeholder="Interview prep, questions asked, feedback..." rows={3} />
          </Field>
          <Field label="Follow-up">
            <PanelTextarea value={app.notesFollowUp} onChange={v => update('notesFollowUp', v)} placeholder="Follow-up actions, next steps..." rows={2} />
          </Field>
        </Section>

        {/* Interview prep */}
        <Section title="Interview prep checklist">
          <PrepChecklist app={app} onTogglePrepItem={onTogglePrepItem} />
        </Section>

        {/* Activity log */}
        <Section title="Activity log">
          {!app.history?.length ? (
            <div style={{ fontSize: 12, color: 'var(--text-3)' }}>No activity yet</div>
          ) : (
            [...(app.history || [])].reverse().map((h, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, padding: '5px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
                <span style={{ color: 'var(--text-3)', fontSize: 11, minWidth: 90, flexShrink: 0 }}>{h.date}</span>
                <span style={{ color: 'var(--text-2)' }}>{h.text}</span>
              </div>
            ))
          )}
        </Section>

        {/* Actions */}
        <div style={{ padding: '12px 16px', display: 'flex', gap: 8 }}>
          {app.archived ? (
            <button
              onClick={() => onRestore(app.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 5, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-2)', fontSize: 12, cursor: 'pointer' }}
            >
              <RotateCcw size={13} /> Restore
            </button>
          ) : (
            <button
              onClick={() => onArchive(app.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 5, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-2)', fontSize: 12, cursor: 'pointer' }}
            >
              <Archive size={13} /> Archive
            </button>
          )}
          <button
            onClick={() => { if (window.confirm('Delete this application permanently?')) onDelete(app.id) }}
            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 5, border: '1px solid var(--red-dim)', background: 'transparent', color: 'var(--red)', fontSize: 12, cursor: 'pointer', marginLeft: 'auto' }}
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>
    </div>
  )
}
