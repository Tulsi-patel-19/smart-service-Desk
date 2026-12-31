import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { TicketTable } from '../components/TicketTable';
import { TicketDetailModal } from '../components/TicketDetailModal';
import { Icon } from '../components/Icons';
import { useTickets } from '../hooks/useTickets';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../utils/constants';
import { classNames } from '../utils/formatters';

export function TicketsPage() {
  const {
    tickets,
    loading,
    globalSearch,
    setGlobalSearch,
    updateTicketStatus,
    addComment,
  } = useTickets();

  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || null,
    [tickets, selectedTicketId]
  );

  const filteredTickets = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || ticket.priority === priorityFilter;
      const matchesSearch =
        !query ||
        ticket.id.toLowerCase().includes(query) ||
        ticket.title.toLowerCase().includes(query) ||
        ticket.requester.name.toLowerCase().includes(query) ||
        ticket.category.toLowerCase().includes(query) ||
        ticket.assignee.toLowerCase().includes(query);

      return matchesStatus && matchesPriority && matchesSearch;
    });
  }, [tickets, statusFilter, priorityFilter, globalSearch]);

  const hasFilters = statusFilter !== 'All' || priorityFilter !== 'All' || globalSearch.trim() !== '';

  const resetFilters = () => {
    setStatusFilter('All');
    setPriorityFilter('All');
    setGlobalSearch('');
  };

  return (
    <div>
      <PageHeader
        title="Tickets"
        description="Browse, filter, and triage all service desk requests across teams."
        actions={
          <Link
            to="/tickets/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <Icon name="plus" className="h-4 w-4" strokeWidth={2.2} />
            Create Ticket
          </Link>
        }
      />

      {/* Filter Bar */}
      <div className="mb-4 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Status tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', ...TICKET_STATUSES].map((status) => {
              const count =
                status === 'All'
                  ? tickets.length
                  : tickets.filter((t) => t.status === status).length;
              const isActive = statusFilter === status;

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={classNames(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  )}
                >
                  {status}
                  <span
                    className={classNames(
                      'rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                      isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Priority dropdown + reset */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <Icon name="filter" className="h-4 w-4 text-slate-400" />
              <label htmlFor="priority-filter" className="sr-only">
                Filter by priority
              </label>
              <select
                id="priority-filter"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="All">All Priorities</option>
                {TICKET_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50"
              >
                Reset filters
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Table Card */}
      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-3.5">
          <p className="text-xs font-medium text-slate-500">
            Showing{' '}
            <span className="font-semibold text-slate-900 tabular-nums">
              {filteredTickets.length}
            </span>{' '}
            of <span className="tabular-nums">{tickets.length}</span> tickets
          </p>
          <span className="text-xs text-slate-400">Select a row for details</span>
        </div>

        <TicketTable
          tickets={filteredTickets}
          loading={loading}
          onSelectTicket={(ticket) => setSelectedTicketId(ticket.id)}
          emptyTitle="No matching tickets"
          emptyDescription="No tickets match your selected search query or status/priority filters."
          emptyAction={
            hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Clear all filters
              </button>
            ) : (
              <Link
                to="/tickets/new"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Icon name="plus" className="h-3.5 w-3.5" />
                Create first ticket
              </Link>
            )
          }
        />
      </section>

      <TicketDetailModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicketId(null)}
        onStatusChange={updateTicketStatus}
        onAddComment={addComment}
      />
    </div>
  );
}
