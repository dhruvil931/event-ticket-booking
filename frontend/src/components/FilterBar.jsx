import { X } from 'lucide-react';
import Button from './Button.jsx';

const CATEGORIES = ['all', 'concert', 'conference', 'sports', 'theatre'];

// Displays a sticky filter bar with venue, date, price, category chips, and a Clear button.
export default function FilterBar({ filters, onChange, onClear }) {
  const updateField = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <section className="md:sticky md:top-20 z-30 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          type="text"
          placeholder="Filter by venue..."
          value={filters.venue}
          onChange={(e) => updateField('venue', e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="date"
          aria-label="Date from"
          value={filters.dateFrom}
          onChange={(e) => updateField('dateFrom', e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="date"
          aria-label="Date to"
          value={filters.dateTo}
          onChange={(e) => updateField('dateTo', e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="number"
          min="0"
          placeholder="Min $"
          value={filters.minPrice}
          onChange={(e) => updateField('minPrice', e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="number"
          min="0"
          placeholder="Max $"
          value={filters.maxPrice}
          onChange={(e) => updateField('maxPrice', e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = (cat === 'all' && !filters.category) || filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => updateField('category', cat === 'all' ? '' : cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize active:scale-95 transition-transform duration-150 ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <Button size="sm" variant="secondary" onClick={onClear}>
          <X className="w-3.5 h-3.5" />
          Clear
        </Button>
      </div>
    </section>
  );
}
