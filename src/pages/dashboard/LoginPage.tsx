import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../lib/auth';
import { Reveal } from '../../components/Reveal';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faEye, faEyeSlash, faLock } from '@fortawesome/free-solid-svg-icons';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      navigate('/dashboard');
    }
  }, [session, navigate]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setInlineError(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      // Keep this friendly + consistent (don’t expose raw auth errors).
      setInlineError('Incorrect email or password. Please try again.');
      toast.error('Sign-in failed.');
      setLoading(false);
      return;
    }

    toast.success('Welcome back!');
    navigate('/dashboard');
  };

  const handleForgotPassword = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      toast.error('Enter your email first.');
      return;
    }

    setResetting(true);
    const redirectTo = `${window.location.origin}/dashboard/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, { redirectTo });
    if (error) {
      toast.error(error.message);
      setResetting(false);
      return;
    }
    toast.success('Password reset email sent.');
    setResetting(false);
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
              <h1 className="mt-2 font-display text-3xl text-ink">Owner login</h1>
              <p className="mt-2 text-sm text-slate-600">Sign in to manage bookings and approvals.</p>
            </div>

            {inlineError ? (
              <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                {inlineError}
              </div>
            ) : null}
            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="label">Email</label>
                <div className="group relative">
                  <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 group-focus-within:text-brand-700 group-focus-within:translate-x-0.5 group-focus-within:scale-110">
                    <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <input
                    className="input admin-auth-input focus:ring-0 focus-visible:ring-0 focus-visible:outline-none"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (inlineError) setInlineError(null);
                    }}
                    required
                    autoComplete="email"
                    inputMode="email"
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-xl ring-0 ring-brand-200/70 transition group-focus-within:ring-4 group-focus-within:ring-brand-200/70" />
                </div>
              </div>
              <div>
                <label className="label">Password</label>
                <div className="group relative">
                  <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 group-focus-within:text-brand-700 group-focus-within:translate-x-0.5 group-focus-within:scale-110">
                    <FontAwesomeIcon icon={faLock} className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <input
                    className="input admin-auth-input admin-auth-input-password focus:ring-0 focus-visible:ring-0 focus-visible:outline-none"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (inlineError) setInlineError(null);
                    }}
                    required
                    autoComplete="current-password"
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
                <button
                  type="button"
                  className="mt-2 inline-flex items-center justify-center text-xs font-semibold text-brand-700 underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={handleForgotPassword}
                  disabled={resetting}
                >
                  {resetting ? 'Sending reset email…' : 'Forgot password?'}
                </button>
              </div>
              <button className="button w-full" type="submit" disabled={loading}>
                {loading ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500">Access restricted to owners.</p>
          </div>
        </Reveal>
      </div>
    </div>
  );
};
