import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import type { Role } from '@/types'
import { LoadingScreen } from '@/components/LoadingScreen'

interface ProtectedRouteProps {
  allowedRoles: Role[]
}

/**
 * Guards a subtree of routes: requires an authenticated session, and
 * further restricts access to the given role(s). A logged-in user of
 * the wrong role is redirected to their own home rather than shown
 * the other role's screens — this is the app's role-based access
 * control boundary.
 */
export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <LoadingScreen />

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (!allowedRoles.includes(user.role)) {
    const home = user.role === 'hr' ? '/hr/jobs' : '/jobs'
    return <Navigate to={home} replace />
  }

  return <Outlet />
}
