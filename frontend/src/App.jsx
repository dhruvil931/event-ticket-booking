import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import ScrollProgressBar from './components/ScrollProgressBar.jsx';
import Skeleton from './components/Skeleton.jsx';

const Navbar = lazy(() => import('./components/Navbar.jsx'));
const MobileBottomNav = lazy(() => import('./components/MobileBottomNav.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const EventDetailsPage = lazy(() => import('./pages/EventDetailsPage.jsx'));
const CalendarPage = lazy(() => import('./pages/CalendarPage.jsx'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage.jsx'));
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage.jsx'));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'));
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

// Displays lightweight shimmer skeletons while lazy-loaded route chunks download.
function PageLoader() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Skeleton className="h-36 rounded-2xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}

// Wraps authenticated pages with the top navbar, 3D page transition, and mobile bottom tabs.
function AuthenticatedLayout({ children }) {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen pb-20 md:pb-8 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <ScrollProgressBar />
      <Navbar />
      <div key={pathname} className="animate-page-3d">
        {children}
      </div>
      <MobileBottomNav />
    </div>
  );
}

// Configures code-split V2 routes, tab visibility pausing, and themed toast notifications.
export default function App() {
  useEffect(() => {
    const syncVisibility = () => document.documentElement.classList.toggle('tab-hidden', document.hidden);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            className: '!rounded-xl !bg-white dark:!bg-slate-900 !text-slate-900 dark:!text-slate-100 !border !border-slate-200 dark:!border-slate-800 !shadow-lg !text-sm !font-medium',
          }}
        />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<ProtectedRoute><AuthenticatedLayout><HomePage /></AuthenticatedLayout></ProtectedRoute>} />
            <Route path="/events" element={<ProtectedRoute><AuthenticatedLayout><DashboardPage /></AuthenticatedLayout></ProtectedRoute>} />
            <Route path="/events/:id" element={<ProtectedRoute><AuthenticatedLayout><EventDetailsPage /></AuthenticatedLayout></ProtectedRoute>} />
            <Route path="/calendar" element={<ProtectedRoute><AuthenticatedLayout><CalendarPage /></AuthenticatedLayout></ProtectedRoute>} />
            <Route path="/favorites" element={<ProtectedRoute><AuthenticatedLayout><FavoritesPage /></AuthenticatedLayout></ProtectedRoute>} />
            <Route path="/bookings" element={<ProtectedRoute><AuthenticatedLayout><MyBookingsPage /></AuthenticatedLayout></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><AuthenticatedLayout><ProfilePage /></AuthenticatedLayout></ProtectedRoute>} />
            <Route path="/admin" element={<AdminRoute><AuthenticatedLayout><AdminPage /></AuthenticatedLayout></AdminRoute>} />
            <Route path="*" element={<AuthenticatedLayout><NotFoundPage /></AuthenticatedLayout>} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
