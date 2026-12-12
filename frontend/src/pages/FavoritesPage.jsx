import { Heart } from 'lucide-react';

// Displays the user's favorited events page shell (implemented with favorites backend in Step 4).
export default function FavoritesPage() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
      <div className="flex items-center gap-2.5">
        <Heart className="w-6 h-6 text-rose-500" />
        <h1 className="text-2xl font-extrabold">Favorites</h1>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">Saved favorite events coming in Step 4.</p>
    </main>
  );
}
