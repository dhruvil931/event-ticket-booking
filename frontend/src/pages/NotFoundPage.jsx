import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import Button from '../components/Button.jsx';

// Displays a friendly animated 404 illustration with a link back to upcoming events.
export default function NotFoundPage() {
  return (
    <main className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-5">
      <div className="relative w-72 h-40 rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800">
        <img src="/images/venue-arena.jpg" alt="Empty arena stage" className="w-full h-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-slate-950/55 flex items-center justify-center">
          <Ticket className="w-12 h-12 text-amber-300 animate-float" />
        </div>
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">
        404 — Ticket Not Found
      </h1>
      <p className="text-slate-500 dark:text-slate-400 max-w-md text-sm">
        This stage is empty. Head back to browse upcoming live concerts, conferences, sports, and theatre.
      </p>
      <Link to="/"><Button>Back to events</Button></Link>
    </main>
  );
}
