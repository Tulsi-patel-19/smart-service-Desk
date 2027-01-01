import { INITIAL_TICKETS } from './mockData';

/**
 * Local mock helpers used while the frontend runs in mock data mode.
 * Kept strictly under src/data/ so REST API services in src/services/ stay clean.
 */
export async function fetchMockTickets() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(INITIAL_TICKETS);
    }, 350);
  });
}

export function buildNewTicket(payload, existingTickets = []) {
  const maxNumber = existingTickets.reduce((max, ticket) => {
    const num = Number.parseInt(String(ticket.id).replace(/\D/g, ''), 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 1048);
  const nextNumber = maxNumber + 1;
  const now = new Date().toISOString();

  return {
    id: `SSD-${nextNumber}`,
    title: payload.title.trim(),
    description: payload.description.trim(),
    status: 'Open',
    priority: payload.priority,
    category: payload.category,
    requester: {
      name: payload.requesterName?.trim() || 'Aarav Mehta',
      email: payload.requesterEmail?.trim() || 'aarav.mehta@smartdesk.io',
      department: payload.department?.trim() || 'IT Service Operations',
    },
    assignee: payload.assignee || 'Unassigned',
    slaDue:
      payload.priority === 'Urgent'
        ? '2h remaining'
        : payload.priority === 'High'
          ? '6h remaining'
          : '2d remaining',
    createdAt: now,
    updatedAt: now,
    comments: [],
  };
}
