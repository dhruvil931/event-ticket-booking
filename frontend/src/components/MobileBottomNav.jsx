import { NavLink } from 'react-router-dom';
import { Compass, Heart, Home, Ticket, User } from 'lucide-react';

const MOBILE_TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/events', label: 'Events', icon: Compass },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/bookings', label: 'Bookings', icon: Ticket },
  { to: '/profile', label: 'Profile', icon: User },
];

// Displays the fixed 5-tab mobile bottom navigation bar on small screens.
export default function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md"
    >
      <div className="grid grid-cols-5 h-16">
        {MOBILE_TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors duration-150 ${
                isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'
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
