export const TICKET_STATUSES = [
  'Open',
  'In Progress',
  'Pending',
  'Resolved',
  'Closed',
];

export const TICKET_PRIORITIES = ['Urgent', 'High', 'Medium', 'Low'];

export const TICKET_CATEGORIES = [
  'Access & Identity',
  'Hardware',
  'Software',
  'Network & VPN',
  'Billing & Account',
  'Facility & Operations',
];

export const STATUS_STYLES = {
  Open: {
    badge: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    dot: 'bg-sky-500',
  },
  'In Progress': {
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  Pending: {
    badge: 'bg-violet-50 text-violet-700 ring-violet-600/20',
    dot: 'bg-violet-500',
  },
  Resolved: {
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dot: 'bg-emerald-500',
  },
  Closed: {
    badge: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    dot: 'bg-slate-400',
  },
};

export const PRIORITY_STYLES = {
  Urgent: {
    badge: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    bars: 4,
    barColor: 'bg-rose-500',
  },
  High: {
    badge: 'bg-orange-50 text-orange-700 ring-orange-600/20',
    bars: 3,
    barColor: 'bg-orange-500',
  },
  Medium: {
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    bars: 2,
    barColor: 'bg-amber-500',
  },
  Low: {
    badge: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    bars: 1,
    barColor: 'bg-slate-400',
  },
};

export const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { label: 'Tickets', to: '/tickets', icon: 'ticket' },
  { label: 'Create Ticket', to: '/tickets/new', icon: 'plusCircle' },
  { label: 'Profile', to: '/profile', icon: 'user' },
];
