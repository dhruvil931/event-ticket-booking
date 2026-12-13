import apiClient from './client.js';

// Books the requested number of tickets for an event and notifies the bell feed.
export async function bookTicketsRequest(eventId, tickets) {
  const { data } = await apiClient.post(`/events/${eventId}/book`, { tickets });
  window.dispatchEvent(new Event('notifications-updated'));
  return data.booking;
}

// Fetches all bookings belonging to the logged-in user.
export async function fetchMyBookings(signal) {
  const { data } = await apiClient.get('/bookings/me', { signal });
  return data.bookings;
}

// Cancels a confirmed booking and notifies the bell feed.
export async function cancelBookingRequest(bookingId) {
  const { data } = await apiClient.post(`/bookings/${bookingId}/cancel`);
  window.dispatchEvent(new Event('notifications-updated'));
  return data.booking;
}
