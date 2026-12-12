import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Search, Sparkles, Ticket } from 'lucide-react';
import Button from './Button.jsx';

// Displays the 3D hero with 3 floating glassy ticket layers reacting to mouse parallax.
export default function Hero3D() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const stackRef = useRef(null);
  const rafRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = stackRef.current;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!el || reduced) return;
    const { clientX, clientY, currentTarget } = e;
    const rect = currentTarget.getBoundingClientRect();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    rafRef.current = requestAnimationFrame(() => {
      const px = ((clientX - rect.left) / rect.width - 0.5) * 20;
      const py = ((clientY - rect.top) / rect.height - 0.5) * 20;
      el.style.setProperty('--hx', `${Math.max(-10, Math.min(10, px)).toFixed(1)}px`);
      el.style.setProperty('--hy', `${Math.max(-10, Math.min(10, py)).toFixed(1)}px`);
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    stackRef.current?.style.setProperty('--hx', '0px');
    stackRef.current?.style.setProperty('--hy', '0px');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/events?name=${encodeURIComponent(trimmed)}` : '/events');
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-7 sm:p-11 text-white shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
    >
      <div className="lg:col-span-7 space-y-5 relative z-10">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 border border-white/15">
          <Sparkles className="w-3.5 h-3.5 text-fuchsia-300" /> Instant Seat Reservations
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-fuchsia-200 bg-clip-text text-transparent leading-tight">
          Live concerts, summits &amp; matches in one pass.
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-xl">
          Discover upcoming events near you, lock seats atomically in real time, and carry your QR ticket anywhere.
        </p>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-xl pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder="Search concerts, conferences, stadiums..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm shadow-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
            />
          </div>
          <Button type="submit" size="lg">Explore</Button>
        </form>
      </div>

      <div ref={stackRef} className="hidden lg:flex lg:col-span-5 justify-center items-center h-64 perspective-1000">
        <div
          style={{ transform: 'translate3d(calc(var(--hx, 0px) * -0.5), calc(var(--hy, 0px) * -0.5), -40px) rotate(-8deg)' }}
          className="absolute w-64 h-36 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-violet-600/30 border border-white/15 transition-transform duration-150 ease-out"
        />
        <div
          style={{ transform: 'translate3d(calc(var(--hx, 0px) * 0.5), calc(var(--hy, 0px) * 0.5), 10px) rotate(5deg)' }}
          className="absolute w-64 h-36 rounded-2xl bg-gradient-to-br from-fuchsia-500/30 to-rose-500/30 border border-white/20 transition-transform duration-150 ease-out"
        />
        <div
          style={{ transform: 'translate3d(var(--hx, 0px), var(--hy, 0px), 40px)' }}
          className="relative w-68 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-5 border border-white/25 shadow-2xl animate-float transition-transform duration-150 ease-out"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-indigo-100">
            <span className="inline-flex items-center gap-1"><Ticket className="w-3.5 h-3.5" /> STAGEPASS VIP</span>
            <span>FRONT ROW</span>
          </div>
          <p className="mt-3 text-lg font-extrabold">Neon Skyline Tour</p>
          <p className="mt-1 text-xs text-indigo-100 inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> Instant QR Confirmation
          </p>
        </div>
      </div>
    </section>
  );
}
