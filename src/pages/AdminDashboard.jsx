import { useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { mallKPIs, stores, tenantComplaints, footfallWeekly, revenueMonthly } from '../data/mockData.js'

const TABS = [
  { id: 'overview', label: 'Mall Overview' },
  { id: 'tenants', label: 'Tenant Management' },
  { id: 'complaints', label: 'Complaints Management' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'insights', label: 'AI Insights' },
]

const sidebarItems = [
  {
    label: 'Admin',
    to: '/admin',
    end: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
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

const COMPLAINT_STATUSES = ['Open', 'In Progress', 'Resolved']

const initialTenants = stores.map((store) => ({
  id: store.id,
  name: store.name,
  category: store.category,
  floor: store.floor,
  contact: `${store.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@zivra.com`,
}))

const emptyTenantForm = { name: '', category: '', floor: '', contact: '' }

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
    hour: '2-digit',
    minute: '2-digit',
  })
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
        title: title?.trim() || `Suggestion ${index + 1}`,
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
      title: `Suggestion ${index + 1}`,
      description: block.replace(/^[-•*\d.)]+\s*/, ''),
    }))
  }

  return [{ id: 0, title: 'Strategic Summary', description: text.trim() }]
}

function buildAdminInsightsPrompt() {
  const mallData = {
    kpis: mallKPIs,
    weeklyFootfall: footfallWeekly,
    monthlyRevenue: revenueMonthly,
  }

  return `You are a mall operations strategist for Zivra Mall.

Analyze the following mall KPI data and provide exactly 4 high-level strategic suggestions for mall management (tenant mix, footfall, revenue growth, occupancy).

Format each suggestion on its own line like this:
INSIGHT: Short Title|One or two sentence strategic recommendation.

Mall KPI data:
${JSON.stringify(mallData, null, 2)}`
}

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [tenants, setTenants] = useState(initialTenants)
  const [tenantForm, setTenantForm] = useState(emptyTenantForm)
  const [editingTenantId, setEditingTenantId] = useState(null)
  const [complaints, setComplaints] = useState(tenantComplaints)
  const [announcements, setAnnouncements] = useState([
    {
      id: 1,
      text: 'Welcome to the Zivra Mall admin portal. Use this panel to manage tenants and operations.',
      publishedAt: '2026-06-20T10:00:00',
    },
  ])
  const [announcementInput, setAnnouncementInput] = useState('')
  const [insights, setInsights] = useState([])
  const [isLoadingInsights, setIsLoadingInsights] = useState(false)
  const [insightsError, setInsightsError] = useState('')
  const { email } = useAuth()

  const kpiCards = [
    { label: 'Total Stores', value: mallKPIs.totalStores, detail: 'Active retail units' },
    { label: 'Occupancy', value: `${mallKPIs.occupancy}%`, detail: 'Leased floor space' },
    { label: 'Today\'s Footfall', value: mallKPIs.todayFootfall.toLocaleString('en-IN'), detail: 'Visitors so far' },
    { label: 'Monthly Revenue', value: formatRevenue(mallKPIs.monthlyRevenue), detail: 'Current month to date' },
  ]

  function resetTenantForm() {
    setTenantForm(emptyTenantForm)
    setEditingTenantId(null)
  }

  function handleTenantSubmit(event) {
    event.preventDefault()

    const name = tenantForm.name.trim()
    const category = tenantForm.category.trim()
    const floor = tenantForm.floor.trim()
    const contact = tenantForm.contact.trim()

    if (!name || !category || !floor || !contact) return

    if (editingTenantId) {
      setTenants((prev) =>
        prev.map((tenant) =>
          tenant.id === editingTenantId
            ? { ...tenant, name, category, floor, contact }
            : tenant,
        ),
      )
    } else {
      setTenants((prev) => [
        ...prev,
        { id: Date.now(), name, category, floor, contact },
      ])
    }

    resetTenantForm()
  }

  function handleEditTenant(tenant) {
    setEditingTenantId(tenant.id)
    setTenantForm({
      name: tenant.name,
      category: tenant.category,
      floor: tenant.floor,
      contact: tenant.contact,
    })
  }

  function handleDeleteTenant(id) {
    setTenants((prev) => prev.filter((tenant) => tenant.id !== id))
    if (editingTenantId === id) {
      resetTenantForm()
    }
  }

  function handleComplaintStatusChange(id, status) {
    setComplaints((prev) =>
      prev.map((complaint) =>
        complaint.id === id ? { ...complaint, status } : complaint,
      ),
    )
  }

  function handlePublishAnnouncement(event) {
    event.preventDefault()

    const text = announcementInput.trim()
    if (!text) return

    setAnnouncements((prev) => [
      {
        id: Date.now(),
        text,
        publishedAt: new Date().toISOString(),
      },
      ...prev,
    ])
    setAnnouncementInput('')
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

    const prompt = buildAdminInsightsPrompt()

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
        'Unable to generate strategic suggestions. Please try again.'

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
            <p className="text-sm font-medium text-purple-400">Admin Portal</p>
            <h1 className="text-lg font-bold tracking-tight sm:text-2xl">Zivra Mall Operations</h1>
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
              <h2 className="mb-6 text-lg font-semibold text-white">Mall Overview</h2>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {kpiCards.map((kpi) => (
                  <article
                    key={kpi.label}
                    className="rounded-xl border border-purple-500/20 bg-gradient-to-br from-slate-900 to-purple-950/30 p-5"
                  >
                    <p className="text-sm text-slate-400">{kpi.label}</p>
                    <p className="mt-2 text-3xl font-bold text-white">{kpi.value}</p>
                    <p className="mt-1 text-xs text-purple-300/80">{kpi.detail}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'tenants' && (
            <section>
              <h2 className="mb-6 text-lg font-semibold text-white">Tenant Management</h2>

              <form
                onSubmit={handleTenantSubmit}
                className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <h3 className="mb-4 text-sm font-semibold text-purple-300">
                  {editingTenantId ? 'Edit tenant' : 'Add tenant'}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    type="text"
                    value={tenantForm.name}
                    onChange={(event) => setTenantForm({ ...tenantForm, name: event.target.value })}
                    placeholder="Store name"
                    required
                    className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                  />
                  <input
                    type="text"
                    value={tenantForm.category}
                    onChange={(event) => setTenantForm({ ...tenantForm, category: event.target.value })}
                    placeholder="Category"
                    required
                    className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                  />
                  <input
                    type="text"
                    value={tenantForm.floor}
                    onChange={(event) => setTenantForm({ ...tenantForm, floor: event.target.value })}
                    placeholder="Floor"
                    required
                    className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                  />
                  <input
                    type="email"
                    value={tenantForm.contact}
                    onChange={(event) => setTenantForm({ ...tenantForm, contact: event.target.value })}
                    placeholder="Contact email"
                    required
                    className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                  />
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="submit"
                    className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-500"
                  >
                    {editingTenantId ? 'Save changes' : 'Add tenant'}
                  </button>
                  {editingTenantId && (
                    <button
                      type="button"
                      onClick={resetTenantForm}
                      className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:border-slate-600"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Store</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Floor</th>
                      <th className="px-4 py-3 font-medium">Contact</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tenants.map((tenant) => (
                      <tr key={tenant.id} className="border-b border-slate-800/80 hover:bg-slate-900/50">
                        <td className="px-4 py-3 font-medium text-white">{tenant.name}</td>
                        <td className="px-4 py-3 text-slate-300">{tenant.category}</td>
                        <td className="px-4 py-3 text-slate-300">{tenant.floor}</td>
                        <td className="px-4 py-3 text-slate-400">{tenant.contact}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditTenant(tenant)}
                              className="rounded-md px-2.5 py-1 text-xs font-medium text-purple-400 hover:bg-purple-600/20"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTenant(tenant.id)}
                              className="rounded-md px-2.5 py-1 text-xs font-medium text-red-400 hover:bg-red-500/10"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'complaints' && (
            <section>
              <h2 className="mb-6 text-lg font-semibold text-white">Complaints Management</h2>
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Tenant</th>
                      <th className="px-4 py-3 font-medium">Subject</th>
                      <th className="px-4 py-3 font-medium">Submitted</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.map((complaint) => (
                      <tr key={complaint.id} className="border-b border-slate-800/80 hover:bg-slate-900/50">
                        <td className="px-4 py-3 font-medium text-white">{complaint.tenant}</td>
                        <td className="px-4 py-3 text-slate-300">{complaint.subject}</td>
                        <td className="px-4 py-3 text-slate-400">{formatDate(complaint.submittedOn)}</td>
                        <td className="px-4 py-3">
                          <select
                            value={complaint.status}
                            onChange={(event) =>
                              handleComplaintStatusChange(complaint.id, event.target.value)
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-slate-200 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                          >
                            {COMPLAINT_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'announcements' && (
            <section className="max-w-3xl">
              <h2 className="mb-6 text-lg font-semibold text-white">Announcements</h2>

              <form
                onSubmit={handlePublishAnnouncement}
                className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <label htmlFor="announcement" className="mb-2 block text-sm font-medium text-slate-300">
                  Publish announcement
                </label>
                <textarea
                  id="announcement"
                  value={announcementInput}
                  onChange={(event) => setAnnouncementInput(event.target.value)}
                  rows={3}
                  placeholder="Write a mall-wide announcement for tenants and shoppers..."
                  className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                />
                <button
                  type="submit"
                  disabled={!announcementInput.trim()}
                  className="mt-4 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Publish
                </button>
              </form>

              <ul className="space-y-4">
                {announcements.map((announcement) => (
                  <li
                    key={announcement.id}
                    className="rounded-xl border border-purple-500/20 bg-slate-900 p-5"
                  >
                    <p className="text-sm leading-relaxed text-slate-200">{announcement.text}</p>
                    <p className="mt-3 text-xs text-slate-500">
                      Published {formatDate(announcement.publishedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {activeTab === 'insights' && (
            <section>
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">AI Insights</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Get strategic mall management suggestions powered by Gemini.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={generateInsights}
                  disabled={isLoadingInsights}
                  className="shrink-0 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoadingInsights ? 'Analyzing...' : 'Generate Strategic Insights'}
                </button>
              </div>

              <article className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
                <h3 className="text-sm font-semibold text-purple-300">Data sent for analysis</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <p className="text-sm text-slate-400">
                    <span className="text-slate-500">Stores:</span> {mallKPIs.totalStores}
                  </p>
                  <p className="text-sm text-slate-400">
                    <span className="text-slate-500">Occupancy:</span> {mallKPIs.occupancy}%
                  </p>
                  <p className="text-sm text-slate-400">
                    <span className="text-slate-500">Footfall:</span>{' '}
                    {mallKPIs.todayFootfall.toLocaleString('en-IN')}
                  </p>
                  <p className="text-sm text-slate-400">
                    <span className="text-slate-500">Revenue:</span>{' '}
                    {formatRevenue(mallKPIs.monthlyRevenue)}
                  </p>
                </div>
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
                  <span className="text-sm text-purple-300">Generating strategic suggestions...</span>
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
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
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
                  Click &ldquo;Generate Strategic Insights&rdquo; to analyze mall KPI data.
                </p>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard
