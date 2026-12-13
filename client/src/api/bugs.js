import { apiRequest } from './client';

/**
 * Fetches bug reports with optional filtering, sorting, and pagination.
 *
 * @param {object} [params]
 * @returns {Promise<object>}
 */
export function fetchBugs(params = {}) {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      searchParams.set(key, String(value).trim());
    }
  }

  const query = searchParams.toString();
  return apiRequest(query ? `/bugs?${query}` : '/bugs');
}

/**
 * Fetches a single bug report by ID.
 *
 * @param {string} id
 * @returns {Promise<object>}
 */
export function fetchBugById(id) {
  return apiRequest(`/bugs/${id}`);
}

/**
 * Creates a new bug report.
 *
 * @param {object} payload
 * @returns {Promise<object>}
 */
export function createBug(payload) {
  return apiRequest('/bugs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Updates an existing bug report by ID.
 *
 * @param {string} id
 * @param {object} payload
 * @returns {Promise<object>}
 */
export function updateBug(id, payload) {
  return apiRequest(`/bugs/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

/**
 * Deletes a bug report by ID.
 *
 * @param {string} id
 * @returns {Promise<object>}
 */
export function deleteBug(id) {
  return apiRequest(`/bugs/${id}`, {
    method: 'DELETE',
  });
}
