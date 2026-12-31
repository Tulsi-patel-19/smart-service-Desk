import { Link, NavLink, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.svg';
import { Icon } from './Icons';
import { useAuth } from '../context/AuthContext';
import {
  getRoleMeta,
  hasRoleAccess,
  NAV_ITEMS,
  normalizeRole,
} from '../utils/constants';
import { classNames, getInitials } from '../utils/formatters';

export function Sidebar({ open, onClose, openCount }) {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const userRole = normalizeRole(currentUser?.role);
  const roleMeta = getRoleMeta(userRole);
  const displayName = currentUser?.name || 'User';

  // Role-aware navigation is UX only; the backend enforces all authorization.
  const visibleNavItems = NAV_ITEMS.filter((item) =>
    hasRoleAccess(userRole, item.allowedRoles)
  );

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 px-5">
        <Link
          to="/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <img src={logo} alt="Smart Service Desk logo" className="h-8 w-8" />
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-slate-900">
              Smart Service Desk
            </p>
            <p className="text-[11px] font-medium text-slate-400">
              {roleMeta.workspaceLabel}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          aria-label="Close navigation menu"
        >
          <Icon name="close" className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>
        <nav className="mt-2 space-y-1" aria-label="Main navigation">
          {visibleNavItems.map((item) => {
            const label = item.roleLabels?.[userRole] || item.label;
            const showCount =
              openCount > 0 &&
              Array.isArray(item.showCountForRoles) &&
              item.showCountForRoles.includes(userRole);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/tickets'}
                onClick={onClose}
                className={({ isActive }) =>
                  classNames(
                    'group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        name={item.icon}
                        className={classNames(
                          'h-4.5 w-4.5 transition-colors',
                          isActive
                            ? 'text-indigo-600'
                            : 'text-slate-400 group-hover:text-slate-600'
                        )}
                      />
                      {label}
                    </span>
                    {showCount ? (
                      <span
                        className={classNames(
                          'rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                          isActive
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-slate-100 text-slate-600'
                        )}
                      >
                        {openCount}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Integration status card */}
        <div className="mt-8 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
            <p className="text-xs font-semibold text-slate-700">Tickets: Mock Mode</p>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Authentication and profile use live APIs; ticket and dashboard views still use local mock data.
          </p>
        </div>
      </div>

      {/* User profile section */}
      <div className="border-t border-slate-200/80 p-3">
        <div className="flex items-center gap-2 rounded-lg p-2 transition-colors hover:bg-slate-50">
          <Link to="/profile" onClick={onClose} className="flex min-w-0 flex-1 items-center gap-3">
            <span
              className={classNames(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white',
                roleMeta.avatarBg
              )}
            >
              {getInitials(displayName) || 'U'}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {displayName}
              </p>
              <span
                className={classNames(
                  'mt-0.5 inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset',
                  roleMeta.badge
                )}
              >
                {roleMeta.label}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
            aria-label="Sign out"
          >
            <Icon name="logout" className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:border-r lg:border-slate-200/80">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-slate-200 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
