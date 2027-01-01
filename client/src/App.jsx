import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TicketProvider } from './hooks/useTickets';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicOnlyRoute } from './components/PublicOnlyRoute';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StaffRegisterPage } from './pages/StaffRegisterPage';
import { AdminSetupPage } from './pages/AdminSetupPage';
import { AdminStaffPage } from './pages/AdminStaffPage';
import { DashboardPage } from './pages/DashboardPage';
import { TicketsPage } from './pages/TicketsPage';
import { CreateTicketPage } from './pages/CreateTicketPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { getDashboardPath, USER_ROLES } from './utils/constants';

function RoleDashboardRedirect() {
  const { currentUser } = useAuth();
  return <Navigate to={getDashboardPath(currentUser?.role)} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <TicketProvider>
        <BrowserRouter>
          <Routes>
            {/* Public authentication routes */}
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/register/staff" element={<StaffRegisterPage />} />
              <Route path="/setup-admin" element={<AdminSetupPage />} />
            </Route>

            {/* Protected workspace routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/" element={<RoleDashboardRedirect />} />
                <Route path="/dashboard" element={<RoleDashboardRedirect />} />

                {/* Role-specific dashboards */}
                <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.EMPLOYEE]} />}>
                  <Route path="/employee/dashboard" element={<DashboardPage />} />
                </Route>
                <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.STAFF]} />}>
                  <Route path="/staff/dashboard" element={<DashboardPage />} />
                </Route>
                <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} />}>
                  <Route path="/admin/dashboard" element={<DashboardPage />} />
                  <Route path="/admin/staff" element={<AdminStaffPage />} />
                </Route>

                {/* Shared ticket & profile routes */}
                <Route path="/tickets" element={<TicketsPage />} />
                <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.EMPLOYEE, USER_ROLES.ADMIN]} />}>
                  <Route path="/tickets/new" element={<CreateTicketPage />} />
                </Route>
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </TicketProvider>
    </AuthProvider>
  );
}
