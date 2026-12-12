import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import Button from '../components/Button.jsx';

// Displays the landing home page shell (expanded with 3D hero and featured events in Step 3).
export default function HomePage() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <section className="rounded-2xl bg-slate-900 border border-slate-800 p-8 text-white space-y-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10">
          <Sparkles className="w-3.5 h-3.5 text-fuchsia-300" /> StagePass Home
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold">Discover unforgettable live events</h1>
        <p className="text-slate-300 text-sm max-w-xl">
          Jump into upcoming concerts, conferences, sports, and theatre shows.
        </p>
        <Link to="/events"><Button>Browse All Events</Button></Link>
      </section>
    </main>
  );
}
