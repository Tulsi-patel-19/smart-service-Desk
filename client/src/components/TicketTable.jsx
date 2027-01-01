import { StatusBadge, PriorityBadge } from './StatusBadge';
import { formatRelativeTime, getInitials } from '../utils/formatters';
import { TableSkeleton } from './LoadingState';
import { EmptyState } from './EmptyState';

export function TicketTable({
  tickets,
  loading,
  onSelectTicket,
  emptyTitle,
  emptyDescription,
  emptyAction,
  compact = false,
}) {
  if (loading) {
    return <TableSkeleton rows={compact ? 5 : 7} />;
  }

  if (!tickets.length) {
    return (
      <EmptyState
        title={emptyTitle || 'No tickets found'}
        description={emptyDescription || 'There are no tickets matching your current filters.'}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200/80 text-left">
        <thead className="bg-slate-50/80">
          <tr>
            <th className="py-3 pl-5 pr-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Ticket
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Status
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Priority
            </th>
            {!compact ? (
              <th className="hidden px-3 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:table-cell">
                Category
              </th>
            ) : null}
            <th className="hidden px-3 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 md:table-cell">
              Assignee
            </th>
            <th className="py-3 pl-3 pr-5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
              Updated
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {tickets.map((ticket) => {
            const creatorName = ticket.creator?.name || 'Unknown';
            const categoryName = ticket.category?.name || '—';
            const assigneeName = ticket.assigned_staff?.name || 'Unassigned';
            const updatedAt = ticket.updated_at || ticket.created_at;

            return (
              <tr
                key={ticket.id}
                onClick={() => onSelectTicket?.(ticket)}
                className="group cursor-pointer transition-colors hover:bg-indigo-50/40"
              >
                <td className="max-w-md py-3.5 pl-5 pr-3">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-indigo-600 tabular-nums">
                          #{ticket.id}
                        </span>
                        <span className="hidden text-slate-300 sm:inline">•</span>
                        <span className="hidden truncate text-xs text-slate-500 sm:inline">
                          {creatorName}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-sm font-medium text-slate-900 group-hover:text-indigo-700">
                        {ticket.title}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3.5 align-middle">
                  <StatusBadge status={ticket.status} />
                </td>
                <td className="px-3 py-3.5 align-middle">
                  <PriorityBadge priority={ticket.priority} />
                </td>
                {!compact ? (
                  <td className="hidden px-3 py-3.5 align-middle text-xs font-medium text-slate-600 lg:table-cell">
                    {categoryName}
                  </td>
                ) : null}
                <td className="hidden px-3 py-3.5 align-middle md:table-cell">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                        assigneeName === 'Unassigned'
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-slate-700 text-white'
                      }`}
                    >
                      {assigneeName === 'Unassigned' ? '?' : getInitials(assigneeName)}
                    </span>
                    <span className="truncate text-xs font-medium text-slate-700">
                      {assigneeName}
                    </span>
                  </div>
                </td>
                <td className="py-3.5 pl-3 pr-5 text-right align-middle text-xs text-slate-500 whitespace-nowrap tabular-nums">
                  {formatRelativeTime(updatedAt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
