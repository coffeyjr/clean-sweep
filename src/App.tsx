import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './lib/auth';

const MaintenancePage = () => {
  useEffect(() => {
    document.title = 'Clean Sweep TN | Coming Soon';
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-white to-slate-100 px-6 py-16">
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-soft">
        <img
          src="/clean-sweep-logo-512.png"
          alt="Clean Sweep TN logo"
          className="mx-auto h-16 w-16 rounded-full border border-slate-200 bg-white p-1"
        />
        <p className="mt-5 text-xs uppercase tracking-[0.28em] text-slate-500">Site Update In Progress</p>
        <h1 className="mt-3 font-display text-4xl text-ink">We&apos;re refreshing our brand</h1>
        <p className="mt-4 text-base text-slate-600">
          Clean Sweep TN is temporarily offline while we finalize updates. Service is still available by phone and
          email.
        </p>
        <div className="mt-8 grid gap-3 text-sm text-slate-700">
          <p>
            Phone: <a className="font-semibold text-brand-700 hover:underline" href="tel:+14234701429">(423) 470-1429</a>
          </p>
          <p>
            Email:{' '}
            <a className="font-semibold text-brand-700 hover:underline" href="mailto:hello@cleansweep-tn.com">
              hello@cleansweep-tn.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

const ScrollToTop = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return null;
};

const App = () => {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <ScrollToTop />
      <Routes>
        <Route path="*" element={<MaintenancePage />} />
      </Routes>
    </AuthProvider>
  );
};

export default App;
