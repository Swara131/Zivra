import { NavLink } from 'react-router-dom'

function Sidebar({ items }) {
  return (
    <aside className="fixed left-0 top-16 z-40 flex h-[calc(100vh-4rem)] w-16 flex-col border-r border-slate-800 bg-slate-900 md:w-64">
      <nav className="flex-1 space-y-1 overflow-y-auto p-2 md:p-4">
        {items.map(({ label, icon, to, end = false }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={label}
            aria-label={label}
            className={({ isActive }) =>
              [
                'flex items-center rounded-lg py-2.5 transition-colors',
                'justify-center md:justify-start md:gap-3 md:px-3',
                isActive
                  ? 'bg-purple-600/20 text-purple-400 ring-1 ring-inset ring-purple-500/40'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200',
              ].join(' ')
            }
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center [&>svg]:h-5 [&>svg]:w-5">
              {icon}
            </span>
            <span className="hidden truncate text-sm font-medium md:block">{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
