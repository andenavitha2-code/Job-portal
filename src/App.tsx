import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { ToastProvider } from '@/context/ToastContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AppShell } from '@/components/AppShell'
import { useAuth } from '@/hooks/useAuth'
import { LoadingScreen } from '@/components/LoadingScreen'

import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'

import JobsList from '@/pages/candidate/JobsList'
import JobDetails from '@/pages/candidate/JobDetails'
import SavedJobsPage from '@/pages/candidate/SavedJobsPage'
import ApplicationsPage from '@/pages/candidate/ApplicationsPage'
import ProfilePage from '@/pages/candidate/ProfilePage'

import HrJobPostings from '@/pages/hr/HrJobPostings'
import HrJobForm from '@/pages/hr/HrJobForm'
import HrApplicants from '@/pages/hr/HrApplicants'
import HrPipeline from '@/pages/hr/HrPipeline'

function RoleAwareIndex() {
  const { user, isLoading } = useAuth()
  if (isLoading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'hr' ? '/hr/jobs' : '/jobs'} replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/" element={<RoleAwareIndex />} />

      {/* Candidate-only routes */}
      <Route element={<ProtectedRoute allowedRoles={['candidate']} />}>
        <Route element={<AppShell />}>
          <Route path="/jobs" element={<JobsList />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/saved" element={<SavedJobsPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* HR-only routes */}
      <Route element={<ProtectedRoute allowedRoles={['hr']} />}>
        <Route element={<AppShell />}>
          <Route path="/hr/jobs" element={<HrJobPostings />} />
          <Route path="/hr/jobs/new" element={<HrJobForm />} />
          <Route path="/hr/jobs/:id/edit" element={<HrJobForm />} />
          <Route path="/hr/jobs/:id/applicants" element={<HrApplicants />} />
          <Route path="/hr/pipeline" element={<HrPipeline />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
