import api from './api';

/**
 * Categories API service.
 *
 * Express endpoint:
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
