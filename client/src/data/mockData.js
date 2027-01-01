const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();
const daysAgo = (d) => new Date(Date.now() - d * 24 * 3600 * 1000).toISOString();

export const CURRENT_USER = {
  id: 'USR-104',
  name: 'Aarav Mehta',
  email: 'aarav.mehta@smartdesk.io',
  role: 'Senior Support Lead',
  department: 'IT Service Operations',
  location: 'Bengaluru, IN',
  timezone: 'Asia/Kolkata (IST)',
  phone: '+91 98450 11223',
  joinedAt: '2024-03-14T09:00:00.000Z',
  avatarColor: 'bg-indigo-600',
  stats: {
    resolvedThisMonth: 48,
    avgFirstResponse: '18m',
    csatScore: '98.4%',
    activeAssigned: 6,
  },
};

export const TEAM_MEMBERS = [
  { id: 'USR-104', name: 'Aarav Mehta', role: 'Senior Support Lead', avatarColor: 'bg-indigo-600' },
  { id: 'USR-108', name: 'Priya Nair', role: 'Network Specialist', avatarColor: 'bg-sky-600' },
  { id: 'USR-112', name: 'Daniel Brooks', role: 'Systems Engineer', avatarColor: 'bg-emerald-600' },
  { id: 'USR-119', name: 'Sofia Alvarez', role: 'IT Support Analyst', avatarColor: 'bg-violet-600' },
  { id: 'USR-125', name: 'Unassigned', role: 'Queue', avatarColor: 'bg-slate-400' },
];

export const INITIAL_TICKETS = [
  {
    id: 'SSD-1048',
    title: 'SSO login loop blocking finance team dashboard access',
    description:
      'Multiple users in the Finance department are stuck in a redirect loop after authenticating via SAML SSO. Clearing cookies temporarily fixes the session for about 10 minutes.',
    status: 'Open',
    priority: 'Urgent',
    category: 'Access & Identity',
    requester: {
      name: 'Neha Kulkarni',
      email: 'neha.kulkarni@company.com',
      department: 'Finance',
    },
    assignee: 'Aarav Mehta',
    slaDue: '2h remaining',
    createdAt: hoursAgo(1.5),
    updatedAt: hoursAgo(0.4),
    comments: [
      {
        id: 'CMT-1',
        author: 'Neha Kulkarni',
        role: 'Requester',
        message: 'Issue started right after the morning security policy sync. Affecting 12 analysts.',
        createdAt: hoursAgo(1.2),
      },
      {
        id: 'CMT-2',
        author: 'Aarav Mehta',
        role: 'Support Lead',
        message: 'Investigating SAML assertion clock skew and session cookie domain settings.',
        createdAt: hoursAgo(0.4),
      },
    ],
  },
  {
    id: 'SSD-1047',
    title: 'VPN drops intermittently on macOS 15.2 devices',
    description:
      'Engineering laptops upgraded to macOS 15.2 experience WireGuard tunnel disconnects every 20–30 minutes when switching Wi-Fi access points on Floor 4.',
    status: 'In Progress',
    priority: 'High',
    category: 'Network & VPN',
    requester: {
      name: 'Rohan Desai',
      email: 'rohan.desai@company.com',
      department: 'Engineering',
    },
    assignee: 'Priya Nair',
    slaDue: '5h remaining',
    createdAt: hoursAgo(4),
    updatedAt: hoursAgo(1),
    comments: [
      {
        id: 'CMT-3',
        author: 'Priya Nair',
        role: 'Network Specialist',
        message: 'Captured packet logs during AP roaming. Testing updated keepalive interval.',
        createdAt: hoursAgo(1),
      },
    ],
  },
  {
    id: 'SSD-1046',
    title: 'Provision Figma Enterprise license for new product designer',
    description:
      'New hire Maya Rao joins the Design Systems squad on Monday and needs a Figma Enterprise editor seat plus access to the shared component library.',
    status: 'Pending',
    priority: 'Medium',
    category: 'Software',
    requester: {
      name: 'Maya Rao',
      email: 'maya.rao@company.com',
      department: 'Design',
    },
    assignee: 'Sofia Alvarez',
    slaDue: '1d remaining',
    createdAt: hoursAgo(8),
    updatedAt: hoursAgo(3),
    comments: [
      {
        id: 'CMT-4',
        author: 'Sofia Alvarez',
        role: 'Support Analyst',
        message: 'License request sent to department head for cost-center approval.',
        createdAt: hoursAgo(3),
      },
    ],
  },
  {
    id: 'SSD-1045',
    title: 'Conference Room B HDMI display showing no signal',
    description:
      'The ceiling-mounted 4K projector in Conference Room B stays blank when connecting USB-C laptops through the table dock.',
    status: 'Open',
    priority: 'Medium',
    category: 'Hardware',
    requester: {
      name: 'Karthik Iyer',
      email: 'karthik.iyer@company.com',
      department: 'Sales',
    },
    assignee: 'Unassigned',
    slaDue: '9h remaining',
    createdAt: hoursAgo(11),
    updatedAt: hoursAgo(11),
    comments: [],
  },
  {
    id: 'SSD-1044',
    title: 'Password reset link expiring immediately on mobile',
    description:
      'Users clicking password reset links inside Outlook mobile app receive an "Invalid or expired token" banner before submitting a new password.',
    status: 'In Progress',
    priority: 'High',
    category: 'Access & Identity',
    requester: {
      name: 'Elena Petrov',
      email: 'elena.petrov@company.com',
      department: 'Customer Success',
    },
    assignee: 'Daniel Brooks',
    slaDue: '4h remaining',
    createdAt: daysAgo(1),
    updatedAt: hoursAgo(2),
    comments: [
      {
        id: 'CMT-5',
        author: 'Daniel Brooks',
        role: 'Systems Engineer',
        message: 'Suspect Safe Links pre-fetching is consuming one-time tokens. Switching to POST confirmation.',
        createdAt: hoursAgo(2),
      },
    ],
  },
  {
    id: 'SSD-1043',
    title: 'Upgrade RAM on QA test workstation #14',
    description:
      'Automated browser regression suite regularly hits out-of-memory errors. Requesting upgrade from 16 GB to 32 GB RAM.',
    status: 'Resolved',
    priority: 'Low',
    category: 'Hardware',
    requester: {
      name: 'Vikram Singh',
      email: 'vikram.singh@company.com',
      department: 'QA Engineering',
    },
    assignee: 'Daniel Brooks',
    slaDue: 'Met',
    createdAt: daysAgo(2),
    updatedAt: hoursAgo(6),
    comments: [
      {
        id: 'CMT-6',
        author: 'Daniel Brooks',
        role: 'Systems Engineer',
        message: 'Installed 2x16 GB DDR5 kit and verified full memory test pass.',
        createdAt: hoursAgo(6),
      },
    ],
  },
  {
    id: 'SSD-1042',
    title: 'Export monthly invoice PDF fails with blank summary page',
    description:
      'Enterprise account admins downloading October consolidated invoices see a blank page 2 when line items exceed 40 entries.',
    status: 'Resolved',
    priority: 'Medium',
    category: 'Billing & Account',
    requester: {
      name: 'Hannah Kim',
      email: 'hannah.kim@company.com',
      department: 'Operations',
    },
    assignee: 'Aarav Mehta',
    slaDue: 'Met',
    createdAt: daysAgo(3),
    updatedAt: daysAgo(1),
    comments: [],
  },
  {
    id: 'SSD-1041',
    title: 'Replace flickering monitor in Bay 3, Desk 12',
    description:
      'Dell 27-inch external display intermittently goes dark for 2 seconds when brightness is above 70%.',
    status: 'Closed',
    priority: 'Low',
    category: 'Facility & Operations',
    requester: {
      name: 'Omar Farooq',
      email: 'omar.farooq@company.com',
      department: 'Legal',
    },
    assignee: 'Sofia Alvarez',
    slaDue: 'Met',
    createdAt: daysAgo(5),
    updatedAt: daysAgo(2),
    comments: [],
  },
  {
    id: 'SSD-1040',
    title: 'GitHub Actions runner queue delayed for frontend repo',
    description:
      'Self-hosted build runners appear stuck in idle state and PR checks take over 18 minutes to start.',
    status: 'Open',
    priority: 'High',
    category: 'Software',
    requester: {
      name: 'Liam O’Connor',
      email: 'liam.oconnor@company.com',
      department: 'Platform',
    },
    assignee: 'Priya Nair',
    slaDue: '3h remaining',
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(2.5),
    comments: [],
  },
  {
    id: 'SSD-1039',
    title: 'Guest Wi-Fi portal certificate renewal reminder',
    description:
      'TLS certificate for the lobby guest captive portal expires in 14 days. Needs renewal and deployment across controllers.',
    status: 'Pending',
    priority: 'Medium',
    category: 'Network & VPN',
    requester: {
      name: 'Ananya Verma',
      email: 'ananya.verma@company.com',
      department: 'Workplace IT',
    },
    assignee: 'Priya Nair',
    slaDue: '3d remaining',
    createdAt: daysAgo(4),
    updatedAt: daysAgo(1),
    comments: [],
  },
];

export const NOTIFICATIONS = [
  {
    id: 'NTF-1',
    title: 'Urgent ticket assigned',
    description: 'SSD-1048 was assigned to you by SLA escalation rule.',
    time: '24m ago',
    unread: true,
  },
  {
    id: 'NTF-2',
    title: 'New comment on SSD-1047',
    description: 'Priya Nair shared updated AP roaming logs.',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'NTF-3',
    title: 'Ticket resolved',
    description: 'SSD-1043 was marked Resolved by Daniel Brooks.',
    time: '6h ago',
    unread: false,
  },
];

export const ACTIVITY_FEED = [
  {
    id: 'ACT-1',
    action: 'Resolved ticket SSD-1042',
    detail: 'Verified PDF pagination fix across 5 sample invoices.',
    time: '1 day ago',
  },
  {
    id: 'ACT-2',
    action: 'Escalated SSD-1048 to Urgent',
    detail: 'Finance SSO issue crossed 10+ impacted users threshold.',
    time: '2 hours ago',
  },
  {
    id: 'ACT-3',
    action: 'Commented on SSD-1048',
    detail: 'Started SAML assertion clock skew investigation.',
    time: '24 minutes ago',
  },
  {
    id: 'ACT-4',
    action: 'Updated SLA routing policy',
    detail: 'Enabled automatic Urgent paging for Access & Identity.',
    time: '3 days ago',
  },
];
