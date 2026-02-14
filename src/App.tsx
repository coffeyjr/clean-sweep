import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './lib/auth';

const MaintenancePage = () => {
  useEffect(() => {
    document.title = 'Rise & Shine Housekeeping | Website Update';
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
        <p className="mt-5 text-xs uppercase tracking-[0.28em] text-slate-500">Site Update In Progress</p>
        <h1 className="mt-3 font-display text-4xl text-ink">Rise &amp; Shine Housekeeping</h1>
        <p className="mt-4 text-base text-slate-600">A fresh new website is coming soon.</p>
        <p className="mt-3 text-sm text-slate-600">
          We&apos;re putting the finishing touches on online booking, service details, and a before/after gallery.
        </p>

        <div className="mt-7 grid gap-3 text-left text-sm text-slate-700 sm:grid-cols-3">
          {[
            { title: 'Online booking', copy: 'Request in minutes.' },
            { title: 'Clear pricing', copy: 'Upfront estimates.' },
            { title: 'Gallery', copy: 'See recent work.' }
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-semibold text-ink">{item.title}</p>
              <p className="mt-1 text-xs text-slate-600">{item.copy}</p>
            </div>
          ))}
        </div>

        <p className="mt-7 text-sm text-slate-600">
          In the meantime, we&apos;re still scheduling by phone and email.
        </p>
        <div className="mt-8 grid gap-3 text-sm text-slate-700">
          <p>
            Phone: <a className="font-semibold text-brand-700 hover:underline" href="tel:+14234701429">(423) 470-1429</a>
          </p>
          <p>
            Email:{' '}
            <a className="font-semibold text-brand-700 hover:underline" href="mailto:sgosnell81317@gmail.com">
              sgosnell81317@gmail.com
            </a>
          </p>
          <p>
            Updates:{' '}
            <a
              className="font-semibold text-brand-700 hover:underline"
              href="https://www.facebook.com/profile.php?id=61586205366259"
              target="_blank"
              rel="noreferrer"
            >
              Facebook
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
