import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import AuthShell from '@/components/AuthShell';
import { useAuth } from '@/contexts/AuthContext';
import { startGoogleSignIn } from '@/lib/googleAuth';

const fieldClasses =
  'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2';

const labelClasses = 'mb-1.5 block text-sm font-medium text-slate-700';

const errorText = 'mt-1 text-xs font-medium text-red-600';

/** Google's four-colour mark, fixed so it never inherits text colour. */
const GoogleMark: React.FC = () => (
  <svg viewBox="0 0 18 18" className="h-[18px] w-[18px]" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
    />
    <path
      fill="#34A853"
      d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z"
    />
    <path
      fill="#FBBC05"
      d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z"
    />
    <path
      fill="#EA4335"
      d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
    />
  </svg>
);

const Auth: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [googleError, setGoogleError] = useState('');
  const [googleBusy, setGoogleBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'dealer' ? '/dealer' : '/marketplace', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleGoogle = async () => {
    setFormError('');
    setGoogleError('');
    setGoogleBusy(true);

    const result = await startGoogleSignIn();
    if (result.error) {
      setGoogleError(result.error);
      setGoogleBusy(false);
    }
    // On success the page navigates to Google, so the button stays in its busy state.
  };

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');

    const nextErrors: Record<string, string> = {};
    if (!loginEmail.trim()) nextErrors.email = 'Email is required';
    if (!loginPassword) nextErrors.password = 'Password is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const result = login(loginEmail.trim().toLowerCase(), loginPassword);
    if (!result.success) {
      setFormError(result.error || 'Could not sign in. Check your details and try again.');
    }
  };

  return (
    <AuthShell
      title="Log in to MATLYNX"
      subtitle="Continue with Google, or use the email and password registered on this device."
      footer={
        <>
          New to MATLYNX?{' '}
          <Link to="/register" className="font-semibold text-blue-700 hover:underline">
            Register
          </Link>
        </>
      }
    >
      {formError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
        >
          {formError}
        </div>
      )}

      <div className="mt-5 space-y-4">
        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleBusy}
          className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-wait disabled:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <GoogleMark />
          {googleBusy ? 'Opening Google…' : 'Continue with Google'}
        </button>

        {googleError && (
          <div
            role="alert"
            className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800"
          >
            {googleError}
          </div>
        )}

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium text-slate-500">or use email</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleLogin} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className={labelClasses}>
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={loginEmail}
              onChange={(event) => setLoginEmail(event.target.value)}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              className={fieldClasses}
            />
            {errors.email && <p className={errorText}>{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className={labelClasses}>
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                placeholder="Enter your password"
                aria-invalid={Boolean(errors.password)}
                className={`${fieldClasses} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className={errorText}>{errors.password}</p>}
            <div className="mt-2 text-right">
              <Link to="/forgot-password" className="text-xs font-semibold text-blue-700 hover:underline">
                Forgot password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            className="h-11 w-full rounded-lg bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Log In
          </button>
        </form>
      </div>
    </AuthShell>
  );
};

export default Auth;
