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
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/dashboard" className="font-display text-2xl text-ink">
          Clean Sweep Admin
        </Link>
        <button className="button-outline" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </header>
  );
};
