# ⚡ AppTrack — Graduate Job Application Tracker

A production-quality, Airtable/Linear-style job application tracker built for graduate job seekers managing 50–200+ applications. Dark SaaS UI, spreadsheet-first design, analytics, integrated calendar, and a backend job-extraction API.

---

## ✨ Feature Summary

| Feature | Details |
|---|---|
| **Spreadsheet tracker** | Inline editing, sort, filter, search, sticky headers, keyboard-friendly |
| **Side panel** | Full detail drawer — notes, links, timeline, checklist, activity log |
| **Status tracking** | 11 statuses with colour-coded badges |
| **Timeline stages** | Applied → OA → Technical → HR Screen → Final Round → Offer |
| **Interview prep** | Per-application checklist (research, STAR, technical, links) |
| **Analytics** | Status donut, applications over time, pipeline funnel, priority bar |
| **Calendar** | react-big-calendar with deadlines, interviews, applied dates |
| **Notifications** | Browser notifications + in-app notification centre |
| **Auto job extraction** | Paste URL → backend scrapes company/role/location/salary/deadline |
| **CSV import/export** | Import from Google Sheets CSV; export anytime |
| **JSON backup** | Full backup and restore |
| **Duplicate detection** | Warns when adding same company+role |
| **Archive / restore** | Soft-delete with full restore; archived apps stay in analytics |
| **Pin applications** | Starred apps always appear at top of table |
| **Deadline urgency** | Red < 7 days, yellow 7–14 days, normal otherwise |
| **Persistence** | All data in localStorage — no account needed |
| **Dark SaaS design** | DM Sans, subtle borders, smooth framer-motion animations |

---

## 🗂 Project Structure

```
apptrack/
├── frontend/                  # React + Vite app
│   ├── src/
│   │   ├── App.jsx            # Root — state orchestration, view routing
│   │   ├── main.jsx           # Entry point
│   │   ├── styles/
│   │   │   └── global.css     # Theme, tokens, badge classes
│   │   ├── components/
│   │   │   ├── Sidebar.jsx    # Collapsible nav + export/import buttons
│   │   │   ├── Topbar.jsx     # Search, filter tabs, notifications, Add button
│   │   │   ├── TrackerView.jsx   # Spreadsheet table (the main view)
│   │   │   ├── SidePanel.jsx     # Detail drawer
│   │   │   ├── AddModal.jsx      # Add application modal with URL extractor
│   │   │   ├── AnalyticsView.jsx # Recharts analytics
│   │   │   ├── CalendarView.jsx  # react-big-calendar
│   │   │   └── Snackbar.jsx      # Toast notifications
│   │   ├── hooks/
│   │   │   ├── useApps.js     # Central state: CRUD, persistence, history
│   │   │   ├── useFilter.js   # Search, filter, sort
│   │   │   └── useNotifications.js  # Deadline / follow-up alerts
│   │   └── utils/
│   │       ├── constants.js   # Statuses, colours, sample data
│   │       └── helpers.js     # Dates, CSV, storage, notifications
│   ├── index.html
│   ├── vite.config.js         # Dev proxy → backend :3001
│   ├── vercel.json            # Vercel deploy config
│   └── package.json
│
├── backend/                   # Node.js + Express API
│   ├── src/
│   │   ├── index.js           # Express app + CORS + rate limiting
│   │   └── routes/
│   │       └── extract.js     # POST /api/extract-job (axios + cheerio)
│   ├── railway.json           # Railway deploy config
│   ├── .env.example
│   └── package.json
│
├── package.json               # Root: concurrently dev script
├── .gitignore
└── README.md
```

---

## 🚀 Local Development

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Install dependencies

```bash
# From the project root
npm install          # installs concurrently
npm run install:all  # installs frontend + backend deps
```

Or manually:
```bash
cd frontend && npm install
cd ../backend && npm install
```

### 2. Configure environment

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend (only needed if changing the API URL)
cp frontend/.env.example frontend/.env
```

### 3. Run both together

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend:  http://localhost:3001
- The Vite dev server proxies `/api/*` → `localhost:3001` automatically.

### Run separately

```bash
npm run dev:frontend   # Vite dev server only
npm run dev:backend    # nodemon backend only
```

---

## 🌐 Deployment

### Frontend → Vercel

1. Push `frontend/` to a GitHub repo (or the whole monorepo)
2. Import into Vercel
3. Set **Root Directory** to `frontend`
4. Add environment variable:
   ```
   VITE_API_URL = https://your-backend.railway.app
   ```
5. Deploy — Vercel auto-detects Vite

### Backend → Railway

1. Push `backend/` to GitHub
2. Create a new Railway project → **Deploy from GitHub**
3. Set **Root Directory** to `backend`
4. Add environment variable in Railway:
   ```
   FRONTEND_URL = https://your-apptrack.vercel.app
   PORT = 3001
   ```
5. Railway auto-detects Node.js and starts `node src/index.js`

### Backend → Render (alternative)

1. New Web Service → connect your repo
2. Root directory: `backend`
3. Build command: `npm install`
4. Start command: `node src/index.js`
5. Add env vars as above

---

## 📥 Importing from Google Sheets

Export your current tracker as CSV with these columns (order matters):

```
Company, Role, Status, Priority, Deadline, Applied Date,
Location, Salary, Source, Job URL, Notes
```

In the app:
- Sidebar → **Import file** → select your `.csv`
- Or drag and drop

Status values must match exactly:
`Saved` `Applied` `OA Pending` `OA Completed` `Interview`
`Assessment Centre` `Final Round` `Offer` `Rejected` `Ghosted` `Accepted`

---

## 🔌 API Reference

### `POST /api/extract-job`

Scrapes a job posting URL and returns structured data.

**Request:**
```json
{ "url": "https://careers.example.com/job/12345" }
```

**Response:**
```json
{
  "company": "Deutsche Bank",
  "role": "Technology Graduate Programme",
  "location": "London, UK",
  "salary": "£47,000",
  "deadline": "2026-06-15",
  "description": "We are looking for...",
  "detectedStages": ["OA", "Technical", "Assessment Centre"],
  "extractedFrom": "careers.db.com"
}
```

**Notes:**
- Works on most public job boards (LinkedIn, Glassdoor, Indeed, company careers pages)
- Some boards (e.g. Workday, Greenhouse) block scrapers — fill manually in that case
- Rate limited to 30 requests/minute

### `GET /health`

Returns `{ status: "ok" }` — used by Railway/Render health checks.

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Click row | Open side panel |
| Click again | Close side panel |
| Tab | Navigate form fields |
| Enter | Submit add modal |
| Esc | Close modal |

---

## 🎨 Status Colour Reference

| Status | Colour |
|--------|--------|
| Saved | Grey |
| Applied | Blue |
| OA Pending | Amber |
| OA Completed | Green |
| Interview | Blue/Purple |
| Assessment Centre | Purple |
| Final Round | Purple |
| Offer | Green |
| Rejected | Red |
| Ghosted | Grey |
| Accepted | Green (outlined) |

---

## 🔧 Customisation

**Add a custom status:** Edit `STATUSES` array in `frontend/src/utils/constants.js` and add a corresponding badge class in `global.css`.

**Change deadline thresholds:** Edit `deadlineClass()` in `helpers.js` (currently: <7 days = red, 7–14 = yellow).

**Add timeline stages:** Edit `TIMELINE_STAGES` in `constants.js`.

**Change sample data:** Edit `SAMPLE_DATA` in `constants.js`.

---

## 📦 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend framework | React 18 + Vite |
| Animations | Framer Motion |
| Icons | Lucide React |
| Charts | Recharts |
| Calendar | react-big-calendar + date-fns |
| HTTP client | Axios |
| Backend | Node.js + Express |
| Scraping | Cheerio |
| Security | Helmet + express-rate-limit |
| Frontend deploy | Vercel |
| Backend deploy | Railway or Render |
| Storage | localStorage (no database required) |

---

## 🐛 Troubleshooting

**"Could not extract job data"**
The job board blocks scraping. Fill in details manually. Works best with direct company careers pages.

**Calendar not rendering**
Make sure `react-big-calendar/lib/css/react-big-calendar.css` is imported — it's done in `CalendarView.jsx`.

**CORS error in production**
Set `FRONTEND_URL` in your backend environment to exactly match your Vercel URL (no trailing slash).

**Data lost after clearing browser**
Use **Export JSON** from the sidebar before clearing. Re-import with **Import file**.

**Backend not starting on Railway**
Check that `PORT` env var is set in Railway dashboard. The app reads `process.env.PORT`.
