export const USER_ROLES = {
  ADMIN: 'admin',
  STAFF: 'staff',
  EMPLOYEE: 'employee',
};

export const ROLE_META = {
  [USER_ROLES.ADMIN]: {
    label: 'Admin',
    workspaceLabel: 'Admin Workspace',
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
    avatarBg: 'bg-indigo-600',
  },
  [USER_ROLES.STAFF]: {
    label: 'Staff',
    workspaceLabel: 'Support Queue',
    badge: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    avatarBg: 'bg-sky-600',
  },
  [USER_ROLES.EMPLOYEE]: {
    label: 'Employee',
    workspaceLabel: 'Employee Portal',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    avatarBg: 'bg-emerald-600',
  },
};

export function normalizeRole(role) {
  if (typeof role !== 'string') return USER_ROLES.EMPLOYEE;
  const lowered = role.trim().toLowerCase();
  if (lowered === USER_ROLES.ADMIN || lowered === USER_ROLES.STAFF || lowered === USER_ROLES.EMPLOYEE) {
    return lowered;
  }
  return USER_ROLES.EMPLOYEE;
}

export function getRoleMeta(role) {
  return ROLE_META[normalizeRole(role)] || ROLE_META[USER_ROLES.EMPLOYEE];
}

export function hasRoleAccess(userRole, allowedRoles) {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) return true;
  return allowedRoles.includes(normalizeRole(userRole));
}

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

/**
 * Navigation visibility is UX only — the backend must enforce all authorization.
 */
export const NAV_ITEMS = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: 'dashboard',
    allowedRoles: [USER_ROLES.ADMIN, USER_ROLES.STAFF, USER_ROLES.EMPLOYEE],
  },
  {
    label: 'Tickets',
    to: '/tickets',
    icon: 'ticket',
    allowedRoles: [USER_ROLES.ADMIN, USER_ROLES.STAFF, USER_ROLES.EMPLOYEE],
    roleLabels: {
      [USER_ROLES.ADMIN]: 'All Tickets',
      [USER_ROLES.STAFF]: 'Support Queue',
      [USER_ROLES.EMPLOYEE]: 'My Tickets',
    },
    showCountForRoles: [USER_ROLES.ADMIN, USER_ROLES.STAFF],
  },
  {
    label: 'Create Ticket',
    to: '/tickets/new',
    icon: 'plusCircle',
    allowedRoles: [USER_ROLES.ADMIN, USER_ROLES.STAFF, USER_ROLES.EMPLOYEE],
  },
  {
    label: 'Profile',
    to: '/profile',
    icon: 'user',
    allowedRoles: [USER_ROLES.ADMIN, USER_ROLES.STAFF, USER_ROLES.EMPLOYEE],
  },
];
