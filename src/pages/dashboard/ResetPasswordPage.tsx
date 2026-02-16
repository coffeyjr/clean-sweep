import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { supabase } from '../../lib/supabaseClient';
import { Reveal } from '../../components/Reveal';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash, faLock } from '@fortawesome/free-solid-svg-icons';

export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [sessionReady, setSessionReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) {
        setSessionReady(false);
        return;
      }
      setSessionReady(Boolean(data.session));
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    toast.success('Password updated. Please sign in.');
    await supabase.auth.signOut();
    navigate('/dashboard/login');
  };

  return (
    <div className="min-h-screen admin-auth-bg">
      <div className="relative mx-auto max-w-md px-6 py-16">
        <Reveal>
          <div className="card admin-auth-card p-8">
            <div className="flex flex-col items-center text-center">
              <img
                src="/rise-and-shine-logo-512.png"
                alt="Rise & Shine Housekeeping logo"
                className="h-12 w-12 rounded-full border border-slate-200 bg-white object-contain shadow-sm"
              />
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Owner Portal</p>
              <h1 className="mt-2 font-display text-3xl text-ink">Reset password</h1>
              <p className="mt-2 text-sm text-slate-600">Create a new password to access the owner dashboard.</p>
            </div>

            {sessionReady === false ? (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                This reset link is missing or expired. Please request a new password reset from the login page.
                <div className="mt-4">
                  <button type="button" className="button w-full" onClick={() => navigate('/dashboard/login')}>
                    Back to login
                  </button>
                </div>
              </div>
            ) : null}

            {sessionReady !== false ? (
              <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label className="label">New password</label>
                  <div className="group relative">
                    <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 group-focus-within:text-brand-700 group-focus-within:translate-x-0.5 group-focus-within:scale-110">
                      <FontAwesomeIcon icon={faLock} className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <input
                      className="input admin-auth-input admin-auth-input-password focus:ring-0 focus-visible:ring-0 focus-visible:outline-none"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-slate-500 transition hover:bg-slate-50 hover:text-brand-700 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200/70"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <FontAwesomeIcon
                        icon={showPassword ? faEyeSlash : faEye}
                        className={`h-4 w-4 transition-transform duration-200 ${showPassword ? 'rotate-6 scale-[1.03]' : 'rotate-0 scale-100'}`}
                        aria-hidden="true"
                      />
                    </button>
                    <div className="pointer-events-none absolute inset-0 rounded-xl ring-0 ring-brand-200/70 transition group-focus-within:ring-4 group-focus-within:ring-brand-200/70" />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">Use at least 8 characters.</p>
                </div>

                <div>
                  <label className="label">Confirm new password</label>
                  <div className="group relative">
                    <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 group-focus-within:text-brand-700 group-focus-within:translate-x-0.5 group-focus-within:scale-110">
                      <FontAwesomeIcon icon={faLock} className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <input
                      className="input admin-auth-input focus:ring-0 focus-visible:ring-0 focus-visible:outline-none"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      required
                      autoComplete="new-password"
                    />
                    <div className="pointer-events-none absolute inset-0 rounded-xl ring-0 ring-brand-200/70 transition group-focus-within:ring-4 group-focus-within:ring-brand-200/70" />
                  </div>
                </div>

                <button className="button w-full" type="submit" disabled={loading || sessionReady === null}>
                  {loading ? 'Updating...' : 'Update password'}
                </button>
              </form>
            ) : null}
          </div>
        </Reveal>
      </div>
    </div>
  );
};

