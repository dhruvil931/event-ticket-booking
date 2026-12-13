import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import { useLiteMode } from './hooks/useLiteMode.js';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import ScrollProgressBar from './components/ScrollProgressBar.jsx';
import Skeleton from './components/Skeleton.jsx';

const Navbar = lazy(() => import('./components/Navbar.jsx'));
const Footer = lazy(() => import('./components/Footer.jsx'));
const MobileBottomNav = lazy(() => import('./components/MobileBottomNav.jsx'));
const BackToTop = lazy(() => import('./components/BackToTop.jsx'));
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

// Wraps authenticated pages with observer-based Navbar, progress bar, footer, and back-to-top.
function AuthenticatedLayout({ children }) {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const navSentinelRef = useRef(null);
  const topSentinelRef = useRef(null);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === navSentinelRef.current) setScrolled(!entry.isIntersecting);
        if (entry.target === topSentinelRef.current) setShowTop(!entry.isIntersecting);
      }
    });
    if (navSentinelRef.current) obs.observe(navSentinelRef.current);
    if (topSentinelRef.current) obs.observe(topSentinelRef.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col pb-16 md:pb-0 bg-[var(--bg)] text-[var(--text)]">
      <div ref={navSentinelRef} aria-hidden="true" className="absolute top-0 left-0 h-6 w-px pointer-events-none" />
      <div ref={topSentinelRef} aria-hidden="true" className="absolute top-0 left-0 h-screen w-px pointer-events-none" />
      <ScrollProgressBar />
      <Navbar scrolled={scrolled} />
      <div key={pathname} className={`flex-1 animate-page-3d ${pathname === '/' ? '-mt-16' : ''}`}>
        {children}
      </div>
      <Footer />
      <BackToTop visible={showTop} />
      <MobileBottomNav />
    </div>
  );
}

// Configures code-split routes, tab visibility pausing, and themed toast notifications.
export default function App() {
  useLiteMode();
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
            style: {
              background: 'var(--surface)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: '14px',
              boxShadow: 'var(--shadow-medium)',
              fontSize: '0.875rem',
              fontWeight: 500,
            },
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
