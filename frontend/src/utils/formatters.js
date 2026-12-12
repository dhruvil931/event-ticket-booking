// Category accent gradients and labels matching the design system palette.
export const CATEGORY_STYLES = {
  concert: {
    label: 'Concert',
    gradient: 'from-violet-600 via-purple-600 to-fuchsia-600',
  },
  conference: {
    label: 'Conference',
    gradient: 'from-sky-500 via-blue-600 to-indigo-600',
  },
  sports: {
    label: 'Sports',
    gradient: 'from-emerald-500 via-teal-600 to-cyan-600',
  },
  theatre: {
    label: 'Theatre',
    gradient: 'from-rose-500 via-pink-600 to-fuchsia-600',
  },
};

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Formats a UTC ISO timestamp in the user's locale.
export function formatEventDate(isoString) {
  return dateFormatter.format(new Date(isoString));
}

// Formats a ticket price in Indian Rupees (₹).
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

// Extracts the clearest human-readable error message from an Axios error.
export function getErrorMessage(error, fallback = 'Something went wrong') {
  return error?.response?.data?.error || error?.message || fallback;
}
