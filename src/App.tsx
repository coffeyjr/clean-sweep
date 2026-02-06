import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './lib/auth';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { BookingPage } from './pages/BookingPage';
import { LoginPage } from './pages/dashboard/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { BookingDetailPage } from './pages/dashboard/BookingDetailPage';
import { NewBookingPage } from './pages/dashboard/NewBookingPage';
import { ManageBookingPage } from './pages/ManageBookingPage';

const NotFound = () => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center">
    <div className="card p-8 text-center">
      <h1 className="font-display text-3xl text-ink">Page not found</h1>
      <p className="mt-2 text-slate-600">Check the URL or return home.</p>
      <a className="button mt-4" href="/">
        Go home
      </a>
    </div>
  </div>
);

const App = () => {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/manage" element={<ManageBookingPage />} />
        <Route path="/dashboard/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/bookings/:id"
          element={
            <ProtectedRoute>
              <BookingDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/new"
          element={
            <ProtectedRoute>
              <NewBookingPage />
            </ProtectedRoute>
          }
        />
        <Route path="/dashboard/*" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
};

export default App;
