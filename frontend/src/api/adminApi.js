import apiClient from './client.js';

// Fetches admin summary stats, category breakdown, event revenue, and bookings.
export async function fetchAdminStats(signal) {
  const { data } = await apiClient.get('/admin/stats', { signal });
  return data;
}
