import { Search, Sparkles } from 'lucide-react';

// Displays the hero section with drifting gradient blobs, headline, and search input.
export default function HeroBanner({ searchName, onSearchChange }) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-7 sm:p-10 text-white shadow-xl">
      <div
        aria-hidden="true"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.42) 0%, transparent 70%)' }}
        className="pointer-events-none absolute -top-20 -left-16 w-72 h-72 rounded-full animate-blob"
      />
      <div
        aria-hidden="true"
        style={{ background: 'radial-gradient(circle, rgba(217,70,239,0.34) 0%, transparent 70%)' }}
        className="pointer-events-none absolute -bottom-24 right-10 w-80 h-80 rounded-full animate-blob"
      />
      <div className="relative z-10 max-w-2xl space-y-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 border border-white/15">
          <Sparkles className="w-3.5 h-3.5 text-fuchsia-300" /> Live Events & Passes
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-fuchsia-200 bg-clip-text text-transparent">
          Find your next unforgettable night
        </h1>
        <p className="text-slate-300 text-sm sm:text-base">
          Concerts, conferences, stadium finals, and theatre with instant seat reservations.
        </p>
        <div className="relative max-w-xl pt-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-0.5" />
          <input
            type="search"
            placeholder="Search events by name..."
            value={searchName}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm shadow-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
          />
        </div>
      </div>
    </section>
  );
}
