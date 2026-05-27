import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import TrackerView from './components/TrackerView'
import AnalyticsView from './components/AnalyticsView'
import CalendarView from './components/CalendarView'
import SidePanel from './components/SidePanel'
import AddModal from './components/AddModal'
import Snackbar from './components/Snackbar'
import { useApps } from './hooks/useApps'
import { useFilter } from './hooks/useFilter'
import { useNotifications } from './hooks/useNotifications'
import { appsToCSV, downloadFile, parseCSV, requestNotifications } from './utils/helpers'

export default function App() {
  const {
    apps, loading, addApp, updateApp, archiveApp, restoreApp,
    deleteApp, togglePin, completeTimelineStage, togglePrepItem,
    importApps, isDuplicate, setApps
  } = useApps()

  const filter = useFilter(apps)
  const { notifications, dismiss, dismissAll } = useNotifications(apps)

  const [view, setView] = useState('tracker')
  const [selectedId, setSelectedId] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [snack, setSnack] = useState(null)
  const [extracting, setExtracting] = useState(false)

  const selectedApp = apps.find(a => a.id === selectedId) || null

  const toast = useCallback((msg, type = 'info') => {
    setSnack({ msg, type, key: Date.now() })
  }, [])

  const handleSelect = useCallback((id) => {
    setSelectedId(prev => prev === id ? null : id)
  }, [])

  const handleAddSubmit = useCallback((fields) => {
    const app = addApp(fields)
    setShowAddModal(false)
    toast('Application added')
    setSelectedId(app.id)
  }, [addApp, toast])

  const handleUpdate = useCallback((id, patch) => {
    updateApp(id, patch)
  }, [updateApp])

  const handleArchive = useCallback((id) => {
    archiveApp(id)
    if (selectedId === id) setSelectedId(null)
    toast('Application archived')
  }, [archiveApp, selectedId, toast])

  const handleRestore = useCallback((id) => {
    restoreApp(id)
    toast('Application restored')
  }, [restoreApp, toast])

  const handleDelete = useCallback((id) => {
    deleteApp(id)
    if (selectedId === id) setSelectedId(null)
    toast('Deleted')
  }, [deleteApp, selectedId, toast])

  const handleExportCSV = useCallback(() => {
    const active = apps.filter(a => !a.archived)
    downloadFile(appsToCSV(active), 'applications.csv', 'text/csv')
    toast('CSV exported')
  }, [apps, toast])

  const handleExportJSON = useCallback(() => {
    downloadFile(JSON.stringify(apps, null, 2), 'apptrack-backup.json', 'application/json')
    toast('JSON backup exported')
  }, [apps, toast])

  const handleImport = useCallback((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const text = e.target.result
        if (file.name.endsWith('.json')) {
          const data = JSON.parse(text)
          if (Array.isArray(data)) {
            importApps(data)
            toast(`Imported ${data.length} applications`)
          }
        } else {
          const parsed = parseCSV(text)
          importApps(parsed)
          toast(`Imported ${parsed.length} applications from CSV`)
        }
      } catch {
        toast('Import failed — invalid file', 'error')
      }
    }
    reader.readAsText(file)
  }, [importApps, toast])

  const handleExtractJob = useCallback(async (url) => {
    setExtracting(true)
    try {
      const res = await fetch('/api/extract-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      })
      if (!res.ok) throw new Error('Extraction failed')
      const data = await res.json()
      return data
    } catch {
      toast('Could not extract job data — fill manually', 'warn')
      return null
    } finally {
      setExtracting(false)
    }
  }, [toast])

  const handleEnableNotifications = useCallback(async () => {
    const ok = await requestNotifications()
    toast(ok ? 'Notifications enabled' : 'Notifications blocked by browser')
  }, [toast])

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 28, marginBottom: 12 }}>⚡</div>
          <div>Loading AppTrack...</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar
        view={view}
        setView={setView}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        notifications={notifications}
        onExportCSV={handleExportCSV}
        onExportJSON={handleExportJSON}
        onImport={handleImport}
        onEnableNotifications={handleEnableNotifications}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Topbar
          filter={filter}
          apps={apps}
          view={view}
          notifications={notifications}
          onDismiss={dismiss}
          onDismissAll={dismissAll}
          onAddApp={() => setShowAddModal(true)}
        />

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <AnimatePresence mode="wait">
              {view === 'tracker' && (
                <motion.div key="tracker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <TrackerView
                    apps={filter.filtered}
                    allApps={apps}
                    filter={filter}
                    selectedId={selectedId}
                    onSelect={handleSelect}
                    onTogglePin={togglePin}
                    onArchive={handleArchive}
                    onUpdate={handleUpdate}
                    onAddApp={() => setShowAddModal(true)}
                  />
                </motion.div>
              )}
              {view === 'analytics' && (
                <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} style={{ flex: 1, overflow: 'auto' }}>
                  <AnalyticsView apps={apps.filter(a => !a.archived)} />
                </motion.div>
              )}
              {view === 'calendar' && (
                <motion.div key="calendar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} style={{ flex: 1, overflow: 'hidden' }}>
                  <CalendarView apps={apps.filter(a => !a.archived)} onSelectApp={handleSelect} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {selectedApp && (
              <motion.div
                key="panel"
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 30, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <SidePanel
                  app={selectedApp}
                  onClose={() => setSelectedId(null)}
                  onUpdate={handleUpdate}
                  onArchive={handleArchive}
                  onRestore={handleRestore}
                  onDelete={handleDelete}
                  onCompleteStage={completeTimelineStage}
                  onTogglePrepItem={togglePrepItem}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <AddModal
            onClose={() => setShowAddModal(false)}
            onSubmit={handleAddSubmit}
            onExtract={handleExtractJob}
            isDuplicate={isDuplicate}
            extracting={extracting}
          />
        )}
      </AnimatePresence>

      <Snackbar snack={snack} />
    </div>
  )
}
