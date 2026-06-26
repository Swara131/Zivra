import { useEffect, useRef, useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { stores, offers, events } from '../data/mockData.js'

const TABS = [
  { id: 'stores', label: 'Store Directory' },
  { id: 'offers', label: 'Offers' },
  { id: 'events', label: 'Events' },
  { id: 'parking', label: 'Parking Info' },
  { id: 'concierge', label: 'AI Concierge' },
]

const sidebarItems = [
  {
    label: 'Explore',
    to: '/shopper',
    end: true,
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72M6.75 18h3.75a.75.75 0 0 0 .75-.75V13.5a.75.75 0 0 0-.75-.75H6.75a.75.75 0 0 0-.75.75v3.75c0 .414.336.75.75.75Z" />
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

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function ShopperDashboard() {
  const [activeTab, setActiveTab] = useState('stores')
  const [chatInput, setChatInput] = useState('')
  const [messages, setMessages] = useState([])
  const [isLoadingChat, setIsLoadingChat] = useState(false)
  const [chatError, setChatError] = useState('')
  const chatEndRef = useRef(null)
  const { email } = useAuth()

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoadingChat])

  async function askConcierge(event) {
    event.preventDefault()

    const prompt = chatInput.trim()
    if (!prompt || isLoadingChat) return

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY
    if (!apiKey) {
      setChatError('Missing API key. Add VITE_GEMINI_API_KEY to your .env file.')
      return
    }

    setChatError('')
    setChatInput('')
    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', text: prompt }])
    setIsLoadingChat(true)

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
        throw new Error('Failed to get a response from the concierge.')
      }

      const data = await response.json()
      const reply =
        data.candidates?.[0]?.content?.parts?.[0]?.text ??
        'Sorry, I could not generate a response. Please try again.'

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', text: reply },
      ])
    } catch {
      setChatError('Something went wrong. Please try again in a moment.')
    } finally {
      setIsLoadingChat(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 pt-16 text-slate-100">
      <Sidebar items={sidebarItems} />

      <div className="ml-16 md:ml-64">
        <header className="sticky top-16 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
          <div className="px-4 py-4 sm:px-6">
            <p className="text-sm font-medium text-purple-400">Shopper Portal</p>
            <h1 className="text-lg font-bold tracking-tight sm:text-2xl">Welcome back</h1>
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
          {activeTab === 'stores' && (
            <section>
              <h2 className="mb-6 text-lg font-semibold text-white">Store Directory</h2>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {stores.map((store) => (
                  <article
                    key={store.id}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition-colors hover:border-purple-500/40"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-white">{store.name}</h3>
                      <span className="shrink-0 rounded-full bg-purple-600/20 px-2.5 py-0.5 text-xs font-medium text-purple-300">
                        {store.floor}
                      </span>
                    </div>
                    <p className="text-sm text-purple-300/80">{store.category}</p>
                    <p className="mt-3 text-sm text-slate-400">
                      <span className="text-slate-500">Hours:</span> {store.timing}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'offers' && (
            <section>
              <h2 className="mb-6 text-lg font-semibold text-white">Current Offers</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {offers.map((offer) => (
                  <article
                    key={offer.id}
                    className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 to-purple-950/30 p-5"
                  >
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-purple-600 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white">
                        {offer.discount}
                      </span>
                      <span className="text-xs text-slate-500">
                        Valid until {formatDate(offer.validUntil)}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{offer.title}</h3>
                    <p className="mt-1 text-sm font-medium text-purple-300">{offer.store}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">{offer.description}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'events' && (
            <section>
              <h2 className="mb-6 text-lg font-semibold text-white">Upcoming Events</h2>
              <ul className="space-y-4">
                {events.map((event) => (
                  <li
                    key={event.id}
                    className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-white">{event.title}</h3>
                      <p className="mt-2 text-sm text-slate-400">{event.description}</p>
                      <p className="mt-2 text-sm text-purple-300">{event.location}</p>
                    </div>
                    <div className="shrink-0 rounded-lg border border-purple-500/30 bg-purple-600/10 px-4 py-3 text-center sm:text-right">
                      <p className="text-sm font-semibold text-purple-300">{formatDate(event.date)}</p>
                      <p className="mt-1 text-xs text-slate-400">{event.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {activeTab === 'parking' && (
            <section>
              <h2 className="mb-6 text-lg font-semibold text-white">Parking Info</h2>
              <article className="max-w-2xl rounded-xl border border-purple-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-purple-950/40 p-6 sm:p-8">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-600/20 text-purple-400">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m14.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a49.065 49.065 0 0 0-.108-.508c-.046-.255-.082-.486-.108-.707a13.134 13.134 0 0 0-1.14-3.855M9.75 8.25V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-2.098-1.504-3.864-3.46-4.227-1.293-.232-2.662-.232-3.955 0-1.956.363-3.46 2.129-3.46 4.227V15.75A2.25 2.25 0 0 0 15.75 18Z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white">Zivra Mall Parking</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Convenient multi-level parking with EV charging and valet service on weekends.
                </p>

                <dl className="mt-8 space-y-4">
                  <div className="flex justify-between border-b border-slate-800 pb-3">
                    <dt className="text-sm text-slate-400">First 2 hours</dt>
                    <dd className="text-sm font-semibold text-purple-300">Free</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-3">
                    <dt className="text-sm text-slate-400">Additional hours</dt>
                    <dd className="text-sm font-semibold text-purple-300">₹40 / hour</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-3">
                    <dt className="text-sm text-slate-400">Basement (B1–B2)</dt>
                    <dd className="text-sm font-semibold text-white">General parking</dd>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-3">
                    <dt className="text-sm text-slate-400">Level P2</dt>
                    <dd className="text-sm font-semibold text-white">EV charging bays (12 slots)</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-slate-400">Valet service</dt>
                    <dd className="text-sm font-semibold text-white">Sat–Sun, Ground entrance</dd>
                  </div>
                </dl>

                <p className="mt-6 rounded-lg bg-purple-600/10 px-4 py-3 text-sm text-purple-200">
                  Tip: Enter via Gate 2 for the shortest walk to the central atrium.
                </p>
              </article>
            </section>
          )}

          {activeTab === 'concierge' && (
            <section className="mx-auto flex max-w-3xl flex-col">
              <h2 className="mb-2 text-lg font-semibold text-white">AI Concierge</h2>
              <p className="mb-6 text-sm text-slate-400">
                Ask about stores, offers, events, or parking at Zivra Mall.
              </p>

              <div className="flex min-h-[420px] flex-col rounded-xl border border-slate-800 bg-slate-900">
                <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                  {messages.length === 0 && !isLoadingChat && (
                    <p className="text-center text-sm text-slate-500">
                      Start a conversation — try &ldquo;What offers are running today?&rdquo;
                    </p>
                  )}

                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          message.role === 'user'
                            ? 'rounded-br-md bg-purple-600 text-white'
                            : 'rounded-bl-md border border-purple-500/20 bg-purple-600/10 text-slate-200'
                        }`}
                      >
                        {message.text}
                      </div>
                    </div>
                  ))}

                  {isLoadingChat && (
                    <div className="flex justify-start">
                      <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-purple-500/20 bg-purple-600/10 px-4 py-3 text-sm text-purple-300">
                        <span className="flex gap-1">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:-0.3s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:-0.15s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-purple-400" />
                        </span>
                        Concierge is thinking...
                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {chatError && (
                  <p className="border-t border-slate-800 px-4 py-2 text-sm text-red-400 sm:px-6">
                    {chatError}
                  </p>
                )}

                <form
                  onSubmit={askConcierge}
                  className="flex gap-2 border-t border-slate-800 p-4 sm:p-6"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(event) => setChatInput(event.target.value)}
                    placeholder="Ask the concierge..."
                    disabled={isLoadingChat}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30 disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={isLoadingChat || !chatInput.trim()}
                    className="shrink-0 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Send
                  </button>
                </form>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

export default ShopperDashboard
