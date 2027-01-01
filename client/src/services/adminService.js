import api from './api';

/**
 * Admin management API service (all endpoints require admin role on backend).
 */

export async function listStaffInvitations() {
  const { data } = await api.get('/admin/staff-invitations');
  return data;
}

export async function createStaffInvitation({ email, expires_in_hours }) {
  const payload = { email };
  if (expires_in_hours !== undefined && expires_in_hours !== '') {
    payload.expires_in_hours = Number(expires_in_hours);
  }
  const { data } = await api.post('/admin/staff-invitations', payload);
  return data;
}

export async function revokeStaffInvitation(id) {
  const { data } = await api.delete(`/admin/staff-invitations/${id}`);
  return data;
}

export async function createUserByAdmin({ name, email, password, role }) {
  const { data } = await api.post('/admin/users', { name, email, password, role });
  return data;
}

export async function updateUserRole(userId, role) {
  const { data } = await api.patch(`/admin/users/${userId}/role`, { role });
  return data;
}
