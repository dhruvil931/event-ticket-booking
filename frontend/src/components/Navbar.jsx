import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Moon, ShieldCheck, Sun, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../hooks/useTheme.js';
import NotificationBell from './NotificationBell.jsx';
import ProfileMenu from './ProfileMenu.jsx';

// Displays the sticky glassy navbar with sliding active indicator, notifications bell, and profile menu.
export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });
  const navRef = useRef(null);
  const tabRefs = useRef({});

  const tabs = [
    { to: '/', label: 'Home', end: true },
    { to: '/events', label: 'Events' },
    { to: '/calendar', label: 'Calendar' },
    { to: '/favorites', label: 'Favorites' },
    { to: '/bookings', label: 'My Bookings' },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    const activeTab = tabs.find((t) => (t.end ? pathname === t.to : pathname.startsWith(t.to)));
    const el = activeTab ? tabRefs.current[activeTab.to] : null;
    if (el && navRef.current) {
      setIndicator({ left: el.offsetLeft, width: el.offsetWidth, visible: true });
    } else {
      setIndicator((prev) => ({ ...prev, visible: false }));
    }
  }, [pathname, user?.role]);

  return (
    <header className={`sticky top-0 z-40 border-b border-slate-200/70 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md ${scrolled ? 'shadow-md' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-lg tracking-tight shrink-0">
          <span className="p-2 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-md">
            <Ticket className="w-5 h-5" />
          </span>
          <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
            StagePass
          </span>
        </Link>

        <nav ref={navRef} className="hidden md:flex items-center gap-1 relative py-1">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              ref={(node) => { tabRefs.current[tab.to] = node; }}
              className={({ isActive }) =>
                `px-3 py-2 rounded-xl text-sm font-semibold transition-colors duration-150 ${
                  isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
          <span
            aria-hidden="true"
            style={{
              transform: `translateX(${indicator.left}px) scaleX(${indicator.width / 100})`,
              opacity: indicator.visible ? 1 : 0,
            }}
            className="absolute bottom-0 left-0 w-[100px] h-0.5 origin-left rounded-full bg-gradient-to-r from-indigo-600 to-fuchsia-600 transition-transform duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
          />
        </nav>

        <div className="flex items-center gap-2">
          {user?.role === 'admin' && (
            <Link to="/admin" aria-label="Admin panel" className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400">
              <ShieldCheck className="w-4 h-4" />
            </Link>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="relative w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-transform duration-150"
          >
            <Sun className={`w-4 h-4 text-amber-400 absolute transition-all duration-150 ${isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'}`} />
            <Moon className={`w-4 h-4 text-slate-600 absolute transition-all duration-150 ${isDark ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'}`} />
          </button>
          <NotificationBell />
          <div className="hidden md:block">
            <ProfileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
