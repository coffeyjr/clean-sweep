import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../lib/auth';
import { Reveal } from '../../components/Reveal';

const EnvelopeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M3 4a2 2 0 0 0-2 2v1.161l8.441 4.221a1.25 1.25 0 0 0 1.118 0L19 7.162V6a2 2 0 0 0-2-2H3Z" />
    <path d="m19 8.839-7.77 3.885a2.75 2.75 0 0 1-2.46 0L1 8.839V14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.839Z" />
  </svg>
);

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" />
  </svg>
);

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
    <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
  </svg>
);

const EyeSlashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path fillRule="evenodd" d="M3.28 2.22a.75.75 0 0 0-1.06 1.06l14.5 14.5a.75.75 0 1 0 1.06-1.06l-1.745-1.745a10.029 10.029 0 0 0 3.3-4.38 1.651 1.651 0 0 0 0-1.185A10.004 10.004 0 0 0 9.999 3a9.956 9.956 0 0 0-4.744 1.194L3.28 2.22ZM7.752 6.69l1.092 1.092a2.5 2.5 0 0 1 3.374 3.373l1.091 1.092a4 4 0 0 0-5.557-5.557Z" clipRule="evenodd" />
    <path d="m10.748 13.93 2.523 2.523a9.987 9.987 0 0 1-3.27.547c-4.258 0-7.894-2.66-9.337-6.41a1.651 1.651 0 0 1 0-1.186A10.007 10.007 0 0 1 2.839 6.02L6.07 9.252a4 4 0 0 0 4.678 4.678Z" />
  </svg>
);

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
              <div
                id="login-error"
                role="alert"
                className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                {inlineError}
              </div>
            ) : null}

            <form className="mt-6 space-y-4" onSubmit={handleSubmit} aria-describedby={inlineError ? 'login-error' : undefined}>
              <div>
                <label htmlFor="login-email" className="label">Email</label>
                <div className="group relative">
                  <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 group-focus-within:text-brand-700 group-focus-within:translate-x-0.5 group-focus-within:scale-110">
                    <EnvelopeIcon />
                  </div>
                  <input
                    id="login-email"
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
                <label htmlFor="login-password" className="label">Password</label>
                <div className="group relative">
                  <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 group-focus-within:text-brand-700 group-focus-within:translate-x-0.5 group-focus-within:scale-110">
                    <LockIcon />
                  </div>
                  <input
                    id="login-password"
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
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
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
                    <span>Signing in...</span>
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
