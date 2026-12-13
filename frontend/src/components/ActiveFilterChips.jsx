import { X } from 'lucide-react';

const LABELS = {
  name: 'Search',
  venue: 'Venue',
  category: 'Category',
  dateFrom: 'From',
  dateTo: 'To',
  minPrice: 'Min ₹',
  maxPrice: 'Max ₹',
};

// Displays clickable active filter pills and live matching event count.
export default function ActiveFilterChips({ filters, resultCount, onRemove, onClear }) {
  const active = Object.entries(filters).filter(([, value]) => value !== '');

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-semibold text-slate-500 dark:text-slate-400 mr-1">
          {resultCount} {resultCount === 1 ? 'event' : 'events'} found
        </span>
        {active.map(([key, value]) => (
          <button
            key={key}
            type="button"
            onClick={() => onRemove(key)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/70 font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors duration-fast ease-smooth"
          >
            <span>{LABELS[key]}: {value}</span>
            <X className="w-3 h-3" />
          </button>
        ))}
      </div>

      {active.length > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="font-semibold text-rose-600 dark:text-rose-400 hover:underline"
        >
          Reset all
        </button>
      )}
    </div>
  );
}
