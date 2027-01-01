import { useEffect, useState } from 'react';
import { Icon } from './Icons';
import { PriorityBadge, StatusBadge } from './StatusBadge';
import { useAuth } from '../context/AuthContext';
import {
  getPriorityLabel,
  getRoleMeta,
  getStatusLabel,
  normalizeRole,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  USER_ROLES,
} from '../utils/constants';
import { formatDateTime, getInitials } from '../utils/formatters';

export function TicketDetailModal({
  ticket,
  staffList = [],
  onClose,
  onUpdateTicket,
  onAssignTicket,
  onDeleteTicket,
  onFetchComments,
  onAddComment,
}) {
  const { currentUser } = useAuth();
  const userRole = normalizeRole(currentUser?.role);
  const isAdmin = userRole === USER_ROLES.ADMIN;
  const isStaff = userRole === USER_ROLES.STAFF;
  const canUpdateStatus = isAdmin || (isStaff && ticket?.assigned_to === currentUser?.id);
  const canUpdatePriority =
    isAdmin ||
    (isStaff && ticket?.assigned_to === currentUser?.id) ||
    ticket?.created_by === currentUser?.id;

  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [reply, setReply] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [commentBusy, setCommentBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    setFeedback({ type: '', message: '' });
    setConfirmDelete(false);
    setReply('');

    if (!ticket?.id || !onFetchComments) {
      setComments([]);
      return;
    }

    let active = true;
    setCommentsLoading(true);
    onFetchComments(ticket.id)
      .then((list) => {
        if (active) setComments(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (active) {
          setComments([]);
          setFeedback({
            type: 'error',
            message: err?.message || 'Unable to load comments for this ticket.',
          });
        }
      })
      .finally(() => {
        if (active) setCommentsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [ticket?.id, onFetchComments]);

  if (!ticket) return null;

  const creatorName = ticket.creator?.name || 'Unknown';
  const creatorEmail = ticket.creator?.email || '';
  const assigneeName = ticket.assigned_staff?.name || 'Unassigned';
  const categoryName = ticket.category?.name || '—';

  const handleStatusChange = async (nextStatus) => {
    if (!onUpdateTicket || nextStatus === ticket.status) return;
    setActionBusy(true);
    setFeedback({ type: '', message: '' });
    try {
      await onUpdateTicket(ticket.id, { status: nextStatus });
      setFeedback({ type: 'success', message: `Status updated to ${getStatusLabel(nextStatus)}.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err?.message || 'Failed to update ticket status.' });
    } finally {
      setActionBusy(false);
    }
  };

  const handlePriorityChange = async (nextPriority) => {
    if (!onUpdateTicket || nextPriority === ticket.priority) return;
    setActionBusy(true);
    setFeedback({ type: '', message: '' });
    try {
      await onUpdateTicket(ticket.id, { priority: nextPriority });
      setFeedback({
        type: 'success',
        message: `Priority updated to ${getPriorityLabel(nextPriority)}.`,
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err?.message || 'Failed to update ticket priority.' });
    } finally {
      setActionBusy(false);
    }
  };

  const handleAssignChange = async (e) => {
    if (!onAssignTicket) return;
    const rawValue = e.target.value;
    const assignedTo = rawValue === '' ? null : Number(rawValue);
    setActionBusy(true);
    setFeedback({ type: '', message: '' });
    try {
      await onAssignTicket(ticket.id, assignedTo);
      setFeedback({
        type: 'success',
        message: assignedTo === null ? 'Ticket unassigned.' : 'Staff member assigned.',
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err?.message || 'Failed to assign staff.' });
    } finally {
      setActionBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!onDeleteTicket) return;
    setActionBusy(true);
    setFeedback({ type: '', message: '' });
    try {
      await onDeleteTicket(ticket.id);
      onClose?.();
    } catch (err) {
      setFeedback({ type: 'error', message: err?.message || 'Failed to delete ticket.' });
      setActionBusy(false);
      setConfirmDelete(false);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!reply.trim() || !onAddComment) return;
    setCommentBusy(true);
    setFeedback({ type: '', message: '' });
    try {
      const created = await onAddComment(ticket.id, reply);
      if (created) {
        setComments((prev) => [...prev, created]);
      }
      setReply('');
    } catch (err) {
      setFeedback({ type: 'error', message: err?.message || 'Failed to post comment.' });
    } finally {
      setCommentBusy(false);
    }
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
                #{ticket.id}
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
          {feedback.message ? (
            <div
              role="alert"
              className={`mb-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                feedback.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
            >
              <Icon
                name={feedback.type === 'error' ? 'alertCircle' : 'checkCircle'}
                className="h-4 w-4 shrink-0"
              />
              <span>{feedback.message}</span>
            </div>
          ) : null}

          {/* Controls */}
          <div className="mb-6 space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            {canUpdateStatus ? (
              <div>
                <p className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Update Status
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TICKET_STATUSES.map((status) => {
                    const isActive = ticket.status === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleStatusChange(status)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {getStatusLabel(status)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div>
                <p className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Current Status
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge status={ticket.status} size="md" />
                  <span className="text-xs text-slate-500">
                    Updated by assigned support staff or admin.
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {canUpdatePriority ? (
                <div>
                  <label
                    htmlFor="drawer-priority"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Priority
                  </label>
                  <select
                    id="drawer-priority"
                    value={ticket.priority}
                    disabled={actionBusy}
                    onChange={(e) => handlePriorityChange(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
                  >
                    {TICKET_PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {getPriorityLabel(priority)}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {isAdmin ? (
                <div>
                  <label
                    htmlFor="drawer-assignee"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Assign Staff
                  </label>
                  <select
                    id="drawer-assignee"
                    value={ticket.assigned_to ?? ''}
                    disabled={actionBusy}
                    onChange={handleAssignChange}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
                  >
                    <option value="">Unassigned</option>
                    {staffList.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} ({member.email})
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Description
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {ticket.description}
            </p>
          </div>

          {/* Metadata grid */}
          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-slate-200/80 p-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Requester</dt>
              <dd className="mt-1 font-medium text-slate-900">{creatorName}</dd>
              {creatorEmail ? (
                <dd className="truncate text-xs text-slate-500">{creatorEmail}</dd>
              ) : null}
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Assignee</dt>
              <dd className="mt-1 font-medium text-slate-900">{assigneeName}</dd>
              {ticket.assigned_staff?.email ? (
                <dd className="truncate text-xs text-slate-500">
                  {ticket.assigned_staff.email}
                </dd>
              ) : null}
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Category</dt>
              <dd className="mt-1 font-medium text-slate-900">{categoryName}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Created</dt>
              <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                {formatDateTime(ticket.created_at)}
              </dd>
            </div>
          </dl>

          {/* Admin Delete Control */}
          {isAdmin ? (
            <div className="mt-4 flex items-center justify-end gap-2">
              {confirmDelete ? (
                <>
                  <span className="text-xs text-rose-700">Delete ticket and its comments?</span>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={handleDelete}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                  >
                    Confirm Delete
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                >
                  Delete Ticket
                </button>
              )}
            </div>
          ) : null}

          {/* Comments */}
          <div className="mt-6">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Icon name="message" className="h-3.5 w-3.5" />
              Comments ({comments.length})
            </h3>
            <div className="mt-3 space-y-3">
              {commentsLoading ? (
                <p className="rounded-lg border border-slate-200/80 bg-slate-50/60 px-4 py-5 text-center text-xs text-slate-500">
                  Loading comments...
                </p>
              ) : comments.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-4 py-5 text-center text-xs text-slate-500">
                  No comments yet. Add an update below.
                </p>
              ) : (
                comments.map((comment) => {
                  const authorName = comment.author?.name || 'User';
                  const authorRole = getRoleMeta(comment.author?.role).label;
                  return (
                    <div
                      key={comment.id}
                      className="rounded-xl border border-slate-200/80 bg-white p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700">
                            {getInitials(authorName)}
                          </span>
                          <span className="text-xs font-semibold text-slate-900">
                            {authorName}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                            {authorRole}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {formatDateTime(comment.created_at)}
                        </span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                        {comment.message}
                      </p>
                    </div>
                  );
                })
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
            Add comment
          </label>
          <div className="flex gap-2">
            <input
              id="ticket-reply"
              type="text"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              disabled={commentBusy}
              placeholder="Write a comment or update..."
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!reply.trim() || commentBusy}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {commentBusy ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
