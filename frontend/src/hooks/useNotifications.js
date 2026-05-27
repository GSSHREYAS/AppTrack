import { useState, useCallback, useMemo } from 'react'
import { deadlineDaysLeft } from '../utils/helpers'

export function useNotifications(apps) {
  const [dismissed, setDismissed] = useState(new Set())

  const notifications = useMemo(() => {
    const items = []
    const now = new Date()

    apps.filter(a => !a.archived).forEach(a => {
      // Deadline alerts
      if (a.deadline) {
        const d = deadlineDaysLeft(a.deadline)
        if (d === 0 && !dismissed.has(`dl0_${a.id}`)) {
          items.push({ id: `dl0_${a.id}`, type: 'urgent', icon: '🔴', text: `Deadline TODAY — ${a.company}`, appId: a.id })
        } else if (d === 1 && !dismissed.has(`dl1_${a.id}`)) {
          items.push({ id: `dl1_${a.id}`, type: 'warn', icon: '⚠️', text: `Deadline tomorrow — ${a.company}`, appId: a.id })
        } else if (d !== null && d > 0 && d <= 3 && !dismissed.has(`dl3_${a.id}`)) {
          items.push({ id: `dl3_${a.id}`, type: 'info', icon: '📅', text: `Deadline in ${d} days — ${a.company}`, appId: a.id })
        }
      }

      // OA pending nudge
      if (a.status === 'OA Pending' && a.updatedAt) {
        const daysSince = Math.floor((Date.now() - a.updatedAt) / 86400000)
        if (daysSince >= 3 && !dismissed.has(`oa_${a.id}`)) {
          items.push({ id: `oa_${a.id}`, type: 'info', icon: '📝', text: `OA pending for ${daysSince}d — ${a.company}`, appId: a.id })
        }
      }

      // Follow-up nudge (applied > 14 days, no movement)
      if (a.status === 'Applied' && a.appliedDate) {
        const daysSince = Math.floor((Date.now() - new Date(a.appliedDate + 'T00:00:00')) / 86400000)
        if (daysSince >= 14 && !dismissed.has(`fu_${a.id}`)) {
          items.push({ id: `fu_${a.id}`, type: 'info', icon: '💬', text: `Consider following up — ${a.company} (${daysSince}d)`, appId: a.id })
        }
      }
    })

    return items.slice(0, 10)
  }, [apps, dismissed])

  const dismiss = useCallback((id) => {
    setDismissed(prev => new Set([...prev, id]))
  }, [])

  const dismissAll = useCallback(() => {
    setDismissed(new Set(notifications.map(n => n.id)))
  }, [notifications])

  return { notifications, dismiss, dismissAll }
}
