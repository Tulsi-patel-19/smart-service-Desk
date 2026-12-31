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
import { CURRENT_USER } from '../data/mockData';
import { TICKET_PRIORITIES } from '../utils/constants';

export function DashboardPage() {
  const { currentUser } = useAuth();
  const { tickets, loading, stats, updateTicketStatus, addComment, refreshTickets } =
    useTickets();
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const firstName = currentUser?.name?.trim().split(/\s+/)[0] || 'there';

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || null,
    [tickets, selectedTicketId]
  );

  const recentTickets = useMemo(() => tickets.slice(0, 6), [tickets]);

  const priorityBreakdown = useMemo(() => {
    const active = tickets.filter((t) => t.status !== 'Closed');
    const denom = Math.max(active.length, 1);
    return TICKET_PRIORITIES.map((priority) => {
      const count = active.filter((t) => t.priority === priority).length;
      return {
        priority,
        count,
        pct: Math.round((count / denom) * 100),
      };
    });
  }, [tickets]);

  const barColors = {
    Urgent: 'bg-rose-500',
    High: 'bg-orange-500',
    Medium: 'bg-amber-400',
    Low: 'bg-slate-400',
  };

  return (
    <div>
      <PageHeader
        title={`Good day, ${firstName}`}
        description="Here is the latest snapshot of incoming requests, SLA status, and active tickets."
        actions={
          <>
            <button
              type="button"
              onClick={refreshTickets}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <Icon name="refresh" className="h-4 w-4 text-slate-400" />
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
            trend={{ label: '+12%', positive: true }}
            helper="vs. last 30 days"
          />
          <StatCard
            label="Open Queue"
            value={stats.open}
            icon="alertCircle"
            accent="sky"
            trend={
              stats.urgent > 0
                ? { label: `${stats.urgent} urgent`, positive: false }
                : { label: 'All normal', positive: true }
            }
            helper="awaiting triage or action"
          />
          <StatCard
            label="In Progress"
            value={stats.inProgress}
            icon="clock"
            accent="amber"
            trend={{ label: '18m avg', positive: true }}
            helper="first response time"
          />
          <StatCard
            label="Resolved / Closed"
            value={stats.resolved}
            icon="checkCircle"
            accent="emerald"
            trend={{ label: '98.4% SLA', positive: true }}
            helper="resolved within target"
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
                Click any ticket row to inspect details or update status.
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
            <p className="mt-0.5 text-xs text-slate-500">Distribution of non-closed tickets</p>

            <div className="mt-5 space-y-4">
              {priorityBreakdown.map((item) => (
                <div key={item.priority}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{item.priority}</span>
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

          {/* SLA Health card */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <Icon name="shield" className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">SLA Performance</h2>
                <p className="text-xs text-slate-500">Rolling 7-day target health</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3.5">
              <div>
                <p className="text-xs text-slate-500">First Response</p>
                <p className="mt-0.5 text-lg font-semibold text-slate-900 tabular-nums">
                  {CURRENT_USER.stats.avgFirstResponse}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">CSAT Score</p>
                <p className="mt-0.5 text-lg font-semibold text-emerald-700 tabular-nums">
                  {CURRENT_USER.stats.csatScore}
                </p>
              </div>
            </div>

            <Link
              to="/tickets/new"
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Log a new incident
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </section>
        </div>
      </div>

      <TicketDetailModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicketId(null)}
        onStatusChange={updateTicketStatus}
        onAddComment={addComment}
      />
    </div>
  );
}
