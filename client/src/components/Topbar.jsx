import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from './Icons';
import { useAuth } from '../context/AuthContext';
import { NOTIFICATIONS } from '../data/mockData';
import { getRoleMeta } from '../utils/constants';
import { classNames, getInitials } from '../utils/formatters';

export function Topbar({ onOpenMenu, searchValue, onSearchChange }) {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;
  const displayName = currentUser?.name || 'User';
  const displayEmail = currentUser?.email || '';
  const roleMeta = getRoleMeta(currentUser?.role);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate('/tickets');
    }
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      {/* Left: mobile menu + search */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>

        <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tickets by ID, subject, or requester..."
            aria-label="Search tickets"
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </form>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/tickets/new"
          className="hidden items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 sm:inline-flex"
        >
          <Icon name="plus" className="h-4 w-4" strokeWidth={2.2} />
          New Ticket
        </Link>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Notifications"
          >
            <Icon name="bell" className="h-5 w-5" />
            {unreadCount > 0 ? (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            ) : null}
          </button>

          {notifOpen ? (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">Notifications</p>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                  {unreadCount} new
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {NOTIFICATIONS.map((item) => (
                  <div
                    key={item.id}
                    className={classNames(
                      'px-4 py-3 transition-colors hover:bg-slate-50',
                      item.unread && 'bg-indigo-50/30'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                      <span className="shrink-0 text-[11px] text-slate-400">{item.time}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-lg p-1 pr-2 transition-colors hover:bg-slate-100"
            aria-label="Open profile menu"
          >
            <span
              className={classNames(
                'flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white',
                roleMeta.avatarBg
              )}
            >
              {getInitials(displayName) || 'U'}
            </span>
            <span className="hidden text-left md:block">
              <span className="block text-xs font-semibold text-slate-900">
                {displayName}
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                {roleMeta.label}
              </span>
            </span>
          </button>

          {profileOpen ? (
            <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
              <div className="border-b border-slate-100 px-4 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {displayName}
                  </p>
                  <span
                    className={classNames(
                      'shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset',
                      roleMeta.badge
                    )}
                  >
                    {roleMeta.label}
                  </span>
                </div>
                {displayEmail ? (
                  <p className="mt-0.5 truncate text-xs text-slate-500">{displayEmail}</p>
                ) : null}
              </div>
              <Link
                to="/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                <Icon name="user" className="h-4 w-4 text-slate-400" />
                My Profile
              </Link>
              <Link
                to="/tickets/new"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                <Icon name="plusCircle" className="h-4 w-4 text-slate-400" />
                Create Ticket
              </Link>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
              >
                <Icon name="logout" className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
