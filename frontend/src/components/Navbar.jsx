import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Moon, ShieldCheck, Sun, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../hooks/useTheme.js';
import NotificationBell from './NotificationBell.jsx';
import ProfileMenu from './ProfileMenu.jsx';

const PREFETCHERS = {
  '/': () => import('../pages/HomePage.jsx'),
  '/events': () => import('../pages/DashboardPage.jsx'),
  '/calendar': () => import('../pages/CalendarPage.jsx'),
  '/favorites': () => import('../pages/FavoritesPage.jsx'),
  '/bookings': () => import('../pages/MyBookingsPage.jsx'),
  '/admin': () => import('../pages/AdminPage.jsx'),
};

// Displays the observer-driven glass navbar with sliding active indicator and route prefetch.
export default function Navbar({ sentinelRef }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });
  const navRef = useRef(null);
  const tabRefs = useRef({});
  const onDarkHero = pathname === '/' && !scrolled;

  useEffect(() => {
    const target = sentinelRef?.current;
    if (!target || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    obs.observe(target);
    return () => obs.disconnect();
  }, [sentinelRef]);

  const tabs = [
    { to: '/', label: 'Home', end: true },
    { to: '/events', label: 'Events' },
    { to: '/calendar', label: 'Calendar' },
    { to: '/favorites', label: 'Favorites' },
    { to: '/bookings', label: 'My Bookings' },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  useLayoutEffect(() => {
    const activeTab = tabs.find((t) => (t.end ? pathname === t.to : pathname.startsWith(t.to)));
    const el = activeTab ? tabRefs.current[activeTab.to] : null;
    if (el && navRef.current) setIndicator({ left: el.offsetLeft, width: el.offsetWidth, visible: true });
    else setIndicator((prev) => ({ ...prev, visible: false }));
  }, [pathname, user?.role]);

  const headerClass = scrolled
    ? 'border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-sm shadow-soft'
    : 'border-b border-transparent bg-transparent';

  return (
    <header className={`sticky top-0 z-40 transition-[background-color,border-color] duration-150 ${headerClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-lg tracking-tight shrink-0">
          <span className="p-2 rounded-xl brand-gradient text-white shadow-soft"><Ticket className="w-5 h-5" /></span>
          <span className={onDarkHero ? 'text-white' : 'text-[var(--text)]'}>StagePass</span>
        </Link>

        <nav ref={navRef} className="hidden md:flex items-center gap-1 relative py-1">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              ref={(node) => { tabRefs.current[tab.to] = node; }}
              onMouseEnter={() => PREFETCHERS[tab.to]?.()}
              onFocus={() => PREFETCHERS[tab.to]?.()}
              className={({ isActive }) => {
                if (isActive) return `px-3 py-2 rounded-xl text-sm font-semibold ${onDarkHero ? 'text-amber-300' : 'text-[var(--primary)]'}`;
                return `px-3 py-2 rounded-xl text-sm font-semibold transition-colors duration-100 ${
                  onDarkHero ? 'text-slate-200 hover:text-white' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`;
              }}
            >
              {tab.label}
            </NavLink>
          ))}
          <span
            aria-hidden="true"
            style={{ transform: `translateX(${indicator.left}px) scaleX(${indicator.width / 100})`, opacity: indicator.visible ? 1 : 0 }}
            className="absolute bottom-0 left-0 w-[100px] h-0.5 origin-left rounded-full brand-gradient transition-transform duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
          />
        </nav>

        <div className="flex items-center gap-2">
          {user?.role === 'admin' && (
            <Link to="/admin" aria-label="Admin panel" className="md:hidden p-2 rounded-xl border border-[var(--border)] text-[var(--primary)]">
              <ShieldCheck className="w-4 h-4" />
            </Link>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={`relative w-9 h-9 rounded-xl border flex items-center justify-center active:scale-95 transition-transform duration-150 ${
              onDarkHero ? 'border-white/20 bg-white/10 hover:bg-white/20' : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)]'
            }`}
          >
            <Sun className={`w-4 h-4 text-[#FBBF24] absolute transition-[opacity,transform] duration-100 ${isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'}`} />
            <Moon className={`w-4 h-4 ${onDarkHero ? 'text-slate-100' : 'text-[var(--text)]'} absolute transition-[opacity,transform] duration-100 ${isDark ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'}`} />
          </button>
          <NotificationBell />
          <div className="hidden md:block"><ProfileMenu /></div>
        </div>
      </div>
    </header>
  );
}
