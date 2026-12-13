import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import Button from '../components/Button.jsx';

// Displays a friendly animated 404 stage screen with a link back to upcoming events.
export default function NotFoundPage() {
  return (
    <main className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-5">
      <div className="p-6 rounded-2xl brand-gradient text-white shadow-lifted animate-float">
        <Ticket className="w-12 h-12 text-[#FBBF24]" />
      </div>
      <h1 className="text-4xl font-extrabold text-[var(--text)]">404 — Ticket Not Found</h1>
      <p className="text-[var(--text-muted)] max-w-md text-sm">
        This stage is empty. Head back to browse upcoming live concerts, conferences, sports, and theatre.
      </p>
      <Link to="/"><Button variant="accent">Back to events</Button></Link>
    </main>
  );
}
