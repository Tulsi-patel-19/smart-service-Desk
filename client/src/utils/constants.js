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

export function getDashboardPath(role) {
  const normalized = normalizeRole(role);
  if (normalized === USER_ROLES.ADMIN) return '/admin/dashboard';
  if (normalized === USER_ROLES.STAFF) return '/staff/dashboard';
  return '/employee/dashboard';
}

// Backend enum values matching server/database/schema.sql
export const TICKET_STATUSES = ['open', 'in_progress', 'resolved'];

export const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

export const TICKET_PRIORITIES = ['high', 'medium', 'low'];

export const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export function getStatusLabel(status) {
  const key = String(status || '').toLowerCase();
  return STATUS_LABELS[key] || status || 'Open';
}

export function getPriorityLabel(priority) {
  const key = String(priority || '').toLowerCase();
  return PRIORITY_LABELS[key] || priority || 'Medium';
}

export const STATUS_STYLES = {
  open: {
    badge: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    dot: 'bg-sky-500',
  },
  in_progress: {
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  resolved: {
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dot: 'bg-emerald-500',
  },
};

export const PRIORITY_STYLES = {
  high: {
    badge: 'bg-orange-50 text-orange-700 ring-orange-600/20',
    bars: 3,
    barColor: 'bg-orange-500',
  },
  medium: {
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    bars: 2,
    barColor: 'bg-amber-500',
  },
  low: {
    badge: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    bars: 1,
    barColor: 'bg-slate-400',
  },
};

/**
 * Navigation visibility is UX only — the backend enforces all authorization.
 */
export const NAV_ITEMS = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    rolePaths: {
      [USER_ROLES.ADMIN]: '/admin/dashboard',
      [USER_ROLES.STAFF]: '/staff/dashboard',
      [USER_ROLES.EMPLOYEE]: '/employee/dashboard',
    },
    roleLabels: {
      [USER_ROLES.ADMIN]: 'Admin Dashboard',
      [USER_ROLES.STAFF]: 'Staff Dashboard',
      [USER_ROLES.EMPLOYEE]: 'My Dashboard',
    },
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
      [USER_ROLES.STAFF]: 'Assigned Queue',
      [USER_ROLES.EMPLOYEE]: 'My Tickets',
    },
    showCountForRoles: [USER_ROLES.ADMIN, USER_ROLES.STAFF],
  },
  {
    label: 'Create Ticket',
    to: '/tickets/new',
    icon: 'plusCircle',
    allowedRoles: [USER_ROLES.ADMIN, USER_ROLES.EMPLOYEE],
  },
  {
    label: 'Staff & Invites',
    to: '/admin/staff',
    icon: 'shield',
    allowedRoles: [USER_ROLES.ADMIN],
  },
  {
    label: 'Profile',
    to: '/profile',
    icon: 'user',
    allowedRoles: [USER_ROLES.ADMIN, USER_ROLES.STAFF, USER_ROLES.EMPLOYEE],
  },
];
