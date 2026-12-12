import apiClient from './client.js';

// Fetches all upcoming events sorted by date ascending.
export async function fetchEvents() {
  const { data } = await apiClient.get('/events');
  return data.events;
}

// Searches upcoming events with optional filter query parameters.
export async function searchEvents(filters) {
  const params = {};
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '' && value !== undefined && value !== null) {
      params[key] = value;
    }
  }
  const { data } = await apiClient.get('/events/search', { params });
  return data.events;
}

// Creates a new event (admin only).
export async function createEventRequest(payload) {
  const { data } = await apiClient.post('/events', payload);
  return data.event;
}

// Updates an existing event by ID (admin only).
export async function updateEventRequest(id, payload) {
  const { data } = await apiClient.put(`/events/${id}`, payload);
  return data.event;
}

// Deletes an event by ID (admin only).
export async function deleteEventRequest(id) {
  const { data } = await apiClient.delete(`/events/${id}`);
  return data;
}

// Adds extra seat capacity to an event (admin only).
export async function addSeatsRequest(id, seats) {
  const { data } = await apiClient.post(`/events/${id}/add-seats`, { seats });
  return data.event;
}
