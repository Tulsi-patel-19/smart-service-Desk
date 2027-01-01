import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { Icon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../hooks/useTickets';
import { getPriorityLabel, TICKET_PRIORITIES } from '../utils/constants';

export function CreateTicketPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { categories, addTicket } = useTickets();

  const [form, setForm] = useState({
    title: '',
    category_id: '',
    priority: 'medium',
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  useEffect(() => {
    if (!form.category_id && categories.length > 0) {
      setForm((prev) => ({ ...prev, category_id: String(categories[0].id) }));
    }
  }, [categories, form.category_id]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (apiError) setApiError('');
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Please enter a concise subject for the ticket.';
    } else if (form.title.trim().length < 4) {
      nextErrors.title = 'Subject should be at least 4 characters.';
    }
    if (!form.category_id) {
      nextErrors.category_id = 'Please select a category.';
    }
    if (!form.description.trim()) {
      nextErrors.description = 'Please provide steps, impact, or context.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const created = await addTicket({
        title: form.title.trim(),
        category_id: Number(form.category_id),
        priority: form.priority,
        description: form.description.trim(),
      });
      setSubmittedTicket(created);
    } catch (err) {
      setApiError(err?.message || 'Unable to create ticket. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedTicket) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <Icon name="checkCircle" className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-xl font-semibold text-slate-900">
            Ticket #{submittedTicket.id} created
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Your request{' '}
            <span className="font-medium text-slate-700">&ldquo;{submittedTicket.title}&rdquo;</span>{' '}
            has been submitted with status <span className="font-semibold text-slate-700">Open</span>.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/tickets')}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              View Tickets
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
          {apiError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700"
            >
              <Icon name="alertCircle" className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="leading-relaxed">{apiError}</p>
            </div>
          ) : null}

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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ticket-category"
                className="block text-sm font-medium text-slate-700"
              >
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                id="ticket-category"
                value={form.category_id}
                onChange={handleChange('category_id')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {categories.length === 0 ? (
                  <option value="">Loading categories...</option>
                ) : (
                  categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))
                )}
              </select>
              {errors.category_id ? (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.category_id}</p>
              ) : null}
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
                    {getPriorityLabel(priority)}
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
                readOnly
                value={currentUser?.name || ''}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600"
              />
            </div>

            <div>
              <label
                htmlFor="requester-email"
                className="block text-sm font-medium text-slate-700"
              >
                Requester Email
              </label>
              <input
                id="requester-email"
                type="email"
                readOnly
                value={currentUser?.email || ''}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600"
              />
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

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              to="/tickets"
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || categories.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Icon name={submitting ? 'spinner' : 'plus'} className="h-4 w-4" strokeWidth={2.2} />
              {submitting ? 'Submitting...' : 'Submit Ticket'}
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
              <li>• New tickets start as Open and are assigned by an administrator.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
