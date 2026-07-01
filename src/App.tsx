import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './lib/auth';
import { BackToTopButton } from './components/BackToTopButton';
import { ProtectedRoute } from './components/ProtectedRoute';

// Public pages — each becomes its own chunk
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const GalleryPage = lazy(() => import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })));
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const ServiceAreaPage = lazy(() => import('./pages/ServiceAreaPage').then((m) => ({ default: m.ServiceAreaPage })));
const BookingPage = lazy(() => import('./pages/BookingPage').then((m) => ({ default: m.BookingPage })));
const ManageBookingPage = lazy(() => import('./pages/ManageBookingPage').then((m) => ({ default: m.ManageBookingPage })));

// Service sub-pages — share a chunk via the ServicePage component
const StandardCleanPage = lazy(() => import('./pages/services/StandardCleanPage').then((m) => ({ default: m.StandardCleanPage })));
const DeepCleanPage = lazy(() => import('./pages/services/DeepCleanPage').then((m) => ({ default: m.DeepCleanPage })));
const MoveInOutPage = lazy(() => import('./pages/services/MoveInOutPage').then((m) => ({ default: m.MoveInOutPage })));
const OfficeRefreshPage = lazy(() => import('./pages/services/OfficeRefreshPage').then((m) => ({ default: m.OfficeRefreshPage })));

// Dashboard — Supabase-heavy, only loads when admin navigates here
const LoginPage = lazy(() => import('./pages/dashboard/LoginPage').then((m) => ({ default: m.LoginPage })));
const ResetPasswordPage = lazy(() => import('./pages/dashboard/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const BookingDetailPage = lazy(() => import('./pages/dashboard/BookingDetailPage').then((m) => ({ default: m.BookingDetailPage })));
const NewBookingPage = lazy(() => import('./pages/dashboard/NewBookingPage').then((m) => ({ default: m.NewBookingPage })));

const NotFound = () => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center">
    <div className="card p-8 text-center">
      <h1 className="font-display text-3xl text-ink">Page not found</h1>
      <p className="mt-2 text-slate-600">Check the URL or return home.</p>
      <Link className="button mt-4" to="/">
        Go home
      </Link>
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
  }, [location.pathname]);

  return null;
};

// The page-enter animation ends at `transform: none`, but while the animation's fill-mode
// keeps that value applied, browsers resolve it to an identity matrix rather than the literal
// `none` keyword — which establishes a containing block for `position: fixed` descendants
// (e.g. modals) and breaks their viewport-relative centering. Dropping the class once the
// animation finishes lets transform revert to the real `none` and restores correct fixed
// positioning for the rest of the page's lifetime.
const PageTransition = ({ children }: { children: React.ReactNode }) => {
  const [animating, setAnimating] = useState(true);
  return (
    <div className={animating ? 'page-enter' : ''} onAnimationEnd={() => setAnimating(false)}>
      {children}
    </div>
  );
};

// Minimal fallback — matches bg-white to prevent flash on public pages
const PageShell = () => <div className="min-h-screen bg-white" />;

const App = () => {
  const location = useLocation();

  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <ScrollToTop />
      <BackToTopButton />
      <PageTransition key={location.pathname}>
        <Suspense fallback={<PageShell />}>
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
        </Suspense>
      </PageTransition>
    </AuthProvider>
  );
};

export default App;
