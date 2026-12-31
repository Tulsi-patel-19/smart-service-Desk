import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { Icon } from '../components/Icons';
import { ACTIVITY_FEED, CURRENT_USER } from '../data/mockData';
import { classNames, formatShortDate, getInitials } from '../utils/formatters';

export function ProfilePage() {
  const [preferences, setPreferences] = useState({
    emailEscalations: true,
    slaWarnings: true,
    dailyDigest: false,
    autoAssign: true,
  });
  const [savedBanner, setSavedBanner] = useState(false);

  const togglePreference = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
    setSavedBanner(false);
  };

  const handleSave = () => {
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const preferenceItems = [
    {
      key: 'emailEscalations',
      title: 'Escalation email alerts',
      description: 'Receive email notifications when a ticket escalates to Urgent.',
    },
    {
      key: 'slaWarnings',
      title: 'SLA breach reminders',
      description: 'Get notified 1 hour before an assigned ticket reaches its SLA target.',
    },
    {
      key: 'autoAssign',
      title: 'Auto-route Access & Identity tickets',
      description: 'Include me in round-robin assignment for SSO and access issues.',
    },
    {
      key: 'dailyDigest',
      title: 'Daily summary digest',
      description: 'Morning snapshot of open queue counts and resolved tickets.',
    },
  ];

  return (
    <div>
      <PageHeader
        title="Profile"
        description="Manage your agent details, notification preferences, and recent activity."
      />

      {/* Profile Hero Card */}
      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
        <div className="h-24 bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500" />
        <div className="px-6 pb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="-mt-10 flex items-end gap-4">
              <span
                className={classNames(
                  'flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white text-2xl font-semibold text-white shadow-md',
                  CURRENT_USER.avatarColor
                )}
              >
                {getInitials(CURRENT_USER.name)}
              </span>
              <div className="pb-1">
                <h2 className="text-xl font-semibold text-slate-900">{CURRENT_USER.name}</h2>
                <p className="text-sm text-slate-500">
                  {CURRENT_USER.role} · {CURRENT_USER.department}
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Active Agent (Mock)
            </span>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500">Resolved this month</p>
              <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
                {CURRENT_USER.stats.resolvedThisMonth}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Avg. First Response</p>
              <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
                {CURRENT_USER.stats.avgFirstResponse}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">CSAT Score</p>
              <p className="mt-1 text-xl font-semibold text-emerald-700 tabular-nums">
                {CURRENT_USER.stats.csatScore}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Active Assigned</p>
              <p className="mt-1 text-xl font-semibold text-indigo-700 tabular-nums">
                {CURRENT_USER.stats.activeAssigned}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Account Info + Preferences */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h3 className="text-base font-semibold text-slate-900">Account Information</h3>
            <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-lg bg-slate-50/80 p-3.5">
                <Icon name="mail" className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <dt className="text-xs text-slate-500">Email</dt>
                  <dd className="text-sm font-medium text-slate-900">{CURRENT_USER.email}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-lg bg-slate-50/80 p-3.5">
                <Icon name="phone" className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <dt className="text-xs text-slate-500">Phone</dt>
                  <dd className="text-sm font-medium text-slate-900 tabular-nums">
                    {CURRENT_USER.phone}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-lg bg-slate-50/80 p-3.5">
                <Icon name="building" className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <dt className="text-xs text-slate-500">Department</dt>
                  <dd className="text-sm font-medium text-slate-900">
                    {CURRENT_USER.department}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-lg bg-slate-50/80 p-3.5">
                <Icon name="mapPin" className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <dt className="text-xs text-slate-500">Location &amp; Timezone</dt>
                  <dd className="text-sm font-medium text-slate-900">
                    {CURRENT_USER.location}
                  </dd>
                  <dd className="text-xs text-slate-500">{CURRENT_USER.timezone}</dd>
                </div>
              </div>
            </dl>
            <p className="mt-4 text-xs text-slate-400">
              Member since {formatShortDate(CURRENT_USER.joinedAt)} · Agent ID {CURRENT_USER.id}
            </p>
          </section>

          <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Notification Preferences
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Local mock settings — ready to sync with user preferences API later.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                Save Preferences
              </button>
            </div>

            {savedBanner ? (
              <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700">
                Preferences updated in local preview state.
              </div>
            ) : null}

            <div className="mt-4 divide-y divide-slate-100">
              {preferenceItems.map((item) => {
                const enabled = preferences[item.key];
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      onClick={() => togglePreference(item.key)}
                      className={classNames(
                        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/30',
                        enabled ? 'bg-indigo-600' : 'bg-slate-200'
                      )}
                    >
                      <span
                        className={classNames(
                          'inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform',
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        )}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Recent Activity */}
        <section className="h-fit rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h3 className="text-base font-semibold text-slate-900">Recent Activity</h3>
          <p className="mt-0.5 text-xs text-slate-500">Latest workspace actions</p>

          <ol className="mt-5 space-y-5 border-l border-slate-200 pl-4">
            {ACTIVITY_FEED.map((item) => (
              <li key={item.id} className="relative">
                <span
                  className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-500"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-slate-900">{item.action}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{item.detail}</p>
                <p className="mt-1 text-[11px] font-medium text-slate-400">{item.time}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
