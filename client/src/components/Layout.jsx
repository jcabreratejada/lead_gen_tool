import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  LayoutDashboard,
  Users,
  KanbanSquare,
  TrendingUp,
  LogOut,
  Copy,
  Check,
  ChevronDown,
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/leads', icon: Users, label: 'Leads' },
  { to: '/pipeline', icon: KanbanSquare, label: 'Pipeline' },
]

export default function Layout() {
  const { user, org, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  async function copyInviteCode() {
    if (!org?.invite_code) return
    await navigator.clipboard.writeText(org.invite_code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-60 bg-indigo-900 text-white flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-indigo-800">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-indigo-300" />
            <div>
              <p className="font-bold text-sm leading-tight">LeadTrack</p>
              <p className="text-indigo-400 text-xs truncate max-w-[140px]">{org?.name || 'Small Biz Edition'}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-700 text-white'
                    : 'text-indigo-300 hover:bg-indigo-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Invite Code (admin only) */}
        {org?.role === 'admin' && (
          <div className="px-4 py-3 border-t border-indigo-800">
            <p className="text-indigo-400 text-xs font-medium mb-1.5">Team Invite Code</p>
            <button
              onClick={copyInviteCode}
              className="w-full flex items-center gap-2 bg-indigo-800 hover:bg-indigo-700 px-3 py-2 rounded-lg text-xs font-mono text-indigo-200 transition-colors"
            >
              <span className="flex-1 truncate text-left">{org.invite_code}</span>
              {copied ? <Check className="w-3 h-3 text-green-400 flex-shrink-0" /> : <Copy className="w-3 h-3 flex-shrink-0" />}
            </button>
            <p className="text-indigo-500 text-xs mt-1">Share with teammates</p>
          </div>
        )}

        {/* User Menu */}
        <div className="px-3 py-3 border-t border-indigo-800">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-indigo-800 transition-colors"
          >
            <div className="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
              {user?.email?.[0]?.toUpperCase() || '?'}
            </div>
            <p className="text-indigo-200 text-xs truncate flex-1 text-left">{user?.email}</p>
            <ChevronDown className="w-3 h-3 text-indigo-400" />
          </button>
          {menuOpen && (
            <div className="mt-1 bg-indigo-800 rounded-lg overflow-hidden">
              <button
                onClick={signOut}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-indigo-200 hover:bg-indigo-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
