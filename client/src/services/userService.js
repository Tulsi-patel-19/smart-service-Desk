import api from './api';

/**
 * Users API service.
 *
 * Agreed backend response envelope:
 *   { success, message, data: { user } } (or data matching the user profile payload)
 *
 * Endpoints:
 * - GET /users/profile
 */

/**
 * Fetch the authenticated user's profile.
 * @returns {Promise<{ success: boolean, message: string, data: object }>}
 */
export async function getUserProfile() {
  const { data } = await api.get('/users/profile');
  return data;
}
