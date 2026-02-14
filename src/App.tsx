import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './lib/auth';

const MaintenancePage = () => {
  useEffect(() => {
    document.title = 'Rise & Shine Housekeeping | Coming Soon';
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
  }, []);

  return (
    <div className="maint-bg relative min-h-screen overflow-hidden px-6 py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-amber-200/35 blur-3xl" />
        <div className="absolute -left-24 top-24 h-[420px] w-[420px] rounded-full bg-rose-200/30 blur-3xl" />
        <div className="absolute -bottom-28 right-[-80px] h-[520px] w-[520px] rounded-full bg-emerald-200/30 blur-3xl" />
      </div>

      <div aria-hidden="true" className="maint-sparkles">
        {Array.from({ length: 8 }).map((_, index) => (
          <span key={index} className="sparkle" />
        ))}
      </div>

      <div className="maint-enter relative mx-auto max-w-2xl rounded-[32px] border border-slate-200/70 bg-white/70 px-10 py-12 text-center shadow-[0_20px_60px_rgba(0,0,0,0.06),0_2px_10px_rgba(0,0,0,0.04)] ring-1 ring-amber-200/40 backdrop-blur">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-xs font-semibold tracking-[0.2em] text-slate-600">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-amber-500 animate-pulse"
          >
            <path
              d="M12 2V4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M12 20V22"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M4 12H2"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M22 12H20"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M19.8 4.2L18.4 5.6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M5.6 18.4L4.2 19.8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M4.2 4.2L5.6 5.6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M18.4 18.4L19.8 19.8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          COMING SOON
        </div>
        <p className="mt-3 text-xs text-slate-500">Now accepting early bookings.</p>

        <h1 className="mt-6 font-display text-5xl leading-tight text-ink">Thoughtful Home Care. Launching Soon.</h1>
        <p className="mt-3 font-display text-xl text-slate-700">Rise &amp; Shine Housekeeping</p>
        <p className="mt-4 text-base text-slate-600">Premium home care services in Greeneville, TN.</p>
        <p className="mt-2 text-sm text-slate-600">Thoughtful. Detailed. Reliable.</p>

        <div className="mt-7 grid gap-3 text-left text-sm text-slate-700 sm:grid-cols-3">
          {[
            { title: 'Online booking', copy: 'Request in minutes.' },
            { title: 'Trusted care', copy: 'Thoughtful, detailed service.' },
            { title: 'Gallery', copy: 'See recent work.' }
          ].map((item) => (
            <div key={item.title} className="maint-feature rounded-2xl border border-slate-200/80 bg-white/60 p-4">
              <p className="font-semibold text-ink">{item.title}</p>
              <p className="mt-1 text-xs text-slate-600">{item.copy}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-sm text-slate-600">Until then, we&apos;re still scheduling by phone and email.</p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a className="maint-action maint-action-primary" href="tel:+14234701429">
            <span className="maint-action-kicker font-semibold">Call now</span>
            (423) 470-1429
          </a>
          <a className="maint-action" href="mailto:sgosnell81317@gmail.com">
            <span className="maint-action-kicker text-slate-500 font-semibold">Email</span>
            sgosnell81317@gmail.com
          </a>
          <a
            className="maint-action"
            href="https://www.facebook.com/profile.php?id=61586205366259"
            target="_blank"
            rel="noreferrer"
          >
            <span className="maint-action-kicker text-slate-500 font-semibold">Updates</span>
            Facebook
          </a>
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
