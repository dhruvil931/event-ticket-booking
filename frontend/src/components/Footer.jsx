import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/events', label: 'Events' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/favorites', label: 'Favorites' },
  { to: '/bookings', label: 'My Bookings' },
  { to: '/profile', label: 'Profile' },
];

// Displays the site footer with brand mark and primary navigation links.
export default function Footer() {
  return (
    <footer className="no-print border-t border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] mt-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-[var(--text)]">
          <span className="p-1.5 rounded-lg brand-gradient text-white"><Ticket className="w-4 h-4" /></span>
          <span>StagePass</span>
        </Link>
        <nav aria-label="Footer links" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold">
          {LINKS.map(({ to, label }) => (
            <Link key={to} to={to} className="hover:text-[var(--primary)] transition-colors duration-fast ease-smooth">
              {label}
            </Link>
          ))}
        </nav>
        <p className="text-xs">&copy; {new Date().getFullYear()} StagePass Ticketing</p>
      </div>
    </footer>
  );
}
