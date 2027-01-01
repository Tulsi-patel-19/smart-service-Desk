import api from './api';

/**
 * Tickets & Comments API service connected to the Express backend.
 *
 * Endpoints:
 * - GET    /tickets
 * - GET    /tickets/:id
 * - POST   /tickets
 * - PUT    /tickets/:id
 * - POST   /tickets/:id/assign
 * - DELETE /tickets/:id
 * - GET    /tickets/:id/comments
 * - POST   /tickets/:id/comments
 */

export async function getTickets(params = {}) {
  const { data } = await api.get('/tickets', { params });
  return data;
}

export async function getTicketById(ticketId) {
  const { data } = await api.get(`/tickets/${ticketId}`);
  return data;
}

export async function createTicket(payload) {
  const { data } = await api.post('/tickets', payload);
  return data;
}

export async function updateTicket(ticketId, payload) {
  const { data } = await api.put(`/tickets/${ticketId}`, payload);
  return data;
}

export async function assignTicket(ticketId, assignedTo) {
  const { data } = await api.post(`/tickets/${ticketId}/assign`, {
    assigned_to: assignedTo,
  });
  return data;
}

export async function deleteTicket(ticketId) {
  const { data } = await api.delete(`/tickets/${ticketId}`);
  return data;
}

export async function getTicketComments(ticketId) {
  const { data } = await api.get(`/tickets/${ticketId}/comments`);
  return data;
}

export async function addTicketComment(ticketId, message) {
  const { data } = await api.post(`/tickets/${ticketId}/comments`, { message });
  return data;
}
