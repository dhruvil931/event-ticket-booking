import apiClient from './client.js';

// Fetches the signed-in user's profile and booking stats.
export async function fetchProfileRequest(signal) {
  const { data } = await apiClient.get('/users/me', { signal });
  return data;
}

// Updates the signed-in user's name or password and returns { user }.
export async function updateProfileRequest(payload) {
  const { data } = await apiClient.put('/users/me', payload);
  return data;
}
