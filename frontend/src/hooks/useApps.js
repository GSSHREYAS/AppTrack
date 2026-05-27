import { useState, useEffect, useCallback, useRef } from 'react'
import {
  loadFromStorage, saveToStorage, seedApps, makeApp, uid,
  formatDateFull, checkDeadlineNotifications
} from '../utils/helpers'
import { SAMPLE_DATA } from '../utils/constants'

export function useApps() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const saveTimer = useRef(null)

  // ─── Load on mount ─────────────────────────────────────────────
  useEffect(() => {
    const stored = loadFromStorage()
    if (stored && stored.length > 0) {
      setApps(stored)
    } else {
      setApps(seedApps(SAMPLE_DATA))
    }
    setLoading(false)
  }, [])

  // ─── Debounced save ────────────────────────────────────────────
  const debouncedSave = useCallback((updatedApps) => {
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => saveToStorage(updatedApps), 300)
  }, [])

  // ─── Save on change ────────────────────────────────────────────
  useEffect(() => {
    if (!loading) debouncedSave(apps)
  }, [apps, loading, debouncedSave])

  // ─── Notification check on mount ──────────────────────────────
  useEffect(() => {
    if (!loading && apps.length) checkDeadlineNotifications(apps)
  }, [loading])

  // ─── Mutators ──────────────────────────────────────────────────
  const addApp = useCallback((fields) => {
    const a = makeApp({ ...fields, createdAt: Date.now(), updatedAt: Date.now() })
    a.history = fields.appliedDate
      ? [{ date: formatDateFull(new Date()), text: 'Added and applied' }]
      : [{ date: formatDateFull(new Date()), text: 'Saved to tracker' }]
    setApps(prev => [a, ...prev])
    return a
  }, [])

  const updateApp = useCallback((id, patch) => {
    setApps(prev => prev.map(a => {
      if (a.id !== id) return a
      const updated = { ...a, ...patch, updatedAt: Date.now() }
      // Auto-log status changes
      if (patch.status && patch.status !== a.status) {
        updated.history = [
          ...(a.history || []),
          { date: formatDateFull(new Date()), text: `Status → ${patch.status}` }
        ]
      }
      return updated
    }))
  }, [])

  const archiveApp = useCallback((id) => {
    updateApp(id, { archived: true })
  }, [updateApp])

  const restoreApp = useCallback((id) => {
    updateApp(id, { archived: false })
  }, [updateApp])

  const deleteApp = useCallback((id) => {
    setApps(prev => prev.filter(a => a.id !== id))
  }, [])

  const togglePin = useCallback((id) => {
    setApps(prev => prev.map(a =>
      a.id === id ? { ...a, pinned: !a.pinned, updatedAt: Date.now() } : a
    ))
  }, [])

  const completeTimelineStage = useCallback((id, stage) => {
    setApps(prev => prev.map(a => {
      if (a.id !== id) return a
      const newTimeline = { ...a.timeline, [stage]: !a.timeline[stage] }
      const nowDone = newTimeline[stage]
      const history = [
        ...(a.history || []),
        { date: formatDateFull(new Date()), text: `${stage} ${nowDone ? 'completed' : 'marked incomplete'}` }
      ]
      return { ...a, timeline: newTimeline, history, updatedAt: Date.now() }
    }))
  }, [])

  const togglePrepItem = useCallback((id, key) => {
    setApps(prev => prev.map(a =>
      a.id !== id ? a : {
        ...a,
        prepChecklist: { ...a.prepChecklist, [key]: !a.prepChecklist?.[key] },
        updatedAt: Date.now()
      }
    ))
  }, [])

  const importApps = useCallback((imported) => {
    setApps(prev => {
      const existingIds = new Set(prev.map(a => a.id))
      const fresh = imported.filter(a => !existingIds.has(a.id))
      return [...prev, ...fresh]
    })
  }, [])

  const isDuplicate = useCallback((company, role, excludeId = null) => {
    return apps.some(a =>
      a.id !== excludeId &&
      !a.archived &&
      a.company.toLowerCase().trim() === company.toLowerCase().trim() &&
      a.role.toLowerCase().trim() === role.toLowerCase().trim()
    )
  }, [apps])

  return {
    apps,
    loading,
    addApp,
    updateApp,
    archiveApp,
    restoreApp,
    deleteApp,
    togglePin,
    completeTimelineStage,
    togglePrepItem,
    importApps,
    isDuplicate,
    setApps,
  }
}
