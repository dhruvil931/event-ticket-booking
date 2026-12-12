import apiClient from './client.js';

// Books the requested number of tickets for an event.
export async function bookTicketsRequest(eventId, tickets) {
  const { data } = await apiClient.post(`/events/${eventId}/book`, { tickets });
  return data.booking;
}

// Fetches all bookings belonging to the logged-in user.
export async function fetchMyBookings() {
  const { data } = await apiClient.get('/bookings/me');
  return data.bookings;
}

// Cancels a confirmed booking and restores its seats to the event.
export async function cancelBookingRequest(bookingId) {
  const { data } = await apiClient.post(`/bookings/${bookingId}/cancel`);
  return data.booking;
}
