import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import AuthLayout, {
  AuthDivider,
  authErrorText,
  authField,
  authGoogleButton,
  authIconButton,
  authLabel,
  authPrimaryButton,
} from '@/components/AuthLayout';
import { useAuth } from '@/contexts/AuthContext';
import { startGoogleSignIn } from '@/lib/googleAuth';
import { syncProfileToCloud } from '@/lib/profilesDb';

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
      return;
    }
    if (result.user) void syncProfileToCloud(result.user);
  };

  return (
    <AuthLayout mode="login">
      <h1 className="ma-title">Welcome back.</h1>
      <p className="ma-subtitle">Your materials, inquiries and connections.<br />All in one place.</p>

      {formError && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-[#fecaca] bg-[#fff1f2] p-3 text-sm font-medium text-[#b91c1c]"
        >
          {formError}
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogle}
        disabled={googleBusy}
        className={`mt-8 ${authGoogleButton}`}
      >
        <GoogleMark />
        {googleBusy ? 'Opening Google…' : 'Continue with Google'}
      </button>

      {googleError && (
        <div role="alert" className="mt-3 rounded-lg border border-[#fde68a] bg-[#fffbeb] p-3 text-xs leading-relaxed text-[#92400e]">
          {googleError}
        </div>
      )}

      <AuthDivider />

      <form onSubmit={handleLogin} className="space-y-5" noValidate>
        <div>
          <label htmlFor="login-email" className={authLabel}>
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
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            className={authField}
          />
          {errors.email && <p id="login-email-error" className={authErrorText}>{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="login-password" className={authLabel}>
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
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              className={`${authField} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className={authIconButton}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {errors.password && <p id="login-password-error" className={authErrorText}>{errors.password}</p>}
          <div className="mt-2 text-right">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-[#374151] hover:text-[#111c2e] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <button type="submit" className={authPrimaryButton}>
          Log In
        </button>
      </form>

      <p className="ma-footnote">
        New to MATLYNX?{' '}
        <Link to="/register" className="font-semibold text-[#111c2e] hover:underline">
          Register
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Auth;
