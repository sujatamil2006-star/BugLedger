import { apiRequest } from './client';

/**
 * Fetches backend API health status.
 *
 * @returns {Promise<object>}
 */
export function fetchHealthStatus() {
  return apiRequest('/health');
}
