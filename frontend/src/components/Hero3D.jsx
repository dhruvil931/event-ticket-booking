import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Search, Sparkles, Ticket } from 'lucide-react';
import Button from './Button.jsx';

const HERO_TICKETS = [
  { label: 'CONCERT PASS', title: 'Midnight Skyline', code: 'VIP-01', grad: 'from-[#8B5CF6] to-indigo-600', tz: '20px', pos: 'top-2 left-2 rotate-[-8deg]', float: true },
  { label: 'TECH SUMMIT', title: 'JS Systems Day', code: 'CONF-9', grad: 'from-[#0EA5E9] to-blue-700', tz: '48px', pos: 'top-12 right-2 rotate-[6deg]', float: true },
  { label: 'STADIUM FINALS', title: 'City Derby Cup', code: 'ROW-A4', grad: 'from-[#10B981] to-teal-700', tz: '76px', pos: 'bottom-4 left-8 rotate-[-3deg]', float: false },
];

// Displays the 3D hero scene with max 2 off-screen-paused floating tickets and rAF mouse parallax.
export default function Hero3D() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [inView, setInView] = useState(true);
  const heroRef = useRef(null);
  const sceneRef = useRef(null);
  const rafRef = useRef(0);
  const lastRef = useRef({ x: -1, y: -1 });

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const isDisabled = () => (
    !inView || window.innerWidth < 1024 || document.documentElement.classList.contains('lite') ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia?.('(hover: none) and (pointer: coarse)').matches
  );

  const onMouseEnter = () => { if (sceneRef.current && !isDisabled()) sceneRef.current.style.willChange = 'transform'; };

  const onMouseMove = (e) => {
    const el = sceneRef.current;
    if (!el || isDisabled()) return;
    if (Math.abs(e.clientX - lastRef.current.x) < 1 && Math.abs(e.clientY - lastRef.current.y) < 1) return;
    lastRef.current = { x: e.clientX, y: e.clientY };
    const { clientX, clientY } = e;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      el.style.setProperty('--mx', `${(((clientX - r.left) / r.width - 0.5) * 24).toFixed(1)}px`);
      el.style.setProperty('--my', `${(((clientY - r.top) / r.height - 0.5) * 24).toFixed(1)}px`);
    });
  };

  const onMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (!sceneRef.current) return;
    sceneRef.current.style.setProperty('--mx', '0px');
    sceneRef.current.style.setProperty('--my', '0px');
    sceneRef.current.style.willChange = '';
  };

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/events?name=${encodeURIComponent(trimmed)}` : '/events');
  };

  return (
    <section ref={heroRef} onMouseEnter={onMouseEnter} onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}
      className={`relative overflow-hidden bg-[#0A0F1F] text-white pt-28 pb-20 sm:pt-36 sm:pb-24 ${inView ? '' : 'hero-offscreen'}`}>
      <div aria-hidden="true" className="hero-parallax-bg pointer-events-none absolute inset-0 bg-hero-grid opacity-80" />
      <div aria-hidden="true" style={{ background: 'radial-gradient(circle at 18% 25%, rgba(79,70,229,0.42), transparent 52%), radial-gradient(circle at 82% 30%, rgba(124,58,237,0.34), transparent 50%), radial-gradient(circle at 60% 85%, rgba(245,158,11,0.16), transparent 45%)' }} className="hero-parallax-bg pointer-events-none absolute inset-0" />

      <div className="hero-parallax-fg relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Sparkles className="w-3.5 h-3.5" /> Live Events &amp; Instant QR Passes
          </span>
          <h1 className="hero-title font-extrabold tracking-tight text-white">
            Live Moments. <span className="bg-gradient-to-r from-[#818CF8] via-[#C084FC] to-[#FBBF24] bg-clip-text text-transparent">Book in Seconds.</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
            Discover concerts, tech summits, stadium finals, and theatre with atomic seat locking and interactive QR tickets.
          </p>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-xl pt-1">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input type="search" placeholder="Search concerts, venues, or shows..." value={query} onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/95 text-[#0F172A] placeholder:text-slate-500 text-sm shadow-medium focus:outline-none focus:ring-2 focus:ring-[#F59E0B]" />
            </div>
            <Button type="submit" variant="accent" size="lg"><span>Explore Events</span><ArrowRight className="w-4 h-4" /></Button>
          </form>
          <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-slate-300">
            <Link to="/calendar" className="inline-flex items-center gap-1.5 hover:text-[#FBBF24] transition-colors duration-100"><Calendar className="w-4 h-4 text-[#FBBF24]" /> View Event Calendar</Link>
            <span>Atomic Seat Reservations</span><span>Instant .ics + PDF Passes</span>
          </div>
        </div>

        <div className="hidden lg:block lg:col-span-5 relative h-[320px] perspective-1000">
          <div ref={sceneRef} style={{ transform: 'translate3d(var(--mx, 0px), var(--my, 0px), 0)' }} className="relative w-full h-full preserve-3d transition-transform duration-100 ease-out">
            {HERO_TICKETS.map((t, idx) => (
              <div key={t.code} style={{ '--tz': t.tz, animationDelay: `${idx * 100}ms`, transform: t.float ? undefined : `translate3d(0,0,${t.tz}) rotate(-3deg)` }}
                className={`${t.float ? 'animate-float-tilt' : ''} absolute ${t.pos} w-64 rounded-2xl bg-gradient-to-br ${t.grad} p-5 border border-white/25 shadow-lifted`}>
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-white/80"><span>{t.label}</span><Ticket className="w-4 h-4 text-[#FBBF24]" /></div>
                <p className="mt-3 text-lg font-extrabold text-white">{t.title}</p>
                <div className="mt-4 pt-3 border-t border-dashed border-white/30 flex items-center justify-between text-xs font-num text-white/90">
                  <span>PASS · {t.code}</span><span className="px-2 py-0.5 rounded-md bg-slate-950/30 text-[#FBBF24]">CONFIRMED</span>
                </div>
              </div>
            ))}
          </div>
          <div aria-hidden="true" style={{ background: 'radial-gradient(ellipse at center, rgba(109,104,255,0.45), transparent 70%)' }} className="absolute -bottom-4 inset-x-8 h-10 rounded-full pointer-events-none" />
        </div>
      </div>

      <svg aria-hidden="true" viewBox="0 0 1440 48" preserveAspectRatio="none" className="absolute bottom-0 inset-x-0 w-full h-8 sm:h-12 fill-[var(--bg)]">
        <path d="M0,48 L1440,48 L1440,12 C1080,46 360,0 0,34 Z" />
      </svg>
    </section>
  );
}
