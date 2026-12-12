import { User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

// Displays the user profile page shell (implemented with edit & password change in Step 8).
export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
      <div className="flex items-center gap-2.5">
        <User className="w-6 h-6 text-indigo-500" />
        <h1 className="text-2xl font-extrabold">My Profile</h1>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">Signed in as {user?.name} ({user?.email}).</p>
    </main>
  );
}
