import apiClient from './client.js';

const CACHE_TTL_MS = 30000;
let eventsCache = { data: null, ts: 0 };

// Returns cached events synchronously so returning to Home avoids flashing skeletons.
export function getCachedEvents() {
  if (!eventsCache.data) return null;
  return { events: eventsCache.data, isFresh: Date.now() - eventsCache.ts < CACHE_TTL_MS };
}

// Clears the in-memory events cache after bookings, cancellations, or admin mutations.
export function invalidateEventsCache() {
  eventsCache = { data: null, ts: 0 };
}

// Fetches upcoming events, returning cached data when within 30 s unless forced.
export async function fetchEvents(signal, { force = false } = {}) {
  const cached = getCachedEvents();
  if (cached?.isFresh && !force) return cached.events;
  const { data } = await apiClient.get('/events', { signal });
  eventsCache = { data: data.events, ts: Date.now() };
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
    if (value !== '' && value !== undefined && value !== null) params[key] = value;
  }
  const { data } = await apiClient.get('/events/search', { params, signal });
  return data.events;
}

export async function createEventRequest(payload) {
  const { data } = await apiClient.post('/events', payload);
  invalidateEventsCache();
  return data.event;
}

export async function updateEventRequest(id, payload) {
  const { data } = await apiClient.put(`/events/${id}`, payload);
  invalidateEventsCache();
  return data.event;
}

export async function deleteEventRequest(id) {
  const { data } = await apiClient.delete(`/events/${id}`);
  invalidateEventsCache();
  return data;
}

export async function addSeatsRequest(id, seats) {
  const { data } = await apiClient.post(`/events/${id}/add-seats`, { seats });
  invalidateEventsCache();
  return data.event;
}
