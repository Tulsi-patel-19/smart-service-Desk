import api from './api';

/**
 * Users API service.
 *
 * Endpoints:
 * - GET /users/profile
 * - GET /users/staff   (admin only)
 * - GET /users         (admin only)
 */

export async function getUserProfile() {
  const { data } = await api.get('/users/profile');
  return data;
}

export async function getStaffList() {
  const { data } = await api.get('/users/staff');
  return data;
}

export async function getUsersList() {
  const { data } = await api.get('/users');
  return data;
}
