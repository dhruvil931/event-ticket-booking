import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

// Displays a friendly 404 fallback page with a link back to upcoming events.
export default function NotFoundPage() {
  return (
    <main className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
      <Compass className="w-12 h-12 text-indigo-500" />
      <h1 className="text-4xl font-extrabold">404 — Page Not Found</h1>
      <p className="text-slate-500 dark:text-slate-400 max-w-md">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link to="/" className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm">
        Back to Events
      </Link>
    </main>
  );
}
