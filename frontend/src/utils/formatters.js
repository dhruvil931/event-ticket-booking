// Category accent CSS gradients and labels matching the midnight navy + electric indigo theme.
export const CATEGORY_STYLES = {
  concert: { label: 'Concert', gradient: 'from-[#8B5CF6] via-purple-600 to-indigo-700' },
  conference: { label: 'Conference', gradient: 'from-[#0EA5E9] via-blue-600 to-indigo-700' },
  sports: { label: 'Sports', gradient: 'from-[#10B981] via-emerald-600 to-teal-700' },
  theatre: { label: 'Theatre', gradient: 'from-[#F43F5E] via-rose-600 to-purple-800' },
};

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
});

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2,
});

// Formats a UTC ISO timestamp in the user's locale.
export function formatEventDate(isoString) {
  return dateFormatter.format(new Date(isoString));
}

// Formats a ticket price in Indian Rupees.
export function formatPrice(amount) {
  return priceFormatter.format(Number(amount || 0));
}

// Returns friendly timing copy when an event starts within 48 hours.
export function getEventTimingHint(isoString) {
  const diffHours = (new Date(isoString).getTime() - Date.now()) / (1000 * 60 * 60);
  if (diffHours > 0 && diffHours <= 24) return 'Starts today';
  if (diffHours > 24 && diffHours <= 48) return 'Starts tomorrow';
  return null;
}

// Formats remaining time until an event as "Xd Yh Zm", updated minute-by-minute.
export function formatCountdown(isoString, nowMs) {
  const diffMs = new Date(isoString).getTime() - nowMs;
  if (diffMs <= 0) return 'Event has started';
  const totalMins = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMins / 1440);
  const hours = Math.floor((totalMins % 1440) / 60);
  return `Starts in ${days}d ${hours}h ${totalMins % 60}m`;
}

// Extracts the clearest human-readable error message from an Axios error.
export function getErrorMessage(error, fallback = 'Something went wrong') {
  return error?.response?.data?.error || error?.message || fallback;
}
