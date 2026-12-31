import api from './api';

/**
 * Categories API service (prepared for future backend integration).
 * Endpoints are NOT called by the UI yet; forms currently use TICKET_CATEGORIES from utils/constants.js.
 *
 * Planned Express endpoints (confirm final contract with backend team):
 * - GET /categories
 */

/**
 * Fetch available ticket categories.
 * @returns {Promise<object>} Server response payload
 */
export async function getCategories() {
  const { data } = await api.get('/categories');
  return data;
}
