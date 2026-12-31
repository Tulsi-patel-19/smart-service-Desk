import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from './Icons';

export function AuthLoadingScreen() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
        <Icon name="spinner" className="h-6 w-6" strokeWidth={2} />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-900">
        Verifying your session...
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Please wait while we check your authentication status.
      </p>
    </div>
  );
}

/**
 * Protects private routes: redirects unauthenticated visitors to /login
 * while preserving the intended destination path.
 */
export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
