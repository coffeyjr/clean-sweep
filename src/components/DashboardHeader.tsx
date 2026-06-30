import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export const DashboardHeader = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/dashboard/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-4">
          <Link to="/dashboard" className="flex min-w-0 items-center gap-2.5 transition-opacity hover:opacity-80">
            <img
              src="/rise-and-shine-logo-512.png"
              alt="Rise & Shine Housekeeping"
              className="h-8 w-8 flex-shrink-0 rounded-full object-contain"
            />
            <div className="min-w-0 hidden sm:block">
              <span className="block truncate text-sm font-semibold text-ink">Rise &amp; Shine</span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">Admin Portal</span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/dashboard/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-800"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
              </svg>
              New request
            </Link>
            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              onClick={handleLogout}
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1" />
              </svg>
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
