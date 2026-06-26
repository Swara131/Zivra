import { Link } from 'react-router-dom'

const PORTALS = [
  {
    label: 'Shopper',
    description: 'Browse stores, offers, and events',
    to: '/login',
  },
  {
    label: 'Tenant',
    description: 'Manage your store and track performance',
    to: '/login',
  },
  {
    label: 'Admin',
    description: 'Monitor mall operations and analytics',
    to: '/login',
  },
]

function Landing() {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-950 pt-16 text-slate-100">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(147,51,234,0.15),_transparent_55%)]" />
        <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col items-center justify-center px-4 py-12 text-center sm:px-6 sm:py-16">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-purple-400 sm:text-sm sm:tracking-[0.3em]">
            Welcome to
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            <span className="bg-gradient-to-r from-purple-300 via-white to-violet-300 bg-clip-text text-transparent">
              Zivra
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-400 sm:mt-6 sm:text-lg">
            Your smart mall experience — discover shops, unlock exclusive offers,
            and stay connected with everything happening under one roof.
          </p>

          <div className="mt-10 grid w-full max-w-3xl gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            {PORTALS.map(({ label, description, to }) => (
              <Link
                key={label}
                to={to}
                className="group rounded-2xl border border-slate-800 bg-slate-900/70 p-5 text-left transition-all hover:border-purple-500/60 hover:bg-slate-900 hover:shadow-lg hover:shadow-purple-500/10 sm:p-6"
              >
                <span className="block text-base font-semibold text-white group-hover:text-purple-300 sm:text-lg">
                  {label}
                </span>
                <span className="mt-2 block text-sm text-slate-400">{description}</span>
                <span className="mt-4 inline-block text-sm font-medium text-purple-400">
                  Sign in →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Landing
