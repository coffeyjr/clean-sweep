import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export const DashboardHeader = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/dashboard/login');
  };

  return (
    <header className="border-b border-slate-100 bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link to="/dashboard" className="flex min-w-0 items-center gap-3">
          <img
            src="/clean-sweep-logo-512.png"
            alt="Clean Sweep logo"
            className="h-9 w-9 rounded-full object-contain"
          />
          <span className="min-w-0 truncate font-display text-2xl text-ink">Clean Sweep Admin</span>
        </Link>
        <button className="button-outline w-full sm:w-auto" onClick={handleLogout}>
          Log out
        </button>
        </div>
      </div>
    </header>
  );
};
