// Formats a UTC ISO timestamp into an RFC-5545 iCalendar UTC string.
function toIcsTimestamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

// Generates and downloads a .ics calendar invite file for a confirmed booking.
export function downloadCalendarIcs(booking) {
  const start = new Date(booking.event_date);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//StagePass//Ticket Booking//EN',
    'BEGIN:VEVENT',
    `UID:stagepass-booking-${booking.id}@stagepass.local`,
    `DTSTAMP:${toIcsTimestamp(new Date())}`,
    `DTSTART:${toIcsTimestamp(start)}`,
    `DTEND:${toIcsTimestamp(end)}`,
    `SUMMARY:${booking.event_name}`,
    `LOCATION:${booking.event_venue}`,
    `DESCRIPTION:StagePass Booking #${booking.id} (${booking.tickets} ticket(s))`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `stagepass-ticket-${booking.id}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
