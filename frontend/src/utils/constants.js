// ─── Statuses ─────────────────────────────────────────────────────
export const STATUSES = [
  'Saved', 'Applied', 'OA Pending', 'OA Completed',
  'Interview', 'Assessment Centre', 'Final Round',
  'Offer', 'Rejected', 'Ghosted', 'Accepted'
]

export const STATUS_BADGE = {
  'Saved':             'badge-saved',
  'Applied':           'badge-applied',
  'OA Pending':        'badge-oa-pending',
  'OA Completed':      'badge-oa-comp',
  'Interview':         'badge-interview',
  'Assessment Centre': 'badge-ac',
  'Final Round':       'badge-final',
  'Offer':             'badge-offer',
  'Rejected':          'badge-rejected',
  'Ghosted':           'badge-ghosted',
  'Accepted':          'badge-accepted',
}

export const PRIORITY_BADGE = {
  High:   'badge-high',
  Medium: 'badge-medium',
  Low:    'badge-low',
}

// ─── Timeline stages ──────────────────────────────────────────────
export const TIMELINE_STAGES = [
  'Applied', 'OA', 'Technical', 'HR Screen', 'Final Round', 'Offer'
]

// ─── Priorities ───────────────────────────────────────────────────
export const PRIORITIES = ['High', 'Medium', 'Low']

// ─── Sources ──────────────────────────────────────────────────────
export const SOURCES = [
  'Direct', 'LinkedIn', 'Glassdoor', 'Indeed', 'Referral',
  'Careers Fair', 'University Portal', 'Other'
]

// ─── Filter groups ────────────────────────────────────────────────
export const FILTER_TABS = [
  { label: 'All',        value: 'all' },
  { label: 'Active',     value: 'active' },
  { label: 'Applied',    value: 'Applied' },
  { label: 'Interviews', value: 'Interview' },
  { label: 'OA',         value: 'OA Pending' },
  { label: 'Offers',     value: 'Offer' },
  { label: 'Rejected',   value: 'Rejected' },
]

// ─── Prep checklist items ─────────────────────────────────────────
export const PREP_ITEMS = [
  { key: 'research',  label: 'Research company background & values' },
  { key: 'star',      label: 'Prepare STAR stories for competencies' },
  { key: 'technical', label: 'Practice technical / case questions' },
  { key: 'link',      label: 'Check and test meeting / portal link' },
  { key: 'cv',        label: 'Review CV sent with application' },
]

// ─── Sample data ──────────────────────────────────────────────────
export const SAMPLE_DATA = [
  {
    company: 'Deutsche Bank', role: 'Technology Graduate Programme',
    status: 'OA Pending', priority: 'High',
    deadline: '2026-06-15', appliedDate: '2026-05-15',
    location: 'London', salary: '£47,000',
    jobUrl: 'https://careers.db.com',
    notesGeneral: 'Codility assessment — Python algorithms + PostgreSQL 9.4. Avoid aliases in ORDER BY.',
    pinned: true,
  },
  {
    company: 'Allianz', role: 'Graduate Programme — Data & Analytics',
    status: 'Interview', priority: 'High',
    deadline: '2026-06-20', appliedDate: '2026-05-01',
    location: 'London', salary: '£42,000',
    jobUrl: 'https://careers.allianz.com',
    notesGeneral: 'Completed slider & scenario OA. First interview scheduled 28 May.',
    pinned: false,
  },
  {
    company: 'Bupa Dental Care', role: 'Receptionist — Bristol Whitchurch',
    status: 'Applied', priority: 'Medium',
    deadline: '2026-06-05', appliedDate: '2026-05-20',
    location: 'Bristol', salary: '£24,500',
    jobUrl: 'https://jobs.bupa.co.uk',
    notesGeneral: 'Tailored CV highlighting customer service at Sainsbury\'s + prior receptionist experience.',
    pinned: false,
  },
  {
    company: 'KPMG', role: 'Data & Analytics Graduate',
    status: 'Rejected', priority: 'High',
    deadline: '2026-04-30', appliedDate: '2026-04-01',
    location: 'London', salary: '£38,000',
    jobUrl: 'https://kpmg.com/uk/careers',
    notesGeneral: 'Rejected at OA stage. Feedback: improve numerical reasoning speed.',
    pinned: false,
  },
  {
    company: 'Barclays', role: 'Technology Analyst — Data Science',
    status: 'Saved', priority: 'Medium',
    deadline: '2026-07-01', appliedDate: '',
    location: 'London / Manchester', salary: '£45,000',
    jobUrl: 'https://barclays.com/careers',
    notesGeneral: 'Need to apply — strong match for MSc Data Science profile.',
    pinned: false,
  },
  {
    company: 'Lloyds Banking Group', role: 'Data Science Graduate',
    status: 'Ghosted', priority: 'Low',
    deadline: '2026-03-31', appliedDate: '2026-03-01',
    location: 'Edinburgh / London', salary: '£36,000',
    jobUrl: 'https://lloydsbankinggrouptalent.com',
    notesGeneral: 'Applied March. No response after 8 weeks.',
    pinned: false,
  },
]
