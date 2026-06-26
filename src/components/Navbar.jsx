import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const ROLE_LABELS = {
  shopper: 'Shopper',
  tenant: 'Tenant',
  admin: 'Admin',
}

function Navbar() {
  const { role, isAuthenticated, logout, isLoading } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/95 px-4 backdrop-blur sm:px-6">
      <Link to="/" className="shrink-0">
        <span className="bg-gradient-to-r from-purple-300 via-white to-violet-300 bg-clip-text text-lg font-bold tracking-tight text-transparent sm:text-xl">
          Zivra
        </span>
      </Link>

      <div className="flex items-center gap-2 sm:gap-3">
        {!isLoading && isAuthenticated && role && (
          <>
            <span className="rounded-full bg-purple-600/20 px-2.5 py-1 text-xs font-semibold text-purple-300 ring-1 ring-inset ring-purple-500/40 sm:px-3 sm:text-sm">
              {ROLE_LABELS[role] ?? role}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-purple-500/50 hover:text-purple-300 sm:px-4 sm:py-2 sm:text-sm"
            >
              Log out
            </button>
          </>
        )}

        {!isLoading && !isAuthenticated && (
          <Link
            to="/login"
            className="rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-purple-500 sm:px-4 sm:py-2 sm:text-sm"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  )
}

export default Navbar
