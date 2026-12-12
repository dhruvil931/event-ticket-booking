import { Search, X } from 'lucide-react';

const CATEGORIES = ['all', 'concert', 'conference', 'sports', 'theatre'];

// Displays event search inputs, category chips, date/price range filters, and a Clear button.
export default function FilterBar({ filters, onChange, onClear, onSubmit }) {
  const updateField = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          type="text"
          placeholder="Event name..."
          value={filters.name}
          onChange={(e) => updateField('name', e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="text"
          placeholder="Venue..."
          value={filters.venue}
          onChange={(e) => updateField('venue', e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="date"
          aria-label="Date from"
          value={filters.dateFrom}
          onChange={(e) => updateField('dateFrom', e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="date"
          aria-label="Date to"
          value={filters.dateTo}
          onChange={(e) => updateField('dateTo', e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min $"
            value={filters.minPrice}
            onChange={(e) => updateField('minPrice', e.target.value)}
            className="w-24 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
          <input
            type="number"
            min="0"
            placeholder="Max $"
            value={filters.maxPrice}
            onChange={(e) => updateField('maxPrice', e.target.value)}
            className="w-24 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
            Clear
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:opacity-95 shadow-sm transition"
          >
            <Search className="w-4 h-4" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
