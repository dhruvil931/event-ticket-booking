import { LayoutGrid, List, MapPin, Mic2, Music, Search, Theater, Trophy, X } from 'lucide-react';
import ActiveFilterChips from './ActiveFilterChips.jsx';
import DateRangePicker from './DateRangePicker.jsx';
import PriceRangePicker from './PriceRangePicker.jsx';
import SortDropdown from './SortDropdown.jsx';

const CATEGORIES = [
  { key: '', label: 'All Events', icon: null },
  { key: 'concert', label: 'Concert', icon: Music },
  { key: 'conference', label: 'Conference', icon: Mic2 },
  { key: 'sports', label: 'Sports', icon: Trophy },
  { key: 'theatre', label: 'Theatre', icon: Theater },
];

// Displays an icon-guided filter bar with range pickers, curved sort dropdown, and grid/list toggle.
export default function FilterBar({ filters, resultCount = 0, onChange, onClear, sort, onSortChange, viewMode, onViewChange }) {
  const updateField = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <section className="md:sticky md:top-20 z-30 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-md space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        <div className="relative lg:col-span-4">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="text" placeholder="Search event name..." value={filters.name} onChange={(e) => updateField('name', e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          {filters.name && <button type="button" aria-label="Clear name" onClick={() => updateField('name', '')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>}
        </div>

        <div className="relative lg:col-span-3">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="text" placeholder="Any venue or hall..." value={filters.venue} onChange={(e) => updateField('venue', e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          {filters.venue && <button type="button" aria-label="Clear venue" onClick={() => updateField('venue', '')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>}
        </div>

        <div className="lg:col-span-3">
          <DateRangePicker dateFrom={filters.dateFrom} dateTo={filters.dateTo} onChange={(from, to) => onChange({ ...filters, dateFrom: from, dateTo: to })} />
        </div>

        <div className="lg:col-span-2">
          <PriceRangePicker minPrice={filters.minPrice} maxPrice={filters.maxPrice} onChange={(min, max) => onChange({ ...filters, minPrice: min, maxPrice: max })} />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map(({ key, label, icon: Icon }) => {
            const active = filters.category === key;
            return (
              <button key={label} type="button" onClick={() => updateField('category', key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border active:scale-95 transition-transform duration-150 ${
                  active ? 'border-transparent bg-gradient-to-r from-indigo-700 to-blue-600 text-white shadow-sm' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}>
                {Icon && <Icon className="w-3.5 h-3.5" />} {label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2.5 shrink-0">
          <SortDropdown value={sort} onChange={onSortChange} />
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <button type="button" aria-label="Grid view" onClick={() => onViewChange('grid')}
              className={`p-1.5 rounded-lg transition-colors duration-150 ${viewMode === 'grid' ? 'bg-indigo-700 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button type="button" aria-label="List view" onClick={() => onViewChange('list')}
              className={`p-1.5 rounded-lg transition-colors duration-150 ${viewMode === 'list' ? 'bg-indigo-700 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <ActiveFilterChips filters={filters} resultCount={resultCount} onRemove={(key) => updateField(key, '')} onClear={onClear} />
    </section>
  );
}
