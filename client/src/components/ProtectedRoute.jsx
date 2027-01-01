import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath, hasRoleAccess } from '../utils/constants';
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
 * Protects private routes and optionally enforces role-based access in the UI.
 * Note: The backend always enforces authoritative role checks on every API call.
 */
export function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (Array.isArray(allowedRoles) && !hasRoleAccess(currentUser?.role, allowedRoles)) {
    const homePath = getDashboardPath(currentUser?.role);
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <div className="rounded-2xl border border-rose-200/80 bg-white p-8 shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 ring-1 ring-rose-100">
            <Icon name="shield" className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-semibold text-slate-900">Access Restricted</h1>
          <p className="mt-2 text-sm text-slate-500">
            Your account role does not have permission to view this page.
          </p>
          <Link
            to={homePath}
            className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            Go to Your Dashboard
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
