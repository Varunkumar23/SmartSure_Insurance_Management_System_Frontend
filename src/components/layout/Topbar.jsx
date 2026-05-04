import React from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getDisplayName, getInitials } from '../../utils/helpers'
import { Bell } from 'lucide-react'

const TITLES = {
  '/dashboard':   'Dashboard',
  '/policies':    'Browse Policies',
  '/my-policies': 'My Policies',
  '/claims':      'Claims',
  '/admin':       'Admin Panel',
}

import NotificationBell from '../common/NotificationBell'
import { useTheme } from '../../context/ThemeContext'
import { Sun, Moon } from 'lucide-react'

export default function Topbar() {
  const { user, isAdmin } = useAuth()
  const { dark, toggle: toggleTheme } = useTheme()
  const location = useLocation()

  const title =
    TITLES[location.pathname] ||
    Object.entries(TITLES).find(([k]) => location.pathname.startsWith(k))?.[1] ||
    'SmartSure'

  const displayName = getDisplayName(user)
  const initials    = getInitials(user)

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-6
      bg-white/80 dark:bg-slate-900/80 backdrop-blur-md
      border-b border-slate-200 dark:border-slate-800"
    >
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-500"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <NotificationBell />

        {/* User avatar + name */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-700 ml-1">
          <div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 text-right">
              {displayName}
            </div>
            <div className="text-xs text-slate-400 text-right">
              {isAdmin ? 'Admin' : 'Customer'}
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white text-sm font-bold shadow-glow">
            {initials}
          </div>
        </div>
      </div>
    </header>
  )
}
