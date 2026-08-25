import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { ToastProvider } from '@/context/ToastContext'
import { AppLayout } from '@/components/layout/AppLayout'
import { LandingPage } from '@/pages/Landing'
import { DashboardPage } from '@/pages/Dashboard'
import { ApplicationsPage } from '@/pages/Applications'
import { AddApplicationPage } from '@/pages/AddApplication'
import { ApplicationDetailsPage } from '@/pages/ApplicationDetails'
import { InterviewsPage } from '@/pages/Interviews'
import { ColdEmailsPage } from '@/pages/ColdEmails'
import { EmailTemplatesPage } from '@/pages/EmailTemplates'
import { EmailSettingsPage } from '@/pages/EmailSettings'
import { ProfilePage } from '@/pages/Profile'
import { LoginPage, RegisterPage } from '@/pages/Login'

function RequireAuth() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--primary)] border-t-transparent" />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<RequireAuth />}>
              <Route element={<AppLayout />}>
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="applications" element={<ApplicationsPage />} />
                <Route path="applications/new" element={<AddApplicationPage />} />
                <Route path="applications/:id" element={<ApplicationDetailsPage />} />
                <Route path="applications/:id/edit" element={<ApplicationDetailsPage />} />
                <Route path="interviews" element={<InterviewsPage />} />
                <Route path="cold-emails" element={<ColdEmailsPage />} />
                <Route path="email-templates" element={<EmailTemplatesPage />} />
                <Route path="email-settings" element={<EmailSettingsPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
