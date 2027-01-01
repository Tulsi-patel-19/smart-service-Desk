import api from './api';

/**
 * Authentication API service.
 *
 * Agreed backend response envelope:
 *   { success, message, data: { token, user } }
 */

export async function login(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

export async function register(payload) {
  const { name, email, password } = payload;
  const { data } = await api.post('/auth/register', { name, email, password });
  return data;
}

export async function verifyStaffInvite(token) {
  const { data } = await api.get('/auth/staff-invite/verify', {
    params: { token },
  });
  return data;
}

export async function registerStaff({ token, name, email, password }) {
  const { data } = await api.post('/auth/register/staff', {
    token,
    name,
    email,
    password,
  });
  return data;
}

export async function getSetupStatus() {
  const { data } = await api.get('/auth/setup-status');
  return data;
}

export async function setupInitialAdmin({ name, email, password, setup_key }) {
  const payload = { name, email, password };
  if (setup_key) payload.setup_key = setup_key;
  const { data } = await api.post('/auth/setup-admin', payload);
  return data;
}

export async function getCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data;
}

export async function refreshAuthToken() {
  const { data } = await api.post('/auth/refresh');
  return data;
}
