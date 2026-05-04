import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

// ── JWT helpers ──────────────────────────────────────────
function parseJwt(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

function isTokenExpired(token) {
  const payload = parseJwt(token)
  if (!payload || !payload.exp) return true
  return Date.now() / 1000 > payload.exp
}

// ── Provider ─────────────────────────────────────────────
export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => sessionStorage.getItem('token'))
  const [user, setUser] = useState(() => {
    const t = sessionStorage.getItem('token')
    if (t && !isTokenExpired(t)) {
      const payload = parseJwt(t)
      let role = payload?.role || (payload?.authorities && payload.authorities.some(a => a.authority === 'ROLE_ADMIN') ? 'ADMIN' : 'CUSTOMER')
      
      // Strict normalization
      role = String(role).toUpperCase().replace('ROLE_', '')
      
      return {
        id: payload?.id || null,
        email: payload?.sub || '',
        role: role
      }
    }
    return null
  })
  const [loading, setLoading] = useState(true)
  const [isAuthReady, setIsAuthReady] = useState(false)

  const logout = useCallback(() => {
    sessionStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setIsAuthReady(true)
  }, [])

  // On app load: validate token and rehydrate user synchronously from JWT
  const initializeAuth = useCallback(() => {
    if (!token) {
      setIsAuthReady(true)
      setLoading(false)
      return
    }

    if (isTokenExpired(token)) {
      logout()
      setIsAuthReady(true)
      setLoading(false)
      return
    }

    // Hydrate purely from JWT payload
    const payload = parseJwt(token)
    if (payload) {
      setUser({
        id: payload.id || null,
        email: payload.sub || '',
        role: payload.role || (payload.authorities && payload.authorities.some(a => a.authority === 'ROLE_ADMIN') ? 'ADMIN' : 'CUSTOMER')
      })
    } else {
      logout()
    }
    
    setIsAuthReady(true)
    setLoading(false)
  }, [token, logout])

  useEffect(() => { initializeAuth() }, [initializeAuth])

  // ── Login ────────────────────────────────────────────
  const login = useCallback(async (credentials) => {
    // Returns unwrapped AuthResponse { token, role }
    const data = await authAPI.login(credentials)
    const jwt = data.token
    if (!jwt) throw new Error('No token received from server')

    sessionStorage.setItem('token', jwt)
    setToken(jwt)

    // Build user from login response + JWT claims (no extra API call needed)
    const payload = parseJwt(jwt)
    
    let role = data.role || payload?.role || 'CUSTOMER'
    role = String(role).toUpperCase().replace('ROLE_', '')

    const userData = {
      id:    payload?.id || null,
      email: payload?.sub || credentials.email,
      role:  role,
    }
    setUser(userData)
    setIsAuthReady(true)
    return userData
  }, [])

  // ── Register ─────────────────────────────────────────
  const register = useCallback(async ({ firstName, lastName, email, password }) => {
    const name = [firstName, lastName].filter(Boolean).join(' ').trim()
    const data = await authAPI.register({ name, email, password })
    return data
  }, [])

  // isAdmin: backend role is 'ADMIN' or 'ROLE_ADMIN'
  const isAdmin = React.useMemo(() => 
    user?.role === 'ADMIN' || user?.role === 'ROLE_ADMIN'
  , [user?.role])

  const isAuthenticated = React.useMemo(() => !!token && !!user, [token, user])

  const contextValue = React.useMemo(() => ({
    user, setUser, token, loading, isAuthReady,
    isAuthenticated,
    login, register, logout, isAdmin
  }), [user, token, loading, isAuthReady, isAuthenticated, login, register, logout, isAdmin])

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
