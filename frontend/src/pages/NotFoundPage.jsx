import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import Button from '../components/Button.jsx';

// Displays a friendly animated 404 illustration with a link back to upcoming events.
export default function NotFoundPage() {
  return (
    <main className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-5">
      <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-600/15 via-violet-600/15 to-fuchsia-600/15 border border-indigo-500/20 animate-float">
        <Ticket className="w-12 h-12 text-indigo-500" />
      </div>
      <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
        404 — Ticket Not Found
      </h1>
      <p className="text-slate-500 dark:text-slate-400 max-w-md text-sm">
        This stage is empty. Head back to browse upcoming live concerts, conferences, sports, and theatre.
      </p>
      <Link to="/"><Button>Back to events</Button></Link>
    </main>
  );
}
