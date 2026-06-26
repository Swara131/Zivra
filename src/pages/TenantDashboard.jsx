import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Sidebar from '../components/Sidebar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  footfallWeekly,
  revenueMonthly,
  stores,
  tenantComplaints,
} from '../data/mockData.js'

const TABS = [
  { id: 'overview', label: 'Store Overview' },
  { id: 'footfall', label: 'Footfall Analytics' },
  { id: 'revenue', label: 'Revenue Report' },
  { id: 'complaints', label: 'Complaints' },
  { id: 'lease', label: 'Lease Info' },
  { id: 'insights', label: 'AI Insights' },
]

const sidebarItems = [
  {
    label: 'Dashboard',
    to: '/tenant',
    end: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25A2.25 2.25 0 0 1 13.5 8.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25a2.25 2.25 0 0 1-2.25-2.25v-2.25Z" />
      </svg>
    ),
  },
  {
    label: 'Home',
    to: '/',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    ),
  },
]

const tenantStore = stores[0]

const storeMetrics = [
  { label: 'Store Unit', value: 'G-14', detail: 'Ground floor, Zone A' },
  { label: 'Floor Area', value: '2,400 sq ft', detail: 'Including back storage' },
  { label: 'Staff on Shift', value: '12', detail: '4 cashiers, 8 floor staff' },
  { label: 'Today\'s Sales', value: '₹1,84,500', detail: '+8.2% vs yesterday' },
  { label: 'Avg. Dwell Time', value: '18 min', detail: 'Per visitor session' },
  { label: 'Customer Rating', value: '4.6 / 5', detail: 'Based on 128 reviews' },
]

const mockStoreSalesData = {
  store: tenantStore,
  metrics: storeMetrics,
  weeklyFootfall: footfallWeekly,
  monthlyRevenue: revenueMonthly,
}

function parseInsightCards(text) {
  const insightLines = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /INSIGHT:/i.test(line))

  if (insightLines.length > 0) {
    return insightLines.map((line, index) => {
      const content = line.replace(/^.*?INSIGHT:\s*/i, '')
      const [title, ...descriptionParts] = content.split('|')

      return {
        id: index,
        title: title?.trim() || `Insight ${index + 1}`,
        description: descriptionParts.join('|').trim() || content.trim(),
      }
    })
  }

  const paragraphs = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)

  if (paragraphs.length > 1) {
    return paragraphs.map((block, index) => ({
      id: index,
      title: `Insight ${index + 1}`,
      description: block.replace(/^[-•*\d.)]+\s*/, ''),
    }))
  }

  return [{ id: 0, title: 'AI Summary', description: text.trim() }]
}

function buildInsightsPrompt() {
  return `You are a retail analytics assistant for Zivra Mall tenants.

Analyze the following store sales and performance data, then provide exactly 4 concise, actionable business insights.

Format each insight on its own line like this:
INSIGHT: Short Title|One or two sentence recommendation.

Store data:
${JSON.stringify(mockStoreSalesData, null, 2)}`
}

const STATUS_STYLES = {
  Open: 'bg-amber-500/20 text-amber-300 ring-amber-500/30',
  'In Progress': 'bg-purple-600/20 text-purple-300 ring-purple-500/30',
  Resolved: 'bg-emerald-500/20 text-emerald-300 ring-emerald-500/30',
}

const chartTooltipStyle = {
  contentStyle: {
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '0.5rem',
    color: '#e2e8f0',
  },
  labelStyle: { color: '#c4b5fd' },
}

function formatRevenue(value) {
  if (value >= 1000000) {
    return `₹${(value / 1000000).toFixed(2)}M`
  }
  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(0)}K`
  }
  return `₹${value}`
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function TenantDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [complaints, setComplaints] = useState(tenantComplaints)
  const [complaintSubject, setComplaintSubject] = useState('')
  const [complaintDescription, setComplaintDescription] = useState('')
  const [insights, setInsights] = useState([])
  const [isLoadingInsights, setIsLoadingInsights] = useState(false)
  const [insightsError, setInsightsError] = useState('')
  const { email } = useAuth()

  function handleComplaintSubmit(event) {
    event.preventDefault()

    const subject = complaintSubject.trim()
    if (!subject) return

    setComplaints((prev) => [
      {
        id: Date.now(),
        tenant: tenantStore.name,
        subject,
        description: complaintDescription.trim(),
        status: 'Open',
        submittedOn: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ])

    setComplaintSubject('')
    setComplaintDescription('')
  }

  async function generateInsights() {
    if (isLoadingInsights) return

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY
    if (!apiKey) {
      setInsightsError('Missing API key. Add VITE_GEMINI_API_KEY to your .env file.')
      return
    }

    setInsightsError('')
    setIsLoadingInsights(true)

    const prompt = buildInsightsPrompt()

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        },
      )

      if (!response.ok) {
        throw new Error('Failed to generate insights.')
      }

      const data = await response.json()
      const reply =
        data.candidates?.[0]?.content?.parts?.[0]?.text ??
        'Unable to generate insights. Please try again.'

      setInsights(parseInsightCards(reply))
    } catch {
      setInsightsError('Something went wrong. Please try again in a moment.')
    } finally {
      setIsLoadingInsights(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 pt-16 text-slate-100">
      <Sidebar items={sidebarItems} />

      <div className="ml-16 md:ml-64">
        <header className="sticky top-16 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
          <div className="px-4 py-4 sm:px-6">
            <p className="text-sm font-medium text-purple-400">Tenant Portal</p>
            <h1 className="text-lg font-bold tracking-tight sm:text-2xl">{tenantStore.name}</h1>
            {email && <p className="mt-1 truncate text-sm text-slate-400">{email}</p>}
          </div>

          <nav className="flex gap-1 overflow-x-auto px-4 pb-0 sm:px-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`shrink-0 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors sm:px-4 sm:py-3 sm:text-sm ${
                  activeTab === id
                    ? 'border-purple-500 text-purple-400'
                    : 'border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </header>

        <main className="px-4 py-6 sm:px-6 sm:py-8">
          {activeTab === 'overview' && (
            <section>
              <h2 className="mb-6 text-lg font-semibold text-white">Store Overview</h2>

              <article className="mb-6 rounded-xl border border-purple-500/30 bg-gradient-to-br from-slate-900 to-purple-950/30 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">{tenantStore.name}</h3>
                    <p className="mt-1 text-sm text-purple-300">{tenantStore.category}</p>
                  </div>
                  <span className="rounded-full bg-purple-600/20 px-3 py-1 text-xs font-medium text-purple-300">
                    {tenantStore.floor} Floor
                  </span>
                </div>
                <p className="mt-4 text-sm text-slate-400">
                  <span className="text-slate-500">Operating hours:</span> {tenantStore.timing}
                </p>
              </article>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {storeMetrics.map((metric) => (
                  <article
                    key={metric.label}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition-colors hover:border-purple-500/40"
                  >
                    <p className="text-sm text-slate-400">{metric.label}</p>
                    <p className="mt-2 text-2xl font-bold text-white">{metric.value}</p>
                    <p className="mt-1 text-xs text-purple-300/80">{metric.detail}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'footfall' && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-white">Footfall Analytics</h2>
              <p className="mb-6 text-sm text-slate-400">Weekly visitor traffic near your store zone</p>

              <article className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={footfallWeekly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="day" stroke="#94a3b8" tickLine={false} axisLine={{ stroke: '#334155' }} />
                      <YAxis
                        stroke="#94a3b8"
                        tickLine={false}
                        axisLine={{ stroke: '#334155' }}
                        tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                      />
                      <Tooltip
                        {...chartTooltipStyle}
                        formatter={(value) => [value.toLocaleString('en-IN'), 'Visitors']}
                      />
                      <Bar dataKey="count" fill="#9333ea" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </article>
            </section>
          )}

          {activeTab === 'revenue' && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-white">Revenue Report</h2>
              <p className="mb-6 text-sm text-slate-400">Monthly revenue trend for the last 6 months</p>

              <article className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueMonthly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="month" stroke="#94a3b8" tickLine={false} axisLine={{ stroke: '#334155' }} />
                      <YAxis
                        stroke="#94a3b8"
                        tickLine={false}
                        axisLine={{ stroke: '#334155' }}
                        tickFormatter={(value) => formatRevenue(value)}
                      />
                      <Tooltip
                        {...chartTooltipStyle}
                        formatter={(value) => [formatRevenue(value), 'Revenue']}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="#a855f7"
                        strokeWidth={3}
                        dot={{ fill: '#9333ea', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, fill: '#c084fc' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </article>
            </section>
          )}

          {activeTab === 'complaints' && (
            <section className="max-w-3xl">
              <h2 className="mb-6 text-lg font-semibold text-white">Complaints</h2>

              <form
                onSubmit={handleComplaintSubmit}
                className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
              >
                <h3 className="mb-4 text-sm font-semibold text-purple-300">Submit a new complaint</h3>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="subject" className="mb-2 block text-sm font-medium text-slate-300">
                      Subject
                    </label>
                    <input
                      id="subject"
                      type="text"
                      value={complaintSubject}
                      onChange={(event) => setComplaintSubject(event.target.value)}
                      required
                      placeholder="Brief description of the issue"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                    />
                  </div>
                  <div>
                    <label htmlFor="description" className="mb-2 block text-sm font-medium text-slate-300">
                      Details (optional)
                    </label>
                    <textarea
                      id="description"
                      value={complaintDescription}
                      onChange={(event) => setComplaintDescription(event.target.value)}
                      rows={3}
                      placeholder="Additional context for mall management..."
                      className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-500"
                  >
                    Submit complaint
                  </button>
                </div>
              </form>

              <div>
                <h3 className="mb-4 text-sm font-semibold text-slate-300">Past complaints</h3>
                <ul className="space-y-3">
                  {complaints.map((complaint) => (
                    <li
                      key={complaint.id}
                      className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-white">{complaint.subject}</p>
                          {complaint.description && (
                            <p className="mt-2 text-sm text-slate-400">{complaint.description}</p>
                          )}
                          <p className="mt-2 text-xs text-slate-500">
                            {complaint.tenant} · Submitted {formatDate(complaint.submittedOn)}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                            STATUS_STYLES[complaint.status] ?? STATUS_STYLES.Open
                          }`}
                        >
                          {complaint.status}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {activeTab === 'lease' && (
            <section>
              <h2 className="mb-6 text-lg font-semibold text-white">Lease Info</h2>
              <article className="max-w-2xl rounded-xl border border-purple-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-purple-950/40 p-6 sm:p-8">
                <h3 className="text-xl font-bold text-white">Lease Agreement — {tenantStore.name}</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Unit G-14, Zivra Mall · Lease reference ZV-2024-0142
                </p>

                <dl className="mt-8 space-y-4">
                  <div className="flex justify-between border-b border-slate-800 pb-3">
                    <dt className="text-sm text-slate-400">Lease start</dt>
                    <dd className="text-sm font-semibold text-white">1 Apr 2024</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-3">
                    <dt className="text-sm text-slate-400">Lease end</dt>
                    <dd className="text-sm font-semibold text-white">31 Mar 2029</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-3">
                    <dt className="text-sm text-slate-400">Leased area</dt>
                    <dd className="text-sm font-semibold text-purple-300">2,400 sq ft</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-3">
                    <dt className="text-sm text-slate-400">Monthly rent</dt>
                    <dd className="text-sm font-semibold text-purple-300">₹3,60,000</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-3">
                    <dt className="text-sm text-slate-400">CAM charges</dt>
                    <dd className="text-sm font-semibold text-white">₹42,000 / month</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-3">
                    <dt className="text-sm text-slate-400">Renewal option</dt>
                    <dd className="text-sm font-semibold text-white">5-year extension available</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-slate-400">Next review date</dt>
                    <dd className="text-sm font-semibold text-white">1 Oct 2026</dd>
                  </div>
                </dl>

                <p className="mt-6 rounded-lg bg-purple-600/10 px-4 py-3 text-sm text-purple-200">
                  Contact mall leasing at leasing@zivra.com for amendments or renewal discussions.
                </p>
              </article>
            </section>
          )}

          {activeTab === 'insights' && (
            <section>
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">AI Insights</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Analyze your store sales, footfall, and revenue trends with Gemini.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={generateInsights}
                  disabled={isLoadingInsights}
                  className="shrink-0 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoadingInsights ? 'Analyzing...' : 'Generate AI Insights'}
                </button>
              </div>

              <article className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
                <h3 className="text-sm font-semibold text-purple-300">Data sent for analysis</h3>
                <p className="mt-2 text-sm text-slate-400">
                  {tenantStore.name} · 6 performance metrics · 7-day footfall · 6-month revenue
                </p>
              </article>

              {insightsError && (
                <p className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {insightsError}
                </p>
              )}

              {isLoadingInsights && (
                <div className="flex items-center justify-center gap-3 rounded-xl border border-purple-500/20 bg-purple-600/10 px-6 py-12">
                  <span className="flex gap-1">
                    <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-purple-400 [animation-delay:-0.3s]" />
                    <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-purple-400 [animation-delay:-0.15s]" />
                    <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-purple-400" />
                  </span>
                  <span className="text-sm text-purple-300">Generating insights from your store data...</span>
                </div>
              )}

              {!isLoadingInsights && insights.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2">
                  {insights.map((insight) => (
                    <article
                      key={insight.id}
                      className="rounded-xl border border-purple-500/30 bg-gradient-to-br from-slate-900 to-purple-950/30 p-5"
                    >
                      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-purple-600/20 text-purple-400">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
                        </svg>
                      </div>
                      <h3 className="font-semibold text-white">{insight.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">{insight.description}</p>
                    </article>
                  ))}
                </div>
              )}

              {!isLoadingInsights && insights.length === 0 && !insightsError && (
                <p className="rounded-xl border border-dashed border-slate-700 px-6 py-12 text-center text-sm text-slate-500">
                  Click &ldquo;Generate AI Insights&rdquo; to analyze your mock store sales data.
                </p>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

export default TenantDashboard
