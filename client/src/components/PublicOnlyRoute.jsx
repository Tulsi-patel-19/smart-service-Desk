import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/constants';
import { AuthLoadingScreen } from './ProtectedRoute';

/**
 * Wraps public auth routes (/login, /register, /register/staff, /setup-admin)
 * so signed-in users are redirected straight to their role-specific dashboard.
 */
export function PublicOnlyRoute() {
  const { isAuthenticated, currentUser, loading } = useAuth();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to={getDashboardPath(currentUser?.role)} replace />;
  }

  return <Outlet />;
}
