import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { Icon } from '../components/Icons';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { getUserProfile } from '../services/userService';
import { getRoleMeta } from '../utils/constants';
import { classNames, formatShortDate, getInitials } from '../utils/formatters';

function ProfileSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
      <div className="h-24 bg-slate-200" />
      <div className="px-6 pb-6">
        <div className="-mt-10 flex items-end gap-4">
          <div className="h-20 w-20 rounded-2xl border-4 border-white bg-slate-300" />
          <div className="space-y-2 pb-1">
            <div className="h-5 w-40 rounded bg-slate-200" />
            <div className="h-4 w-28 rounded bg-slate-100" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-16 rounded-lg bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getUserProfile();
      // Follows agreed { success, message, data: { user } } envelope.
      const userData = response?.data?.user ?? null;

      if (response?.success && userData && typeof userData === 'object') {
        setProfile(userData);
      } else {
        setProfile(null);
        setError(
          response?.message ||
            'Unexpected profile response from server. Expected { success, message, data: { user } }.'
        );
      }
    } catch (err) {
      setProfile(null);
      setError(err?.message || 'Unable to load your profile right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const user = profile;
  const roleMeta = getRoleMeta(user?.role || currentUser?.role);

  return (
    <div>
      <PageHeader
        title="Profile"
        description="Your authenticated account details loaded from the Smart Service Desk API."
        actions={
          <button
            type="button"
            onClick={loadProfile}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Icon
              name={loading ? 'spinner' : 'refresh'}
              className="h-4 w-4 text-slate-400"
            />
            Refresh
          </button>
        }
      />

      {loading ? (
        <ProfileSkeleton />
      ) : error ? (
        <section className="rounded-xl border border-rose-200/80 bg-white p-6 shadow-xs">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 ring-1 ring-rose-100">
                <Icon name="alertCircle" className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Failed to load profile
                </h2>
                <p className="mt-1 text-xs text-slate-600">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadProfile}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <Icon name="refresh" className="h-3.5 w-3.5" />
              Try again
            </button>
          </div>
        </section>
      ) : !user ? (
        <section className="rounded-xl border border-slate-200/80 bg-white shadow-xs">
          <EmptyState
            icon="user"
            title="Profile unavailable"
            description="No user profile details were returned for your account."
            action={
              <button
                type="button"
                onClick={loadProfile}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Reload profile
              </button>
            }
          />
        </section>
      ) : (
        <div className="space-y-6">
          {/* Profile Hero Card */}
          <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
            <div className="h-24 bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500" />
            <div className="px-6 pb-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="-mt-10 flex items-end gap-4">
                  <span
                    className={classNames(
                      'flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white text-2xl font-semibold text-white shadow-md',
                      roleMeta.avatarBg
                    )}
                  >
                    {getInitials(user.name) || 'U'}
                  </span>
                  <div className="pb-1">
                    <h2 className="text-xl font-semibold text-slate-900">
                      {user.name || 'Unnamed User'}
                    </h2>
                    <p className="text-sm text-slate-500">{user.email || '—'}</p>
                  </div>
                </div>

                <span
                  className={classNames(
                    'inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset',
                    roleMeta.badge
                  )}
                >
                  <Icon name="shield" className="h-3.5 w-3.5" />
                  {roleMeta.label}
                </span>
              </div>
            </div>
          </section>

          {/* Core Account Details */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h3 className="text-base font-semibold text-slate-900">
              Account Information
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Loaded from <code className="font-mono text-[11px] text-slate-600">GET /api/users/profile</code>
            </p>

            <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-3 rounded-lg bg-slate-50/80 p-4">
                <Icon name="user" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">Full Name</dt>
                  <dd className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                    {user.name || '—'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-slate-50/80 p-4">
                <Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">Email</dt>
                  <dd className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                    {user.email || '—'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-slate-50/80 p-4">
                <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">Role</dt>
                  <dd className="mt-1">
                    <span
                      className={classNames(
                        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset',
                        roleMeta.badge
                      )}
                    >
                      {roleMeta.label}
                    </span>
                  </dd>
                </div>
              </div>
            </dl>

            {user.id || user.created_at || user.createdAt ? (
              <p className="mt-4 text-xs text-slate-400">
                {user.id ? `Account ID: ${user.id}` : ''}
                {user.id && (user.created_at || user.createdAt) ? ' · ' : ''}
                {user.created_at || user.createdAt
                  ? `Joined ${formatShortDate(user.created_at || user.createdAt)}`
                  : ''}
              </p>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}
