import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Search } from 'lucide-react';

// Displays a full-bleed edge-to-edge event photo hero with upper-positioned headline and bottom stats.
export default function Hero3D({ stats }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/events?name=${encodeURIComponent(trimmed)}` : '/events');
  };

  return (
    <section className="relative w-full overflow-hidden bg-slate-950 min-h-[540px] sm:min-h-[620px] flex flex-col justify-between">
      <img
        src="/images/hero-event.jpg"
        alt="Guests gathered at an evening waterfront live event"
        className="animate-ken-burns absolute inset-0 w-full h-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        style={{ background: 'radial-gradient(circle at 25% 25%, rgba(251,191,36,0.16) 0%, transparent 55%)' }}
        className="animate-spotlight pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/40 to-slate-950/85"
      />

      {/* Upper Text Overlay */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-8 text-center space-y-5">
        <div className="animate-fade-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/55 border border-white/20 text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-slate-100">
          <span className="relative flex h-2 w-2">
            <span className="animate-live-ping absolute inline-flex h-full w-full rounded-full bg-amber-400" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
          </span>
          <span>StagePass Live Experiences</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.95] text-white drop-shadow-sm">
          Live Moments.
          <br />
          <span className="text-amber-300">Unforgettable Events.</span>
        </h1>

        <p className="text-slate-200 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          From front-row concerts and stadium finals to keynotes and theatre—lock seats in real time with instant QR passes.
        </p>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-2xl mx-auto pt-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Search concerts, venues, or shows..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/95 text-slate-900 placeholder:text-slate-500 text-sm shadow-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          </div>
          <Link
            to="/events"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform duration-150 shrink-0"
          >
            <span>Explore Events</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </form>
      </div>

      {/* Bottom Translucent Hero Strip */}
      <div className="relative z-10 w-full border-t border-white/15 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-white">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-amber-300">{stats?.events ?? 0}</p>
              <p className="text-[11px] uppercase tracking-wider text-slate-300">Upcoming Events</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-white">{stats?.booked ?? 0}</p>
              <p className="text-[11px] uppercase tracking-wider text-slate-300">Tickets Booked</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-white">{stats?.users ?? 0}</p>
              <p className="text-[11px] uppercase tracking-wider text-slate-300">Happy Attendees</p>
            </div>
          </div>

          <Link
            to="/calendar"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors duration-150"
          >
            <Calendar className="w-4 h-4 text-amber-300 animate-float-gentle" />
            <span>View Event Calendar</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
