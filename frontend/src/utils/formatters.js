// Category accent gradients and badge colors for consistent visual grouping.
export const CATEGORY_STYLES = {
  concert: {
    label: 'Concert',
    gradient: 'from-violet-600 to-purple-600',
    badge: 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30',
  },
  conference: {
    label: 'Conference',
    gradient: 'from-blue-600 to-indigo-600',
    badge: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30',
  },
  sports: {
    label: 'Sports',
    gradient: 'from-emerald-600 to-teal-600',
    badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
  },
  theatre: {
    label: 'Theatre',
    gradient: 'from-rose-600 to-pink-600',
    badge: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30',
  },
};

// Formats a UTC ISO timestamp into a readable local date and time string.
export function formatEventDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// Formats a ticket price as currency ($XX.XX).
export function formatPrice(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

// Extracts the clearest human-readable error message from an Axios error.
export function getErrorMessage(error, fallback = 'Something went wrong') {
  return error?.response?.data?.error || error?.message || fallback;
}
