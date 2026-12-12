import apiClient from './client.js';

// Fetches all events favorited by the logged-in user.
export async function fetchFavorites(signal) {
  const { data } = await apiClient.get('/favorites', { signal });
  return data.events;
}

// Toggles an event's favorite status and returns { favorited, eventId }.
export async function toggleFavoriteRequest(eventId) {
  const { data } = await apiClient.post(`/favorites/${eventId}`);
  return data;
}
