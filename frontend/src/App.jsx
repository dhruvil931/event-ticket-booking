import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import Navbar from './components/Navbar.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import MyBookingsPage from './pages/MyBookingsPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Wraps authenticated pages with the shared top navigation bar.
function AuthenticatedLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />
      {children}
    </div>
  );
}

// Configures application routes, auth provider, and toast notifications.
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<ProtectedRoute><AuthenticatedLayout><DashboardPage /></AuthenticatedLayout></ProtectedRoute>} />
          <Route path="/bookings" element={<ProtectedRoute><AuthenticatedLayout><MyBookingsPage /></AuthenticatedLayout></ProtectedRoute>} />
          <Route path="/admin" element={<AdminRoute><AuthenticatedLayout><AdminPage /></AuthenticatedLayout></AdminRoute>} />
          <Route path="*" element={<AuthenticatedLayout><NotFoundPage /></AuthenticatedLayout>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
