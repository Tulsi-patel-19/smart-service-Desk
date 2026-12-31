import { useState } from 'react';
import { Icon } from './Icons';
import { PriorityBadge, StatusBadge } from './StatusBadge';
import { TICKET_STATUSES } from '../utils/constants';
import { formatDateTime, getInitials } from '../utils/formatters';

export function TicketDetailModal({ ticket, onClose, onStatusChange, onAddComment }) {
  const [reply, setReply] = useState('');

  if (!ticket) return null;

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    onAddComment(ticket.id, reply);
    setReply('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-drawer-title"
    >
      <div
        className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-indigo-600 tabular-nums">
                {ticket.id}
              </span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
            <h2
              id="ticket-drawer-title"
              className="mt-2 text-lg font-semibold leading-snug text-slate-900"
            >
              {ticket.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close ticket details"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Status quick switcher */}
          <div className="mb-6 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Update Status (Mock)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TICKET_STATUSES.map((status) => {
                const isActive = ticket.status === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onStatusChange(ticket.id, status)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Description
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{ticket.description}</p>
          </div>

          {/* Metadata grid */}
          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-slate-200/80 p-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Requester</dt>
              <dd className="mt-1 font-medium text-slate-900">{ticket.requester.name}</dd>
              <dd className="text-xs text-slate-500">{ticket.requester.department}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Assignee</dt>
              <dd className="mt-1 font-medium text-slate-900">{ticket.assignee}</dd>
              <dd className="text-xs text-slate-500">SLA: {ticket.slaDue}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Category</dt>
              <dd className="mt-1 font-medium text-slate-900">{ticket.category}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Created</dt>
              <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                {formatDateTime(ticket.createdAt)}
              </dd>
            </div>
          </dl>

          {/* Comments */}
          <div className="mt-6">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Icon name="message" className="h-3.5 w-3.5" />
              Activity &amp; Notes ({ticket.comments.length})
            </h3>
            <div className="mt-3 space-y-3">
              {ticket.comments.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-4 py-5 text-center text-xs text-slate-500">
                  No notes yet. Add an internal update below.
                </p>
              ) : (
                ticket.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-xl border border-slate-200/80 bg-white p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700">
                          {getInitials(comment.author)}
                        </span>
                        <span className="text-xs font-semibold text-slate-900">
                          {comment.author}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                          {comment.role}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {formatDateTime(comment.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">{comment.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Reply Composer */}
        <form
          onSubmit={handleReplySubmit}
          className="border-t border-slate-200 bg-slate-50/60 px-6 py-4"
        >
          <label htmlFor="ticket-reply" className="sr-only">
            Add internal note
          </label>
          <div className="flex gap-2">
            <input
              id="ticket-reply"
              type="text"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write an internal note (mock)..."
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="submit"
              disabled={!reply.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
