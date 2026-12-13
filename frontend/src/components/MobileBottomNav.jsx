import { NavLink, useLocation } from 'react-router-dom';
import { Compass, Heart, Home, Ticket, User } from 'lucide-react';

const MOBILE_TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/events', label: 'Events', icon: Compass },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/bookings', label: 'Bookings', icon: Ticket },
  { to: '/profile', label: 'Profile', icon: User },
];

// Displays the fixed 5-tab mobile bottom bar with sliding active pill and zero backdrop blur.
export default function MobileBottomNav() {
  const { pathname } = useLocation();
  const activeIdx = MOBILE_TABS.findIndex((t) => (t.end ? pathname === t.to : pathname.startsWith(t.to)));

  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95"
    >
      <div className="relative grid grid-cols-5 h-16">
        {activeIdx >= 0 && (
          <span
            aria-hidden="true"
            style={{ transform: `translateX(${activeIdx * 100}%)` }}
            className="absolute top-0 left-0 w-1/5 h-0.5 brand-gradient transition-transform duration-base ease-smooth"
          />
        )}
        {MOBILE_TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors duration-fast ease-smooth ${
                isActive ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
