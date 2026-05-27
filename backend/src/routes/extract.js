const express = require('express')
const axios = require('axios')
const cheerio = require('cheerio')

const router = express.Router()

// ─── Allowed domains (expand as needed) ───────────────────────────
const ALLOWED_PROTOCOLS = ['http:', 'https:']

function validateUrl(rawUrl) {
  try {
    const u = new URL(rawUrl)
    if (!ALLOWED_PROTOCOLS.includes(u.protocol)) throw new Error('Invalid protocol')
    // Block private/internal IPs
    const host = u.hostname
    if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) {
      throw new Error('Private addresses not allowed')
    }
    return u
  } catch (e) {
    throw new Error('Invalid URL: ' + e.message)
  }
}

// ─── Text extractors ──────────────────────────────────────────────
function extractCompany($, url) {
  const selectors = [
    '[data-testid="employer-name"]',
    '.employer-name', '.company-name', '.org-name',
    'meta[property="og:site_name"]',
    'meta[name="author"]',
  ]
  for (const sel of selectors) {
    const el = $(sel)
    const val = el.attr('content') || el.text()
    if (val && val.trim().length > 0 && val.trim().length < 100) {
      return val.trim()
    }
  }
  // Fallback: extract from domain
  try {
    const host = new URL(url).hostname.replace('www.', '').split('.')[0]
    return host.charAt(0).toUpperCase() + host.slice(1)
  } catch { return '' }
}

function extractRole($) {
  const selectors = [
    'h1',
    '[data-testid="job-title"]',
    '.job-title', '.role-title', '.position-title',
    'meta[property="og:title"]',
    'title',
  ]
  for (const sel of selectors) {
    const el = $(sel).first()
    const val = el.attr('content') || el.text()
    if (val && val.trim().length > 0 && val.trim().length < 200) {
      // Clean up common patterns
      return val.trim()
        .replace(/\s*[-|–]\s*.*$/, '')  // Remove " - Company Name" suffix
        .replace(/\s*\|.*$/, '')
        .trim()
    }
  }
  return ''
}

function extractLocation($) {
  const selectors = [
    '[data-testid="job-location"]',
    '.job-location', '.location', '[class*="location"]',
    'meta[name="job:location"]',
  ]
  for (const sel of selectors) {
    const el = $(sel).first()
    const val = el.attr('content') || el.text()
    if (val && val.trim().length > 0 && val.trim().length < 150) {
      return val.trim()
    }
  }
  return ''
}

function extractSalary($, bodyText) {
  // Try structured selectors
  const selectors = ['.salary', '.compensation', '[data-testid="salary"]', '[class*="salary"]', '[class*="wage"]']
  for (const sel of selectors) {
    const val = $(sel).first().text().trim()
    if (val && val.length < 80) return val
  }
  // Regex from body text
  const salaryPatterns = [
    /£[\d,]+(?:,\d{3})*(?:\s*[-–to]+\s*£[\d,]+(?:,\d{3})*)?(?:\s*(?:per year|pa|p\.a\.|k))?/i,
    /\$[\d,]+(?:,\d{3})*(?:\s*[-–to]+\s*\$[\d,]+(?:,\d{3})*)?(?:\s*(?:per year|k))?/i,
  ]
  for (const pattern of salaryPatterns) {
    const m = bodyText.match(pattern)
    if (m) return m[0].slice(0, 60)
  }
  return ''
}

function extractDeadline($, bodyText) {
  const selectors = ['.deadline', '.closing-date', '[data-testid="deadline"]', '[class*="closing"]', '[class*="deadline"]']
  for (const sel of selectors) {
    const val = $(sel).first().text().trim()
    if (val && val.length < 60) return val
  }
  // Regex from body
  const patterns = [
    /(?:closing date|deadline|apply by|applications? close)[:\s]+([A-Z][a-z]+ \d{1,2},? \d{4}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
  ]
  for (const p of patterns) {
    const m = bodyText.match(p)
    if (m && m[1]) {
      // Try to parse to ISO date
      try {
        const d = new Date(m[1])
        if (!isNaN(d)) return d.toISOString().slice(0, 10)
      } catch {}
      return m[1]
    }
  }
  return ''
}

function extractDescription($) {
  const selectors = [
    '[data-testid="job-description"]',
    '.job-description', '#job-description',
    '[class*="description"]', '.job-details', '.vacancy-description',
  ]
  for (const sel of selectors) {
    const el = $(sel).first()
    if (el.length) {
      const text = el.text().replace(/\s+/g, ' ').trim()
      if (text.length > 50) return text.slice(0, 500)
    }
  }
  return ''
}

function detectTimelineStages(text) {
  const lower = text.toLowerCase()
  const stages = []
  if (/online assessment|aptitude test|codility|hackerrank|pymetrics/.test(lower)) stages.push('OA')
  if (/technical interview|technical screen/.test(lower)) stages.push('Technical')
  if (/assessment cent(?:re|er)|ac day/.test(lower)) stages.push('Assessment Centre')
  if (/final interview|partner interview|executive interview/.test(lower)) stages.push('Final Round')
  if (/video interview|hirevue|one-way video/.test(lower)) stages.push('Video Interview')
  return stages
}

// ─── Main extraction endpoint ─────────────────────────────────────
router.post('/extract-job', async (req, res) => {
  const { url } = req.body

  if (!url) {
    return res.status(400).json({ error: 'URL is required' })
  }

  let parsedUrl
  try {
    parsedUrl = validateUrl(url)
  } catch (e) {
    return res.status(400).json({ error: e.message })
  }

  try {
    const response = await axios.get(url, {
      timeout: 10000,
      maxRedirects: 5,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-GB,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate',
      },
      responseType: 'text',
    })

    const html = response.data
    const $ = cheerio.load(html)

    // Remove script/style noise
    $('script, style, nav, footer, header').remove()

    const bodyText = $('body').text().replace(/\s+/g, ' ')

    const result = {
      company:    extractCompany($, url),
      role:       extractRole($),
      location:   extractLocation($),
      salary:     extractSalary($, bodyText),
      deadline:   extractDeadline($, bodyText),
      description: extractDescription($),
      detectedStages: detectTimelineStages(bodyText),
      extractedFrom: parsedUrl.hostname,
    }

    console.log(`[Extract] ${url} → company="${result.company}" role="${result.role}"`)
    res.json(result)

  } catch (err) {
    console.error('[Extract error]', err.message)

    if (err.code === 'ECONNABORTED' || err.message.includes('timeout')) {
      return res.status(408).json({ error: 'Request timed out', message: 'The job page took too long to load.' })
    }
    if (err.response?.status === 403) {
      return res.status(403).json({ error: 'Access blocked', message: 'This job board blocks automated access. Please fill in the details manually.' })
    }
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'Page not found', message: 'The job posting URL returned a 404.' })
    }

    res.status(500).json({ error: 'Extraction failed', message: err.message })
  }
})

// ─── Proxy health check ───────────────────────────────────────────
router.get('/health', (req, res) => res.json({ ok: true }))

module.exports = router
