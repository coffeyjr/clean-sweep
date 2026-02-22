import { useEffect, useLayoutEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './lib/auth';
import { BackToTopButton } from './components/BackToTopButton';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { BookingPage } from './pages/BookingPage';
import { ServicesPage } from './pages/ServicesPage';
import { GalleryPage } from './pages/GalleryPage';
import { FaqPage } from './pages/FaqPage';
import { ServiceAreaPage } from './pages/ServiceAreaPage';
import { StandardCleanPage } from './pages/services/StandardCleanPage';
import { DeepCleanPage } from './pages/services/DeepCleanPage';
import { MoveInOutPage } from './pages/services/MoveInOutPage';
import { OfficeRefreshPage } from './pages/services/OfficeRefreshPage';
import { LoginPage } from './pages/dashboard/LoginPage';
import { ResetPasswordPage } from './pages/dashboard/ResetPasswordPage';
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

const ScrollToTop = () => {
  const location = useLocation();

  useEffect(() => {
    if (!('scrollRestoration' in window.history)) return;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  return null;
};

const App = () => {
  const location = useLocation();

  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <ScrollToTop />
      <BackToTopButton />
      <div key={location.pathname} className="page-enter">
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/standard-clean" element={<StandardCleanPage />} />
          <Route path="/services/deep-clean" element={<DeepCleanPage />} />
          <Route path="/services/move-in-out" element={<MoveInOutPage />} />
          <Route path="/services/office-refresh" element={<OfficeRefreshPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/service-area" element={<ServiceAreaPage />} />
          <Route path="/book" element={<BookingPage />} />
          <Route path="/manage" element={<ManageBookingPage />} />
          <Route path="/dashboard/login" element={<LoginPage />} />
          <Route path="/dashboard/reset-password" element={<ResetPasswordPage />} />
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
      </div>
    </AuthProvider>
  );
};

export default App;
