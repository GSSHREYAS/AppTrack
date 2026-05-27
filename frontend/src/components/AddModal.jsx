import React, { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { X, Link, Loader, AlertTriangle } from 'lucide-react'
import { STATUSES, PRIORITIES, SOURCES } from '../utils/constants'

const Fg = ({ label, required, children, fullWidth }) => (
  <div style={{ gridColumn: fullWidth ? '1 / -1' : undefined }}>
    <label style={{ display: 'block', fontSize: 11, color: 'var(--text-3)', marginBottom: 4, fontWeight: 500 }}>
      {label}{required && <span style={{ color: 'var(--red)', marginLeft: 2 }}>*</span>}
    </label>
    {children}
  </div>
)

const Inp = (props) => (
  <input {...props} style={{ width: '100%', padding: '7px 10px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 5, color: 'var(--text-1)', fontSize: 13, ...props.style }} />
)

const Sel = ({ children, ...props }) => (
  <select {...props} style={{ width: '100%', padding: '7px 10px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 5, color: 'var(--text-1)', fontSize: 13 }}>
    {children}
  </select>
)

export default function AddModal({ onClose, onSubmit, onExtract, isDuplicate, extracting }) {
  const [form, setForm] = useState({
    company: '', role: '', status: 'Saved', priority: 'High',
    deadline: '', appliedDate: '', location: '', salary: '',
    source: 'Direct', jobUrl: '', notesGeneral: '',
  })
  const [extractUrl, setExtractUrl] = useState('')
  const [dupWarning, setDupWarning] = useState(false)
  const [errors, setErrors] = useState({})

  const set = (field) => (e) => {
    const val = typeof e === 'string' ? e : e.target.value
    setForm(prev => ({ ...prev, [field]: val }))
  }

  useEffect(() => {
    if (form.company && form.role) {
      setDupWarning(isDuplicate(form.company, form.role))
    } else {
      setDupWarning(false)
    }
  }, [form.company, form.role, isDuplicate])

  const handleExtract = useCallback(async () => {
    if (!extractUrl) return
    const data = await onExtract(extractUrl)
    if (data) {
      setForm(prev => ({
        ...prev,
        company: data.company || prev.company,
        role: data.role || prev.role,
        location: data.location || prev.location,
        salary: data.salary || prev.salary,
        deadline: data.deadline || prev.deadline,
        notesGeneral: data.description ? data.description.slice(0, 200) : prev.notesGeneral,
        jobUrl: extractUrl,
      }))
    }
  }, [extractUrl, onExtract])

  const validate = () => {
    const e = {}
    if (!form.company.trim()) e.company = 'Required'
    if (!form.role.trim()) e.role = 'Required'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = () => {
    if (!validate()) return
    onSubmit(form)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.15 }}
        style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, width: '100%', maxWidth: 540, maxHeight: '88vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
      >
        {/* Header */}
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600 }}>Add application</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', display: 'flex', padding: 4 }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 18 }}>
          {/* Auto-extract section */}
          <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-2)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Link size={12} /> Auto-fill from job URL
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                value={extractUrl}
                onChange={e => setExtractUrl(e.target.value)}
                placeholder="Paste job posting URL..."
                style={{ flex: 1, padding: '6px 9px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 5, color: 'var(--text-1)', fontSize: 12 }}
                onKeyDown={e => e.key === 'Enter' && handleExtract()}
              />
              <button
                onClick={handleExtract}
                disabled={!extractUrl || extracting}
                style={{ padding: '6px 12px', borderRadius: 5, background: 'var(--accent)', border: 'none', color: '#fff', fontSize: 12, cursor: extractUrl && !extracting ? 'pointer' : 'not-allowed', opacity: (!extractUrl || extracting) ? 0.6 : 1, display: 'flex', alignItems: 'center', gap: 5 }}
              >
                {extracting ? <><Loader size={12} style={{ animation: 'spin 1s linear infinite' }} /> Extracting...</> : 'Extract'}
              </button>
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 5 }}>
              Requires backend running. Works with most job boards.
            </div>
          </div>

          {/* Duplicate warning */}
          {dupWarning && (
            <div style={{ background: 'var(--yellow-dim)', border: '1px solid rgba(245,166,35,0.3)', borderRadius: 6, padding: '8px 12px', marginBottom: 12, display: 'flex', gap: 7, alignItems: 'center', fontSize: 12, color: 'var(--yellow)' }}>
              <AlertTriangle size={13} /> A similar application already exists — check before adding.
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Fg label="Company" required>
              <Inp value={form.company} onChange={set('company')} placeholder="Google" style={errors.company ? { borderColor: 'var(--red)' } : {}} />
              {errors.company && <span style={{ fontSize: 10, color: 'var(--red)' }}>Required</span>}
            </Fg>
            <Fg label="Role" required>
              <Inp value={form.role} onChange={set('role')} placeholder="Data Analyst Graduate" style={errors.role ? { borderColor: 'var(--red)' } : {}} />
              {errors.role && <span style={{ fontSize: 10, color: 'var(--red)' }}>Required</span>}
            </Fg>

            <Fg label="Status">
              <Sel value={form.status} onChange={set('status')}>{STATUSES.map(s => <option key={s}>{s}</option>)}</Sel>
            </Fg>
            <Fg label="Priority">
              <Sel value={form.priority} onChange={set('priority')}>{PRIORITIES.map(p => <option key={p}>{p}</option>)}</Sel>
            </Fg>

            <Fg label="Deadline">
              <Inp type="date" value={form.deadline} onChange={set('deadline')} />
            </Fg>
            <Fg label="Applied date">
              <Inp type="date" value={form.appliedDate} onChange={set('appliedDate')} />
            </Fg>

            <Fg label="Location">
              <Inp value={form.location} onChange={set('location')} placeholder="London / Remote / Hybrid" />
            </Fg>
            <Fg label="Salary">
              <Inp value={form.salary} onChange={set('salary')} placeholder="£35,000" />
            </Fg>

            <Fg label="Source">
              <Sel value={form.source} onChange={set('source')}>{SOURCES.map(s => <option key={s}>{s}</option>)}</Sel>
            </Fg>
            <Fg label="Job URL">
              <Inp type="url" value={form.jobUrl} onChange={set('jobUrl')} placeholder="https://..." />
            </Fg>

            <Fg label="Notes" fullWidth>
              <textarea
                value={form.notesGeneral}
                onChange={set('notesGeneral')}
                placeholder="Any initial notes..."
                rows={2}
                style={{ width: '100%', padding: '7px 10px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 5, color: 'var(--text-1)', fontSize: 13, resize: 'vertical', fontFamily: 'var(--font-sans)' }}
              />
            </Fg>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8, justifyContent: 'flex-end', flexShrink: 0 }}>
          <button onClick={onClose} style={{ padding: '7px 16px', borderRadius: 6, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-2)', fontSize: 13, cursor: 'pointer' }}>
            Cancel
          </button>
          <button onClick={handleSubmit} style={{ padding: '7px 20px', borderRadius: 6, border: 'none', background: 'var(--accent)', color: '#fff', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
            Add application
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
