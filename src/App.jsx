import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { CustomerRoute, AdminRoute, GuestRoute } from './routes/ProtectedRoute'

import CustomerLayout from './layouts/CustomerLayout'
import AdminLayout from './layouts/AdminLayout'

import LandingPage  from './pages/LandingPage'
import LoginPage    from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

import DashboardPage   from './pages/customer/dashboard/DashboardPage'
import PoliciesPage    from './pages/customer/policies/PoliciesPage'
import MyPoliciesPage  from './pages/customer/policies/MyPoliciesPage'
import UserPolicyDetailsPage from './pages/customer/policies/UserPolicyDetailsPage'
import ClaimsPage      from './pages/customer/claims/ClaimsPage'

import AdminDashboard  from './pages/admin/AdminDashboard'
import ManagePolicies  from './pages/admin/ManagePolicies'
import ManageUsers     from './pages/admin/ManageUsers'
import ManageClaims    from './pages/admin/ManageClaims'

import ProfilePage   from './pages/customer/ProfilePage'

import { NotificationProvider } from './context/NotificationContext'

import AIAssistant from './components/common/AIAssistant'

export default function App() {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <AuthProvider>
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  borderRadius: '12px',
                  fontFamily: 'Sora, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                },
                success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
                error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
              }}
            />
            <AIAssistant />
            <Routes>
            {/* Public Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Guest-only */}
            <Route element={<GuestRoute />}>
              <Route path="/login"    element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Customer-only */}
            <Route element={<CustomerRoute />}>
              <Route element={<CustomerLayout />}>
                <Route path="/dashboard"    element={<DashboardPage />} />
                <Route path="/policies"     element={<PoliciesPage />} />
                <Route path="/my-policies"  element={<MyPoliciesPage />} />
                <Route path="/my-policies/:id" element={<UserPolicyDetailsPage />} />
                <Route path="/claims"       element={<ClaimsPage />} />
                <Route path="/profile"      element={<ProfilePage />} />
              </Route>
            </Route>

            {/* Admin-only */}
            <Route element={<AdminRoute />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/policies"  element={<ManagePolicies />} />
                <Route path="/admin/users"     element={<ManageUsers />} />
                <Route path="/admin/claims"    element={<ManageClaims />} />
                <Route path="/admin/profile"   element={<ProfilePage />} />
                <Route path="/admin"           element={<Navigate to="/admin/dashboard" replace />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
     </NotificationProvider>
    </ThemeProvider>
  )
}
