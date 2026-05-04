import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { useSidebar } from '../../context/SidebarContext'
import { getDisplayName, getInitials } from '../../utils/helpers'
import {
  Settings, LogOut, Sun, Moon, ChevronRight, ChevronLeft,
  Users, FileText, Shield, User
} from 'lucide-react'

const adminItems = [
  { to: '/admin/dashboard', label: 'Admin Dashboard', icon: Settings },
  { to: '/admin/policies',  label: 'Manage Policies', icon: Shield },
  { to: '/admin/users',     label: 'Manage Users',    icon: Users },
  { to: '/admin/claims',    label: 'Manage Claims',   icon: FileText },
  { to: '/admin/profile',   label: 'Profile',         icon: User },
]

export default function AdminSidebar() {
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
      bg-slate-900 text-slate-300
      border-r border-slate-800
      transition-all duration-300 shadow-lg
      ${collapsed ? 'w-[72px]' : 'w-64'}
    `}>
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 shadow-glow flex items-center justify-center shrink-0">
          <Settings size={20} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden flex-1">
            <div className="font-bold text-white text-base leading-tight truncate">SmartSure</div>
            <div className="text-xs text-indigo-400 font-mono truncate">Admin Portal</div>
          </div>
        )}
        <button
          id="sidebar-toggle"
          onClick={() => setCollapsed((c) => !c)}
          className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors ml-auto shrink-0"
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
          <div className="px-3 py-1.5 mt-4 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Administration</span>
          </div>
        )}
        {adminItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              } ${collapsed ? 'justify-center px-2.5' : ''}`
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-1">
        <button
          id="theme-toggle"
          onClick={toggle}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-slate-400 hover:bg-slate-800 w-full ${collapsed ? 'justify-center px-2.5' : ''}`}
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
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-red-400 hover:bg-red-500/20 w-full ${
            collapsed ? 'justify-center px-2.5' : ''
          }`}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>

        <div className={`flex items-center gap-3 px-3 py-2 mt-2 rounded-xl bg-slate-800 ${
          collapsed ? 'justify-center px-2' : ''
        }`}>
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0 overflow-hidden">
          {user?.profileImageUrl ? (
            <img src={user.profileImageUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="text-sm font-semibold text-white truncate">
                {displayName}
              </div>
              <div className="text-xs text-indigo-400 truncate">
                Administrator
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
