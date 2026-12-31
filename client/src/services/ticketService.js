import api from './api';

/**
 * Tickets & Dashboard Statistics API service (prepared for future backend integration).
 * Endpoints are NOT called by the UI yet; the app currently reads from src/data/mockData.js.
 *
 * Planned Express endpoints (confirm final contract with backend team):
 * - GET   /tickets
 * - GET   /tickets/:id
 * - POST  /tickets
 * - PATCH /tickets/:id
 * - GET   /tickets/stats
 */

/**
 * Fetch tickets with optional filter/search query parameters.
 * @param {{ status?: string, priority?: string, category?: string, search?: string }} [params]
 * @returns {Promise<object>} Server response payload
 */
export async function getTickets(params = {}) {
  const { data } = await api.get('/tickets', { params });
  return data;
}

/**
 * Fetch a single ticket by ID.
 * @param {string|number} ticketId
 * @returns {Promise<object>} Server response payload
 */
export async function getTicketById(ticketId) {
  const { data } = await api.get(`/tickets/${ticketId}`);
  return data;
}

/**
 * Create a new service desk ticket.
 * @param {object} payload
 * @returns {Promise<object>} Server response payload
 */
export async function createTicket(payload) {
  const { data } = await api.post('/tickets', payload);
  return data;
}

/**
 * Update an existing ticket (e.g., status, priority, assignee, or notes).
 * @param {string|number} ticketId
 * @param {object} payload
 * @returns {Promise<object>} Server response payload
 */
export async function updateTicket(ticketId, payload) {
  const { data } = await api.patch(`/tickets/${ticketId}`, payload);
  return data;
}

/**
 * Fetch aggregated dashboard statistics (totals, open, in-progress, resolved, SLA).
 * @returns {Promise<object>} Server response payload
 */
export async function getDashboardStats() {
  const { data } = await api.get('/tickets/stats');
  return data;
}
