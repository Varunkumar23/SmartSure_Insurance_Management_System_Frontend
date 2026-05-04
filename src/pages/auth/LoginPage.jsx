import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import toast from 'react-hot-toast'
import Spinner from '../../components/common/Spinner'
import { Eye, EyeOff, Sun, Moon, Shield, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError(false)
    setErrorMsg('')
    if (!form.email || !form.password) { 
      setError(true)
      setErrorMsg('Both email and password are required.')
      return 
    }
    setLoading(true)
    try {
      const user = await login(form)
      const name = user?.name || user?.firstName || user?.email?.split('@')[0] || 'User'
      toast.success(`Welcome back, ${name}!`)
      navigate('/dashboard')
    } catch (err) {
      setError(true)
      setErrorMsg(err.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-brand-600 p-12 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-white rounded-full" />
          <div className="absolute bottom-0 -left-20 w-60 h-60 bg-white rounded-full" />
        </div>

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
                <path d="M16 4L28 10V22L16 28L4 22V10L16 4Z" stroke="white" strokeWidth="2.5" fill="none"/>
                <path d="M16 10L22 13V19L16 22L10 19V13L16 10Z" fill="white" opacity="0.9"/>
              </svg>
            </div>
            <span className="text-white font-bold text-xl">SmartSure</span>
          </div>
        </div>

        <div className="relative space-y-6">
          <h2 className="text-4xl font-bold text-white leading-tight">
            Insurance<br/>made simple.
          </h2>
          <p className="text-blue-100 text-lg leading-relaxed max-w-sm">
            Manage policies, file claims, and track your coverage — all in one modern platform.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Active Policies', value: '10K+' },
              { label: 'Claims Processed', value: '50K+' },
              { label: 'Satisfaction Rate', value: '98%' },
              { label: 'Support', value: '24/7' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/10 backdrop-blur rounded-xl p-4">
                <div className="text-2xl font-bold text-white">{value}</div>
                <div className="text-blue-200 text-sm mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-blue-200 text-sm">© 2025 SmartSure Insurance Platform</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
        <button
          onClick={toggle}
          className="absolute top-6 right-6 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
        >
          {dark ? <Sun size={18} className="text-slate-400" /> : <Moon size={18} className="text-slate-400" />}
        </button>

        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center">
              <Shield size={16} className="text-white" />
            </div>
            <span className="font-bold text-slate-900 dark:text-white">SmartSure</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Welcome back</h1>
            <p className="text-slate-500 mt-2">Sign in to your account to continue</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                name="email" type="email" value={form.email} onChange={handle}
                placeholder="you@example.com" className={`input ${error ? 'input-error animate-shake' : ''}`} autoComplete="email"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  name="password" type={showPw ? 'text' : 'password'}
                  value={form.password} onChange={handle}
                  placeholder="••••••••" className={`input pr-12 ${error ? 'input-error animate-shake' : ''}`} autoComplete="current-password"
                />
                <button
                  type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl animate-shake">
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <Spinner size="sm" /> : null}
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-600 font-semibold hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
