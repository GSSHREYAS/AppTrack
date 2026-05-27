import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, AlertTriangle, Info } from 'lucide-react'

const ICONS = {
  info: Info,
  success: CheckCircle,
  error: XCircle,
  warn: AlertTriangle,
}

const COLORS = {
  info: 'var(--accent)',
  success: 'var(--green)',
  error: 'var(--red)',
  warn: 'var(--yellow)',
}

export default function Snackbar({ snack }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!snack) return
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 2800)
    return () => clearTimeout(t)
  }, [snack?.key])

  const Icon = snack ? (ICONS[snack.type] || Info) : Info
  const color = snack ? (COLORS[snack.type] || 'var(--accent)') : 'var(--accent)'

  return (
    <AnimatePresence>
      {visible && snack && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.2 }}
          style={{
            position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
            background: 'var(--bg-raised)', border: '1px solid var(--border)',
            borderRadius: 8, padding: '10px 16px',
            display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 13, fontWeight: 500, color: 'var(--text-1)',
            boxShadow: 'var(--shadow-md)', zIndex: 300,
            whiteSpace: 'nowrap',
          }}
        >
          <Icon size={14} color={color} />
          {snack.msg}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
