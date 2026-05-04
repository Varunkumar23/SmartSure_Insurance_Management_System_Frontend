import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { useSidebar } from '../../context/SidebarContext'
import { getDisplayName, getInitials } from '../../utils/helpers'
import {
  LayoutDashboard, Shield, FileText, Settings,
  LogOut, Sun, Moon, ChevronRight, ChevronLeft,
  Users, BarChart3, User,
} from 'lucide-react'

const navItems = [
  { to: '/dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/policies',    label: 'Policies',     icon: Shield },
  { to: '/my-policies', label: 'My Policies',  icon: FileText },
  { to: '/claims',      label: 'Claims',       icon: BarChart3 },
  { to: '/profile',     label: 'Profile',      icon: User },
]

export default function CustomerSidebar() {
  const { user, logout } = useAuth()
  const { dark, toggle } = useTheme()
  const { collapsed, setCollapsed } = useSidebar()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const displayName = getDisplayName(user)
  const initials    = getInitials(user)

  return (
    <aside className={`
      fixed left-0 top-0 h-screen z-30 flex flex-col
      bg-white dark:bg-slate-900
      border-r border-slate-200 dark:border-slate-800
      transition-all duration-300 shadow-lg
      ${collapsed ? 'w-[72px]' : 'w-64'}
    `}>
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-100 dark:border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-brand-600 shadow-glow flex items-center justify-center shrink-0">
          <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
            <path d="M16 4L28 10V22L16 28L4 22V10L16 4Z" stroke="white" strokeWidth="2" fill="none"/>
            <path d="M16 10L22 13V19L16 22L10 19V13L16 10Z" fill="white" opacity="0.9"/>
          </svg>
        </div>
        {!collapsed && (
          <div className="overflow-hidden flex-1">
            <div className="font-bold text-slate-900 dark:text-white text-base leading-tight truncate">SmartSure</div>
            <div className="text-xs text-slate-400 font-mono truncate">Customer Portal</div>
          </div>
        )}
        <button
          id="sidebar-toggle"
          onClick={() => setCollapsed((c) => !c)}
          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors ml-auto shrink-0"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed
            ? <ChevronRight size={16} className="text-slate-400" />
            : <ChevronLeft  size={16} className="text-slate-400" />
          }
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {!collapsed && (
          <div className="px-3 py-1.5 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Menu</span>
          </div>
        )}
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2.5' : ''}`
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
        <button
          id="theme-toggle"
          onClick={toggle}
          className={`sidebar-link w-full ${collapsed ? 'justify-center px-2.5' : ''}`}
          title={collapsed ? (dark ? 'Light mode' : 'Dark mode') : undefined}
        >
          {dark
            ? <Sun  size={18} className="shrink-0" />
            : <Moon size={18} className="shrink-0" />
          }
          {!collapsed && <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        <button
          id="logout-btn"
          onClick={handleLogout}
          className={`sidebar-link w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 ${
            collapsed ? 'justify-center px-2.5' : ''
          }`}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>

        <div className={`flex items-center gap-3 px-3 py-2 mt-2 rounded-xl bg-slate-50 dark:bg-slate-800 ${
          collapsed ? 'justify-center px-2' : ''
        }`}>
        <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs font-bold shrink-0 overflow-hidden">
          {user?.profileImageUrl ? (
            <img src={user.profileImageUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                {displayName}
              </div>
              <div className="text-xs text-slate-400 truncate">
                Customer
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
