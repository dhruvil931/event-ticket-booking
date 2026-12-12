import { Calendar } from 'lucide-react';

// Displays the monthly events calendar page shell (implemented in Step 6).
export default function CalendarPage() {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
      <div className="flex items-center gap-2.5">
        <Calendar className="w-6 h-6 text-indigo-500" />
        <h1 className="text-2xl font-extrabold">Events Calendar</h1>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">Monthly grid view coming in Step 6.</p>
    </main>
  );
}
