import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { StatCardsSkeleton } from '../components/LoadingState';
import { TicketTable } from '../components/TicketTable';
import { TicketDetailModal } from '../components/TicketDetailModal';
import { Icon } from '../components/Icons';
import { useTickets } from '../hooks/useTickets';
import { useAuth } from '../context/AuthContext';
import {
  getPriorityLabel,
  getRoleMeta,
  normalizeRole,
  TICKET_PRIORITIES,
  USER_ROLES,
} from '../utils/constants';

export function DashboardPage() {
  const { currentUser } = useAuth();
  const {
    tickets,
    categories,
    staffList,
    usersList,
    loading,
    error,
    stats,
    updateTicket,
    assignTicket,
    deleteTicket,
    fetchComments,
    addComment,
    refreshTickets,
  } = useTickets();
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const firstName = currentUser?.name?.trim().split(/\s+/)[0] || 'there';
  const isAdmin = normalizeRole(currentUser?.role) === USER_ROLES.ADMIN;

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || null,
    [tickets, selectedTicketId]
  );

  const recentTickets = useMemo(() => tickets.slice(0, 6), [tickets]);

  const priorityBreakdown = useMemo(() => {
    const active = tickets.filter((t) => t.status !== 'resolved');
    const denom = Math.max(active.length, 1);
    return TICKET_PRIORITIES.map((priority) => {
      const count = active.filter((t) => t.priority === priority).length;
      return {
        priority,
        label: getPriorityLabel(priority),
        count,
        pct: Math.round((count / denom) * 100),
      };
    });
  }, [tickets]);

  const resolutionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

  const barColors = {
    high: 'bg-orange-500',
    medium: 'bg-amber-400',
    low: 'bg-slate-400',
  };

  return (
    <div>
      <PageHeader
        title={`Good day, ${firstName}`}
        description="Live overview of Smart Service Desk requests from MySQL."
        actions={
          <>
            <button
              type="button"
              onClick={refreshTickets}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              <Icon name={loading ? 'spinner' : 'refresh'} className="h-4 w-4 text-slate-400" />
              Refresh
            </button>
            <Link
              to="/tickets/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              <Icon name="plus" className="h-4 w-4" strokeWidth={2.2} />
              Create Ticket
            </Link>
          </>
        }
      />

      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700"
        >
          <div className="flex items-center gap-2">
            <Icon name="alertCircle" className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={refreshTickets}
            className="font-semibold underline hover:text-rose-800"
          >
            Retry
          </button>
        </div>
      ) : null}

      {/* Statistics Cards */}
      {loading ? (
        <StatCardsSkeleton />
      ) : (
        <section
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Service desk summary statistics"
        >
          <StatCard
            label="Total Tickets"
            value={stats.total}
            icon="ticket"
            accent="indigo"
            helper="visible in your workspace"
          />
          <StatCard
            label="Open Queue"
            value={stats.open}
            icon="alertCircle"
            accent="sky"
            trend={
              stats.highPriority > 0
                ? { label: `${stats.highPriority} high`, positive: false }
                : { label: 'Normal', positive: true }
            }
            helper="awaiting action"
          />
          <StatCard
            label="In Progress"
            value={stats.inProgress}
            icon="clock"
            accent="amber"
            helper="actively being handled"
          />
          <StatCard
            label="Resolved"
            value={stats.resolved}
            icon="checkCircle"
            accent="emerald"
            trend={{ label: `${resolutionRate}%`, positive: resolutionRate >= 50 }}
            helper="resolution rate"
          />
        </section>
      )}

      {/* Main Content Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent tickets table */}
        <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Tickets</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Click any ticket row to inspect details, comment, or update status.
              </p>
            </div>
            <Link
              to="/tickets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
            >
              View all
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </div>

          <TicketTable
            tickets={recentTickets}
            loading={loading}
            compact
            onSelectTicket={(ticket) => setSelectedTicketId(ticket.id)}
          />
        </section>

        {/* Right summary column */}
        <div className="space-y-6">
          {/* Priority breakdown */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Active by Priority</h2>
              <Icon name="trendingUp" className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-0.5 text-xs text-slate-500">Distribution of unresolved tickets</p>

            <div className="mt-5 space-y-4">
              {priorityBreakdown.map((item) => (
                <div key={item.priority}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{item.label}</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {item.count}{' '}
                      <span className="font-normal text-slate-400">({item.pct}%)</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColors[item.priority]}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Categories Card */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Categories</h2>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                {categories.length}
              </span>
            </div>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {categories.length === 0 ? (
                <li className="text-xs text-slate-400">No categories loaded.</li>
              ) : (
                categories.map((cat) => (
                  <li
                    key={cat.id}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {cat.name}
                  </li>
                ))
              )}
            </ul>
          </section>

          {/* Admin Users & Staff Overview */}
          {isAdmin ? (
            <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Users</h2>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 tabular-nums">
                  {usersList.length} total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {staffList.length} support staff available for assignment
              </p>
              <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                {usersList.map((u) => {
                  const meta = getRoleMeta(u.role);
                  return (
                    <li
                      key={u.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50/80 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{u.name}</p>
                        <p className="truncate text-[11px] text-slate-500">{u.email}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </div>
      </div>

      <TicketDetailModal
        ticket={selectedTicket}
        staffList={staffList}
        onClose={() => setSelectedTicketId(null)}
        onUpdateTicket={updateTicket}
        onAssignTicket={assignTicket}
        onDeleteTicket={deleteTicket}
        onFetchComments={fetchComments}
        onAddComment={addComment}
      />
    </div>
  );
}
