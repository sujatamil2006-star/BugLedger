const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

/**
 * Sends a JSON HTTP request to the BugLedger backend API and throws a
 * readable Error when the response is not OK.
 *
 * @param {string} endpoint
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  };

  const response = await fetch(url, config);
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload?.error?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.code = payload?.error?.code || 'API_ERROR';
    error.details = payload?.error?.details || null;
    throw error;
  }

  return payload;
}
