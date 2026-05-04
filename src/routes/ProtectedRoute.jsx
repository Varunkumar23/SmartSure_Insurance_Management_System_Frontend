import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingScreen from '../components/common/LoadingScreen'

export const CustomerRoute = () => {
  const { token, loading, isAdmin } = useAuth()
  if (loading) return <LoadingScreen />
  if (!token) return <Navigate to="/login" replace />
  if (isAdmin) return <Navigate to="/admin/dashboard" replace />
  return <Outlet />
}

export const AdminRoute = () => {
  const { token, loading, isAdmin } = useAuth()
  if (loading) return <LoadingScreen />
  if (!token) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export const GuestRoute = () => {
  const { token, loading, isAdmin } = useAuth()
  if (loading) return <LoadingScreen />
  if (!token) return <Outlet />
  return isAdmin ? <Navigate to="/admin/dashboard" replace /> : <Navigate to="/dashboard" replace />
}
