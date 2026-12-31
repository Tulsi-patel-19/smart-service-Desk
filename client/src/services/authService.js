import api from './api';

/**
 * Authentication API service (prepared for future backend integration).
 * Endpoints are NOT called by the UI yet; LoginPage currently uses mock navigation.
 *
 * Planned Express endpoints (confirm final contract with backend team):
 * - POST /auth/login
 * - POST /auth/register
 */

/**
 * Sign in an existing user.
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<object>} Server response payload
 */
export async function login(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

/**
 * Register a new service desk account.
 * @param {{ name: string, email: string, password: string, department?: string }} payload
 * @returns {Promise<object>} Server response payload
 */
export async function register(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data;
}
