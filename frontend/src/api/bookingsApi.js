import apiClient from './client.js';
import { invalidateEventsCache } from './eventsApi.js';

// Books the requested number of tickets for an event, invalidates events cache, and notifies bell.
export async function bookTicketsRequest(eventId, tickets) {
  const { data } = await apiClient.post(`/events/${eventId}/book`, { tickets });
  invalidateEventsCache();
  window.dispatchEvent(new Event('notifications-updated'));
  return data.booking;
}

// Fetches all bookings belonging to the logged-in user.
export async function fetchMyBookings(signal) {
  const { data } = await apiClient.get('/bookings/me', { signal });
  return data.bookings;
}

// Cancels a confirmed booking, invalidates events cache, and notifies the bell feed.
export async function cancelBookingRequest(bookingId) {
  const { data } = await apiClient.post(`/bookings/${bookingId}/cancel`);
  invalidateEventsCache();
  window.dispatchEvent(new Event('notifications-updated'));
  return data.booking;
}
