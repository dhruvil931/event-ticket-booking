import apiClient from './client.js';

// Fetches all upcoming events sorted by date ascending, supporting request cancellation.
export async function fetchEvents(signal) {
  const { data } = await apiClient.get('/events', { signal });
  return data.events;
}

// Fetches a single event by ID, supporting request cancellation.
export async function fetchEventById(id, signal) {
  const { data } = await apiClient.get(`/events/${id}`, { signal });
  return data.event;
}

// Searches upcoming events with optional filter query parameters and abort support.
export async function searchEvents(filters, signal) {
  const params = {};
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '' && value !== undefined && value !== null) {
      params[key] = value;
    }
  }
  const { data } = await apiClient.get('/events/search', { params, signal });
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
