import React, { useEffect, useState, useCallback } from 'react'
import { useAuth } from '../../../context/AuthContext'
import { policiesAPI, claimsAPI } from '../../../services/api'
import {
  formatCurrency, formatDate, getClaimStatusBadge,
  getPolicyStatusBadge, getDisplayName,
} from '../../../utils/helpers'
import { Link } from 'react-router-dom'
import { SkeletonCard } from '../../../components/common/Skeleton'
import {
  Shield, FileText, Clock, TrendingUp,
  ArrowRight, AlertCircle, CheckCircle, XCircle, RefreshCw
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

const COLORS = ['#94a3b8', '#2563eb', '#f59e0b', '#10b981', '#ef4444', '#6b7280']

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}

// Build month-wise trend data from arrays of objects with a date field
function buildTrendData(myPolicies, claims) {
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (5 - i))
    return {
      month: d.toLocaleString('default', { month: 'short' }),
      year:  d.getFullYear(),
      monthIndex: d.getMonth(),
      policies: 0,
      claims: 0,
    }
  })

  myPolicies.forEach((p) => {
    const d = new Date(p.purchasedAt || p.createdAt || p.startDate || 0)
    const slot = months.find(
      (m) => m.monthIndex === d.getMonth() && m.year === d.getFullYear()
    )
    if (slot) slot.policies += 1
  })

  claims.forEach((c) => {
    const d = new Date(c.createdAt || c.submittedAt || 0)
    const slot = months.find(
      (m) => m.monthIndex === d.getMonth() && m.year === d.getFullYear()
    )
    if (slot) slot.claims += 1
  })

  return months
}

export default function DashboardPage() {
  const { user, isAdmin, isAuthReady, isAuthenticated } = useAuth()
  const [myPolicies, setMyPolicies]   = useState([])
  const [allPolicies, setAllPolicies] = useState([])
  const [claims, setClaims]           = useState([])
  const [loading, setLoading]         = useState(true)

  const [refreshing, setRefreshing]   = useState(false)
  const [lastUpdated, setLastUpdated] = useState(new Date())

  const loadData = useCallback(async (isRefresh = false) => {
    if (!isAuthReady || !isAuthenticated) return

    if (isRefresh) setRefreshing(true)
    else setLoading(true)

    try {
      // Always fetch all policies (available to both roles)
      const [ap] = await Promise.allSettled([policiesAPI.getAll()])
      if (ap.status === 'fulfilled') setAllPolicies(Array.isArray(ap.value) ? ap.value : [])

      if (isAdmin) {
        // Admins see all claims
        const [cl] = await Promise.allSettled([claimsAPI.adminGetAll()])
        if (cl.status === 'fulfilled') setClaims(Array.isArray(cl.value) ? cl.value : [])
      } else {
        // Customers see their own policies + claims
        const [mp, cl] = await Promise.allSettled([
          policiesAPI.getMyPolicies(),
          claimsAPI.getMyClaims(),
        ])
        if (mp.status === 'fulfilled') setMyPolicies(Array.isArray(mp.value) ? mp.value : [])
        if (cl.status === 'fulfilled') setClaims(Array.isArray(cl.value) ? cl.value : [])
      }
      setLastUpdated(new Date())
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [isAdmin, isAuthReady, isAuthenticated])

  useEffect(() => {
    if (!isAuthReady || !isAuthenticated) return
    loadData()
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      loadData(true)
    }, 30000)
    return () => clearInterval(interval)
  }, [loadData, isAuthReady, isAuthenticated])

  const displayName = getDisplayName(user)

  // Backend: UserPolicyResponse uses `status` as Status enum; ClaimResponse uses `status` string
  const activePolicies = myPolicies.filter(
    (p) => String(p.status).toUpperCase() === 'ACTIVE'
  ).length
  const pendingClaims = claims.filter(
    (c) => ['SUBMITTED', 'UNDER_REVIEW', 'REVIEW'].includes(String(c.status).toUpperCase())
  ).length
  const approvedClaims = claims.filter(
    (c) => String(c.status).toUpperCase() === 'APPROVED'
  ).length

  // Pie chart: claim status distribution
  const claimStatusData = ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CLOSED']
    .map((s) => ({
      name: s === 'UNDER_REVIEW' ? 'Under Review' : s.charAt(0) + s.slice(1).toLowerCase(),
      value: claims.filter((c) => String(c.status).toUpperCase() === s).length,
    }))
    .filter((d) => d.value > 0)

  // Trend chart from real data
  const trendData = buildTrendData(myPolicies, claims)

  const stats = isAdmin
    ? [
        {
          label: 'Total Policies', value: allPolicies.length,
          icon: Shield, color: 'text-brand-600', bg: 'bg-brand-50 dark:bg-brand-900/20',
          link: '/policies',
        },
        {
          label: 'Total Claims', value: claims.length,
          icon: FileText, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20',
          link: '/admin/claims',
        },
        {
          label: 'Pending Review', value: pendingClaims,
          icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20',
          link: '/admin',
        },
        {
          label: 'Approved Claims', value: approvedClaims,
          icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20',
          link: '/admin',
        },
      ]
    : [
        {
          label: 'My Active Policies', value: activePolicies,
          icon: Shield, color: 'text-brand-600', bg: 'bg-brand-50 dark:bg-brand-900/20',
          link: '/my-policies',
        },
        {
          label: 'Available Policies', value: allPolicies.length,
          icon: FileText, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20',
          link: '/policies',
        },
        {
          label: 'My Claims', value: claims.length,
          icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20',
          link: '/claims',
        },
        {
          label: 'Pending Claims', value: pendingClaims,
          icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20',
          link: '/claims',
        },
      ]

  // Recent policies for user — backend: UserPolicyResponse { policyId, policyName, premiumAmount, status }
  const recentPolicies = myPolicies.slice(0, 5)
  // Recent claims — ClaimResponse { id, policyId, description, status }
  const recentClaims = claims.slice(0, 5)

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      {/* Welcome banner */}
      <div className="card p-6 bg-gradient-to-r from-brand-600 to-brand-700 text-white border-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-blue-200 text-sm font-medium mb-1">
              Good {getGreeting()},
            </p>
            <h2 className="text-2xl font-bold">{displayName} 👋</h2>
            <p className="text-blue-100 mt-1 text-sm">
              {isAdmin
                ? 'You have admin access to manage the SmartSure platform.'
                : 'Manage your insurance policies and track your claims below.'}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs text-blue-200 bg-white/10 px-3 py-1.5 rounded-lg">
              <span>Updated: {lastUpdated.toLocaleTimeString()}</span>
              <button 
                onClick={() => loadData(true)}
                disabled={refreshing || loading}
                className={`hover:text-white transition-colors ${refreshing ? 'animate-spin text-white' : ''}`}
                title="Refresh metrics"
              >
                <RefreshCw size={14} />
              </button>
            </div>
            <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-white/10 items-center justify-center">
              <Shield size={32} className="text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : stats.map(({ label, value, icon: Icon, color, bg, link }) => (
              <Link key={label} to={link} className="card-hover p-5 cursor-pointer block">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                    <Icon size={20} className={color} />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{label}</div>
                  </div>
                </div>
              </Link>
            ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Trend chart */}
        <div className="lg:col-span-2 card p-5">
          <h3 className="section-title mb-4">Activity Trend (Last 6 Months)</h3>
          {(myPolicies.length > 0 || claims.length > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="polGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="clmGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="policies" stroke="#2563eb" fill="url(#polGrad)" strokeWidth={2} name="Policies" />
                <Area type="monotone" dataKey="claims"   stroke="#10b981" fill="url(#clmGrad)" strokeWidth={2} name="Claims" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
              <AlertCircle size={32} className="mb-2" />
              <span className="text-sm">No activity data yet</span>
            </div>
          )}
        </div>

        {/* Pie chart — claim status */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Claim Status</h3>
          {claimStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={claimStatusData} cx="50%" cy="50%"
                  innerRadius={55} outerRadius={80}
                  paddingAngle={3} dataKey="value"
                >
                  {claimStatusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={8} />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
              <AlertCircle size={32} className="mb-2" />
              <span className="text-sm">No claim data</span>
            </div>
          )}
        </div>
      </div>

      {/* Recent tables side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* My recent policies */}
        {!isAdmin && (
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
              <h3 className="section-title">My Recent Policies</h3>
              <Link to="/my-policies" className="text-sm text-brand-600 hover:underline flex items-center gap-1">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : recentPolicies.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <Shield size={28} className="mx-auto mb-2" />
                <p className="text-sm">
                  No policies yet.{' '}
                  <Link to="/policies" className="text-brand-600 hover:underline">Browse policies</Link>
                </p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-800/50">
                  <tr>
                    <th className="table-th">Policy</th>
                    <th className="table-th">Premium</th>
                    <th className="table-th">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPolicies.map((p) => {
                    const badge = getPolicyStatusBadge(p.status)
                    return (
                      <tr key={p.userPolicyId} className="table-row">
                        <td className="table-td font-medium text-xs">
                          {p.policyName || `Policy #${p.userPolicyId}`}
                        </td>
                        <td className="table-td font-mono text-xs">
                          {p.premiumAmount ? formatCurrency(p.premiumAmount) : '—'}
                        </td>
                        <td className="table-td">
                          <span className={badge.cls}>{badge.label}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Recent claims */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
            <h3 className="section-title">Recent Claims</h3>
            <Link
              to={isAdmin ? '/admin' : '/claims'}
              className="text-sm text-brand-600 hover:underline flex items-center gap-1"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : recentClaims.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              <FileText size={28} className="mx-auto mb-2" />
              <p className="text-sm">No claims yet</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="table-th">ID</th>
                  <th className="table-th">Policy</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentClaims.map((c) => {
                  const badge = getClaimStatusBadge(c.status)
                  return (
                    <tr key={c.id} className="table-row">
                      <td className="table-td font-mono text-xs">#{c.id}</td>
                      <td className="table-td text-xs">#{c.policyId || '—'}</td>
                      <td className="table-td">
                        <span className={badge.cls}>{badge.label}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
