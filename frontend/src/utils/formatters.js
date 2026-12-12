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
