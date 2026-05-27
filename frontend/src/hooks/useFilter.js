import { useState, useMemo } from 'react'

export function useFilter(apps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [showArchived, setShowArchived] = useState(false)
  const [sortCol, setSortCol] = useState('updatedAt')
  const [sortDir, setSortDir] = useState(-1)

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()

    return apps
      .filter(a => {
        if (a.archived !== showArchived) return false
        if (priorityFilter !== 'all' && a.priority !== priorityFilter) return false
        if (statusFilter === 'active') {
          if (!['Applied', 'OA Pending', 'OA Completed', 'Interview', 'Assessment Centre', 'Final Round'].includes(a.status)) return false
        } else if (statusFilter !== 'all' && a.status !== statusFilter) return false
        if (!q) return true
        return [
          a.company, a.role, a.status, a.location || '',
          a.notesGeneral || '', a.notesInterview || '',
          a.notesRecruiter || '', a.salary || '',
        ].join(' ').toLowerCase().includes(q)
      })
      .sort((a, b) => {
        // Pinned always first
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
        const av = a[sortCol] ?? ''
        const bv = b[sortCol] ?? ''
        if (av < bv) return sortDir
        if (av > bv) return -sortDir
        return 0
      })
  }, [apps, search, statusFilter, priorityFilter, showArchived, sortCol, sortDir])

  const toggleSort = (col) => {
    if (sortCol === col) setSortDir(d => d * -1)
    else { setSortCol(col); setSortDir(-1) }
  }

  return {
    filtered,
    search, setSearch,
    statusFilter, setStatusFilter,
    priorityFilter, setPriorityFilter,
    showArchived, setShowArchived,
    sortCol, sortDir, toggleSort,
  }
}
