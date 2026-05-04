import React, { useEffect, useState, useCallback } from 'react'
import { authAPI } from '../../services/api'
import { getDisplayName, getInitials } from '../../utils/helpers'
import { SkeletonTable } from '../../components/common/Skeleton'
import EmptyState from '../../components/common/EmptyState'
import { Search, Users, Trash2, ShieldCheck, ShieldAlert, UserCog, UserMinus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import Spinner from '../../components/common/Spinner'

export default function ManageUsers() {
  const { isAuthReady, isAuthenticated } = useAuth()
  const [users, setUsers] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)

  const loadUsers = useCallback(async () => {
    if (!isAuthReady || !isAuthenticated) return
    setLoading(true)
    try {
      const res = await authAPI.adminGetAllUsers({ page, size: 10 })
      setUsers(res.content || [])
      setTotalPages(res.totalPages || 0)
    } catch (err) {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [isAuthReady, isAuthenticated, page])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const handleUpdateRole = async (userId, newRole) => {
    setBusyId(userId)
    try {
      await authAPI.adminUpdateRole(userId, newRole)
      toast.success(`User updated to ${newRole.replace('ROLE_', '')}`)
      loadUsers()
    } catch (err) {
      toast.error(err.message || 'Update failed')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return
    setBusyId(userId)
    try {
      await authAPI.adminDeleteUser(userId)
      toast.success('User deleted successfully')
      loadUsers()
    } catch (err) {
      toast.error(err.message || 'Delete failed')
    } finally {
      setBusyId(null)
    }
  }

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(search.toLowerCase()) || 
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Manage Users</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">View, manage roles, and delete user accounts across the system.</p>
        </div>
        
        <div className="relative max-w-sm w-full">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="input pl-10 py-3 rounded-2xl border-none shadow-sm"
          />
        </div>
      </div>

      <div className="card overflow-hidden border-none shadow-sm bg-white dark:bg-slate-900">
        {loading ? (
          <div className="p-6"><SkeletonTable rows={8} /></div>
        ) : (
          <div className="overflow-x-auto">
            {filteredUsers.length === 0 ? (
              <EmptyState title="No users found" icon={Users} />
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-slate-800/30">
                    <th className="table-th">User Profile</th>
                    <th className="table-th">Email Address</th>
                    <th className="table-th">Role Status</th>
                    <th className="table-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsers.map((u) => {
                    const isAdmin = u.role?.includes('ADMIN')
                    const initials = getInitials(u)
                    
                    return (
                      <tr key={u.id} className="table-row group">
                        <td className="table-td">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-sm overflow-hidden ${
                              isAdmin ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                            }`}>
                              {u.profileImageUrl ? (
                                <img src={u.profileImageUrl} alt="" className="w-full h-full object-cover" />
                              ) : initials}
                            </div>
                            <div>
                               <div className="font-bold text-slate-900 dark:text-white">{u.name || getDisplayName(u)}</div>
                               <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">ID: #{u.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="table-td text-sm font-medium text-slate-500 dark:text-slate-400">
                          {u.email}
                        </td>
                        <td className="table-td">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            isAdmin ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
                          }`}>
                            {isAdmin ? <ShieldCheck size={10}/> : <ShieldAlert size={10}/>}
                            {u.role?.replace('ROLE_', '') || 'CUSTOMER'}
                          </span>
                        </td>
                        <td className="table-td text-right">
                          <div className="flex justify-end gap-2">
                             <button 
                                disabled={busyId === u.id}
                                onClick={() => handleUpdateRole(u.id, isAdmin ? 'ROLE_CUSTOMER' : 'ROLE_ADMIN')}
                                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-indigo-600 transition-all"
                                title={isAdmin ? 'Demote to Customer' : 'Promote to Admin'}
                              >
                                {busyId === u.id ? <Spinner size="sm" /> : <UserCog size={16} />}
                              </button>
                              <button 
                                disabled={busyId === u.id}
                                onClick={() => handleDelete(u.id)}
                                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-rose-600 transition-all"
                                title="Delete User"
                              >
                                <Trash2 size={16} />
                              </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
        
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Page {page + 1} of {totalPages}</span>
            <div className="flex gap-2">
              <button 
                disabled={page === 0} 
                onClick={() => setPage(p => p - 1)} 
                className="btn-secondary py-1.5 px-4 text-xs rounded-xl"
              >
                Previous
              </button>
              <button 
                disabled={page >= totalPages - 1} 
                onClick={() => setPage(p => p + 1)} 
                className="btn-secondary py-1.5 px-4 text-xs rounded-xl"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
