import api from './api';

/**
 * Authentication API service.
 *
 * Agreed backend response envelope:
 *   { success, message, data: { token, user } }
 *
 * Endpoints:
 * - POST /auth/register
 * - POST /auth/login
 * - GET  /auth/me
 */

/**
 * Sign in an existing user.
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ success: boolean, message: string, data: { token: string, user: object } }>}
 */
export async function login(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

/**
 * Register a new employee account (no public role field is ever sent).
 * @param {{ name: string, email: string, password: string }} payload
 * @returns {Promise<{ success: boolean, message: string, data: { token?: string, user: object } }>}
 */
export async function register(payload) {
  const { name, email, password } = payload;
  const { data } = await api.post('/auth/register', { name, email, password });
  return data;
}

/**
 * Fetch the currently authenticated user for the stored Bearer token.
 * @returns {Promise<{ success: boolean, message: string, data: { user: object } }>}
 */
export async function getCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data;
}
