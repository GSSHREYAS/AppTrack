import { TIMELINE_STAGES } from './constants'

// ─── ID generation ────────────────────────────────────────────────
export function uid() {
  return Math.random().toString(36).slice(2, 10) + '_' + Date.now()
}

// ─── Date helpers ─────────────────────────────────────────────────
export function today() {
  return new Date().toISOString().slice(0, 10)
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch { return dateStr }
}

export function formatDateShort(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  } catch { return dateStr }
}

export function formatDateFull(d) {
  return new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

export function deadlineDaysLeft(dl) {
  if (!dl) return null
  const diff = Math.ceil((new Date(dl + 'T23:59:59') - new Date()) / 86400000)
  return diff
}

export function deadlineLabel(dl) {
  if (!dl) return ''
  const d = deadlineDaysLeft(dl)
  if (d < 0) return 'Overdue'
  if (d === 0) return 'Today'
  if (d === 1) return '1 day'
  if (d <= 14) return `${d} days`
  return formatDateShort(dl)
}

export function deadlineClass(dl) {
  if (!dl) return 'dl-ok'
  const d = deadlineDaysLeft(dl)
  if (d === null) return 'dl-ok'
  if (d <= 7) return 'dl-urgent'
  if (d <= 14) return 'dl-warn'
  return 'dl-ok'
}

export function relativeTime(ts) {
  if (!ts) return ''
  const diff = Date.now() - ts
  const mins = Math.round(diff / 60000)
  const hours = Math.round(diff / 3600000)
  const days = Math.round(diff / 86400000)
  const weeks = Math.round(days / 7)
  if (mins < 2) return 'Just now'
  if (hours < 1) return `${mins}m ago`
  if (days < 1) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  if (weeks < 8) return `${weeks}w ago`
  return formatDateShort(new Date(ts).toISOString().slice(0, 10))
}

// ─── Application factory ──────────────────────────────────────────
export function makeApp(fields = {}) {
  const now = Date.now()
  return {
    id: uid(),
    company: '',
    role: '',
    status: 'Saved',
    priority: 'Medium',
    deadline: '',
    appliedDate: '',
    location: '',
    salary: '',
    source: 'Direct',
    jobUrl: '',
    oaUrl: '',
    recruiterUrl: '',
    interviewUrl: '',
    careersUrl: '',
    notesGeneral: '',
    notesRecruiter: '',
    notesInterview: '',
    notesFollowUp: '',
    timeline: Object.fromEntries(TIMELINE_STAGES.map(s => [s, false])),
    timelineDates: {},
    timelineNotes: {},
    history: [],
    prepChecklist: { research: false, star: false, technical: false, link: false, cv: false },
    attachments: [],
    pinned: false,
    archived: false,
    createdAt: now,
    updatedAt: now,
    ...fields,
  }
}

// ─── Seed sample data with full structure ─────────────────────────
export function seedApps(samples) {
  const now = Date.now()
  return samples.map((s, i) => makeApp({
    ...s,
    id: uid(),
    createdAt: now - (samples.length - i) * 86400000 * 3,
    updatedAt: now - i * 86400000,
    history: [
      ...(s.appliedDate ? [{ date: formatDateFull(new Date(s.appliedDate)), text: 'Applied' }] : []),
      ...(s.status === 'Interview' ? [{ date: formatDateFull(new Date(now - 86400000 * 4)), text: 'Interview scheduled' }] : []),
      ...(s.status === 'Rejected' ? [{ date: formatDateFull(new Date(now - 86400000 * 2)), text: 'Rejected' }] : []),
    ],
    timeline: {
      Applied: !!s.appliedDate,
      OA: ['OA Completed', 'Interview', 'Assessment Centre', 'Final Round', 'Offer', 'Accepted', 'Rejected'].includes(s.status),
      Technical: ['Interview', 'Assessment Centre', 'Final Round', 'Offer', 'Accepted'].includes(s.status),
      'HR Screen': ['Assessment Centre', 'Final Round', 'Offer', 'Accepted'].includes(s.status),
      'Final Round': ['Final Round', 'Offer', 'Accepted'].includes(s.status),
      Offer: ['Offer', 'Accepted'].includes(s.status),
    },
  }))
}

// ─── localStorage helpers ─────────────────────────────────────────
const STORAGE_KEY = 'apptrack_v2'

export function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveToStorage(apps) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps))
  } catch (e) {
    console.warn('Storage write failed:', e)
  }
}

// ─── Export helpers ───────────────────────────────────────────────
export function appsToCSV(apps) {
  const headers = [
    'Company', 'Role', 'Status', 'Priority', 'Deadline',
    'Applied Date', 'Location', 'Salary', 'Source',
    'Job URL', 'Notes'
  ]
  const rows = apps.map(a => [
    a.company, a.role, a.status, a.priority,
    a.deadline || '', a.appliedDate || '',
    a.location || '', a.salary || '', a.source || '',
    a.jobUrl || '', a.notesGeneral || ''
  ])
  return [headers, ...rows]
    .map(r => r.map(c => `"${String(c || '').replace(/"/g, '""')}"`).join(','))
    .join('\n')
}

export function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

// ─── Import from CSV text ─────────────────────────────────────────
export function parseCSV(text) {
  const lines = text.split('\n').filter(Boolean)
  if (lines.length < 2) return []
  const now = Date.now()
  return lines.slice(1).map(line => {
    const cols = line.split(',').map(c => c.replace(/^"|"$/g, '').replace(/""/g, '"'))
    return makeApp({
      company: cols[0] || '',
      role: cols[1] || '',
      status: cols[2] || 'Saved',
      priority: cols[3] || 'Medium',
      deadline: cols[4] || '',
      appliedDate: cols[5] || '',
      location: cols[6] || '',
      salary: cols[7] || '',
      source: cols[8] || 'Other',
      jobUrl: cols[9] || '',
      notesGeneral: cols[10] || '',
      createdAt: now,
      updatedAt: now,
    })
  }).filter(a => a.company)
}

// ─── Notification helpers ─────────────────────────────────────────
export async function requestNotifications() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  const perm = await Notification.requestPermission()
  return perm === 'granted'
}

export function sendNotification(title, body, tag) {
  if (Notification.permission !== 'granted') return
  new Notification(title, { body, tag, icon: '/favicon.svg' })
}

export function checkDeadlineNotifications(apps) {
  apps.filter(a => !a.archived && a.deadline).forEach(a => {
    const d = deadlineDaysLeft(a.deadline)
    if (d === 1) sendNotification(`⚠️ Deadline tomorrow`, `${a.company} — ${a.role}`, `dl_${a.id}`)
    if (d === 0) sendNotification(`🔴 Deadline TODAY`, `${a.company} — ${a.role}`, `dl_today_${a.id}`)
  })
}
