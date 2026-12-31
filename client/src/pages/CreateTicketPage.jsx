import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { Icon } from '../components/Icons';
import { useTickets } from '../hooks/useTickets';
import { CURRENT_USER, TEAM_MEMBERS } from '../data/mockData';
import { TICKET_CATEGORIES, TICKET_PRIORITIES } from '../utils/constants';

export function CreateTicketPage() {
  const navigate = useNavigate();
  const { addTicket } = useTickets();

  const [form, setForm] = useState({
    title: '',
    category: TICKET_CATEGORIES[0],
    priority: 'Medium',
    assignee: 'Unassigned',
    requesterName: CURRENT_USER.name,
    requesterEmail: CURRENT_USER.email,
    department: CURRENT_USER.department,
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Please enter a concise subject for the ticket.';
    } else if (form.title.trim().length < 6) {
      nextErrors.title = 'Subject should be at least 6 characters.';
    }
    if (!form.description.trim()) {
      nextErrors.description = 'Please provide steps, impact, or context.';
    }
    if (!form.requesterEmail.trim() || !form.requesterEmail.includes('@')) {
      nextErrors.requesterEmail = 'Enter a valid requester email address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const created = addTicket(form);
    setSubmittedTicket(created);
  };

  if (submittedTicket) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <Icon name="checkCircle" className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-xl font-semibold text-slate-900">
            Ticket {submittedTicket.id} created (Mock)
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Your request <span className="font-medium text-slate-700">&ldquo;{submittedTicket.title}&rdquo;</span> has been added to the in-memory mock queue.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/tickets')}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              View Tickets Queue
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedTicket(null);
                setForm((prev) => ({ ...prev, title: '', description: '' }));
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Create Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Create Ticket"
        description="Log a new IT support incident or service request for triage."
        actions={
          <Link
            to="/tickets"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
          >
            <Icon name="arrowLeft" className="h-4 w-4" />
            Back to Tickets
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-2"
        >
          <div>
            <label htmlFor="ticket-title" className="block text-sm font-medium text-slate-700">
              Subject <span className="text-rose-500">*</span>
            </label>
            <input
              id="ticket-title"
              type="text"
              value={form.title}
              onChange={handleChange('title')}
              placeholder="e.g., Unable to access staging VPN after password rotation"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.title ? (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.title}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="ticket-category"
                className="block text-sm font-medium text-slate-700"
              >
                Category
              </label>
              <select
                id="ticket-category"
                value={form.category}
                onChange={handleChange('category')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {TICKET_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-priority"
                className="block text-sm font-medium text-slate-700"
              >
                Priority
              </label>
              <select
                id="ticket-priority"
                value={form.priority}
                onChange={handleChange('priority')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {TICKET_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-assignee"
                className="block text-sm font-medium text-slate-700"
              >
                Assign To
              </label>
              <select
                id="ticket-assignee"
                value={form.assignee}
                onChange={handleChange('assignee')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {TEAM_MEMBERS.map((member) => (
                  <option key={member.id} value={member.name}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="requester-name"
                className="block text-sm font-medium text-slate-700"
              >
                Requester Name
              </label>
              <input
                id="requester-name"
                type="text"
                value={form.requesterName}
                onChange={handleChange('requesterName')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="requester-email"
                className="block text-sm font-medium text-slate-700"
              >
                Requester Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="requester-email"
                type="email"
                value={form.requesterEmail}
                onChange={handleChange('requesterEmail')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.requesterEmail ? (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.requesterEmail}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="ticket-description"
              className="block text-sm font-medium text-slate-700"
            >
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="ticket-description"
              rows={5}
              value={form.description}
              onChange={handleChange('description')}
              placeholder="Describe the issue, affected users or devices, and any steps already tried..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.description ? (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.description}</p>
            ) : null}
          </div>

          {/* Attachment UI Placeholder */}
          <div>
            <span className="block text-sm font-medium text-slate-700">Attachments (Optional)</span>
            <div className="mt-1.5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-7 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-xs ring-1 ring-slate-200">
                <Icon name="upload" className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-700">
                Drag and drop screenshots or log files
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Upload endpoint will be enabled when backend storage is connected.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              to="/tickets"
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              <Icon name="plus" className="h-4 w-4" strokeWidth={2.2} />
              Submit Ticket
            </button>
          </div>
        </form>

        {/* Right guidelines card */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-900">SLA Response Targets</h2>
            <p className="mt-1 text-xs text-slate-500">
              Expected first response times based on selected priority level.
            </p>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li className="flex items-center justify-between rounded-lg bg-rose-50/70 px-3 py-2 text-rose-800">
                <span className="font-semibold">Urgent</span>
                <span className="tabular-nums">Within 2 hours</span>
              </li>
              <li className="flex items-center justify-between rounded-lg bg-orange-50/70 px-3 py-2 text-orange-800">
                <span className="font-semibold">High</span>
                <span className="tabular-nums">Within 6 hours</span>
              </li>
              <li className="flex items-center justify-between rounded-lg bg-amber-50/70 px-3 py-2 text-amber-800">
                <span className="font-semibold">Medium</span>
                <span className="tabular-nums">Within 1 business day</span>
              </li>
              <li className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
                <span className="font-semibold">Low</span>
                <span className="tabular-nums">Within 3 business days</span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-5">
            <h3 className="text-sm font-semibold text-indigo-900">Tips for faster resolution</h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-indigo-800/90">
              <li>• Include the exact error message or affected user count.</li>
              <li>• Mention OS/browser version for software or VPN tickets.</li>
              <li>• Use Urgent only for widespread outages or blocked work.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
