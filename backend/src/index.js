require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const extractRouter = require('./routes/extract')

const app = express()
const PORT = process.env.PORT || 3001

// ─── Security ─────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || ['http://localhost:5173', 'http://localhost:4173'],
  methods: ['GET', 'POST'],
  credentials: true,
}))

// ─── Rate limiting ─────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,
  message: { error: 'Too many requests, please try again shortly.' },
})
app.use('/api/', limiter)

// ─── Body parsing ──────────────────────────────────────────────────
app.use(express.json({ limit: '2mb' }))

// ─── Routes ────────────────────────────────────────────────────────
app.use('/api', extractRouter)

// ─── Health check ──────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() })
})

// ─── Error handler ─────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Error]', err.message)
  res.status(500).json({ error: 'Internal server error', message: err.message })
})

app.listen(PORT, () => {
  console.log(`AppTrack backend running on port ${PORT}`)
})
