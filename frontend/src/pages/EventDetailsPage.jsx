import { Link, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';

// Displays the event details page shell (implemented with full details and countdown in Step 5).
export default function EventDetailsPage() {
  const { id } = useParams();
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
      <h1 className="text-2xl font-extrabold">Event #{id}</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">Full event details and countdown coming in Step 5.</p>
      <Link to="/events"><Button variant="secondary">Back to Events</Button></Link>
    </main>
  );
}
