import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Briefcase,
  Search,
  Bookmark,
  ClipboardList,
  User as UserIcon,
  Users,
  LayoutList,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { initials } from '@/utils/format'

const candidateLinks = [
  { to: '/jobs', label: 'Find jobs', icon: Search },
  { to: '/saved', label: 'Saved jobs', icon: Bookmark },
  { to: '/applications', label: 'My applications', icon: ClipboardList },
  { to: '/profile', label: 'Profile', icon: UserIcon },
]

const hrLinks = [
  { to: '/hr/jobs', label: 'Job postings', icon: LayoutList },
  { to: '/hr/pipeline', label: 'Recruitment pipeline', icon: Users },
]

export function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (!user) return null

  const links = user.role === 'hr' ? hrLinks : candidateLinks

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const NavContent = (
    <>
      <div className="px-5 py-5">
        <div className="flex items-center gap-2 font-display font-semibold text-lg text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-500 text-ink-900">
            <Briefcase className="h-4.5 w-4.5" />
          </span>
          Portway
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/10 text-white'
                  : 'text-ink-300 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon className="h-4.5 w-4.5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="flex items-center gap-3 rounded-md px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-sm font-semibold text-ink-900">
            {initials(user.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{user.name}</p>
            <p className="truncate text-xs text-ink-400 capitalize">
              {user.role === 'hr' ? user.companyTitle || 'HR' : 'Candidate'}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-ink-300 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen flex bg-ink-50">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-ink-900 shrink-0">{NavContent}</aside>

      {/* Mobile top bar + drawer */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between bg-ink-900 px-4 py-3">
        <div className="flex items-center gap-2 font-display font-semibold text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500 text-ink-900">
            <Briefcase className="h-4 w-4" />
          </span>
          Portway
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="text-white p-1.5"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="flex w-72 flex-col bg-ink-900">
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="self-end m-3 text-ink-300 p-1"
            >
              <X className="h-5 w-5" />
            </button>
            {NavContent}
          </div>
          <div className="flex-1 bg-ink-950/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <main className="flex-1 min-w-0 pt-14 lg:pt-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
