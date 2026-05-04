import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import toast from 'react-hot-toast'
import Spinner from '../../components/common/Spinner'
import { Eye, EyeOff, Sun, Moon, AlertCircle } from 'lucide-react'

export default function RegisterPage() {
  const { register } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
  })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError(false)
    setErrorMsg('')
    if (!form.firstName || !form.email || !form.password) {
      setError(true)
      setErrorMsg('Please fill all required fields.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError(true)
      setErrorMsg('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError(true)
      setErrorMsg('Password must be at least 6 characters.')
      return
    }
    setLoading(true)
    try {
      // AuthContext.register combines firstName + lastName → name for backend
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
      })
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch (err) {
      setError(true)
      setErrorMsg(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 relative">
      <button
        onClick={toggle}
        className="absolute top-6 right-6 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
      >
        {dark ? <Sun size={18} className="text-slate-400" /> : <Moon size={18} className="text-slate-400" />}
      </button>

      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl bg-brand-600 shadow-glow flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
              <path d="M16 4L28 10V22L16 28L4 22V10L16 4Z" stroke="white" strokeWidth="2" fill="none"/>
              <path d="M16 10L22 13V19L16 22L10 19V13L16 10Z" fill="white" opacity="0.9"/>
            </svg>
          </div>
          <span className="font-bold text-slate-900 dark:text-white text-lg">SmartSure</span>
        </div>

        <div className="card p-8">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Create account</h1>
          <p className="text-slate-500 text-sm mb-6">Join SmartSure and protect what matters</p>

          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">First name *</label>
                <input
                  id="register-firstName"
                  name="firstName" value={form.firstName} onChange={handle}
                  placeholder="John" className={`input ${error && !form.firstName ? 'input-error animate-shake' : ''}`}
                />
              </div>
              <div>
                <label className="label">Last name</label>
                <input
                  id="register-lastName"
                  name="lastName" value={form.lastName} onChange={handle}
                  placeholder="Doe" className="input"
                />
              </div>
            </div>

            <div>
              <label className="label">Email address *</label>
              <input
                id="register-email"
                name="email" type="email" value={form.email} onChange={handle}
                placeholder="john@example.com" className={`input ${error && !form.email ? 'input-error animate-shake' : ''}`}
              />
            </div>

            <div>
              <label className="label">Password *</label>
              <div className="relative">
                <input
                  id="register-password"
                  name="password" type={showPw ? 'text' : 'password'}
                  value={form.password} onChange={handle}
                  placeholder="Min. 6 characters" className={`input pr-12 ${error && (form.password.length < 6 || form.password !== form.confirmPassword) ? 'input-error animate-shake' : ''}`}
                />
                <button
                  type="button" onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="label">Confirm password *</label>
              <input
                id="register-confirm-password"
                name="confirmPassword" type="password"
                value={form.confirmPassword} onChange={handle}
                placeholder="Re-enter password" className={`input ${error && form.password !== form.confirmPassword ? 'input-error animate-shake' : ''}`}
              />
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl animate-shake">
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              id="register-submit"
              type="submit" disabled={loading}
              className="btn-primary w-full justify-center py-3 mt-2"
            >
              {loading ? <Spinner size="sm" /> : null}
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
