import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, HardHat, Store } from 'lucide-react';
import Brand from '@/components/Brand';
import SearchSelect from '@/components/SearchSelect';
import { useAuth } from '@/contexts/AuthContext';
import { CITY_SUGGESTIONS, canonicalCity } from '@/lib/places';
import { User, UserRole } from '@/types';
import { isValidPhone } from '@/types/profile';

interface AuthProps {
  mode: 'login' | 'register';
}

const fieldClasses =
  'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2';

const labelClasses = 'mb-1.5 block text-sm font-medium text-slate-700';

const errorText = 'mt-1 text-xs font-medium text-red-600';

const onlyDigits = (value: string) => value.replace(/\D/g, '').slice(0, 10);

const Auth: React.FC<AuthProps> = ({ mode }) => {
  const navigate = useNavigate();
  const { isAuthenticated, user, login, register } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [role, setRole] = useState<UserRole>('contractor');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'dealer' ? '/dealer' : '/marketplace', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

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

  const handleRegister = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');

    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required';
    if (!phone || !isValidPhone(phone)) nextErrors.phone = 'Enter a valid 10-digit phone number';
    if (!email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!city.trim()) {
      nextErrors.city = 'City is required';
    } else if (!canonicalCity(city)) {
      nextErrors.city = 'Pick a city from the list';
    }
    if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters';
    if (confirmPassword !== password) nextErrors.confirmPassword = 'Passwords do not match';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const newUser: User = {
      name: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: `+91${phone}`,
      whatsapp: `+91${phone}`,
      area: canonicalCity(city) ?? city.trim(),
      password,
      role,
      createdAt: new Date().toISOString(),
    };

    const result = register(newUser);
    if (!result.success) {
      setFormError(result.error || 'Could not create the account.');
    }
  };

  const roleCardClasses = (value: UserRole) =>
    `flex h-auto flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
      role === value
        ? 'border-2 border-blue-700 bg-blue-50 text-blue-900'
        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300'
    }`;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <Link
        to="/"
        className="mb-6 flex flex-col items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
      >
        <Brand markClassName="h-9 w-9" wordmarkClassName="text-xl" />
        <span className="mt-2 text-sm text-slate-600">Construction Materials Marketplace</span>
      </Link>

      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          {mode === 'login' ? 'Log in to MATLYNX' : 'Create your account'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {mode === 'login'
            ? 'Use the email and password registered on this device.'
            : 'Choose how you use MATLYNX, then add your contact details.'}
        </p>

        {formError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
          >
            {formError}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="mt-5 space-y-4" noValidate>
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
        ) : (
          <form onSubmit={handleRegister} className="mt-5 space-y-4" noValidate>
            <fieldset>
              <legend className={labelClasses}>I am a…</legend>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('contractor')}
                  aria-pressed={role === 'contractor'}
                  className={roleCardClasses('contractor')}
                >
                  <HardHat className="h-4 w-4" aria-hidden="true" />
                  <span className="text-sm font-semibold">Contractor</span>
                  <span className="text-[11px] leading-snug opacity-80">Buying materials for projects</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('dealer')}
                  aria-pressed={role === 'dealer'}
                  className={roleCardClasses('dealer')}
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  <span className="text-sm font-semibold">Dealer</span>
                  <span className="text-[11px] leading-snug opacity-80">Selling materials from my shop</span>
                </button>
              </div>
            </fieldset>

            <div>
              <label htmlFor="reg-name" className={labelClasses}>
                Full Name
              </label>
              <input
                id="reg-name"
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="e.g. Ramesh Patil"
                aria-invalid={Boolean(errors.fullName)}
                className={fieldClasses}
              />
              {errors.fullName && <p className={errorText}>{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="reg-phone" className={labelClasses}>
                Phone Number
              </label>
              <div className="flex h-11 overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2">
                <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-600">
                  +91
                </span>
                <input
                  id="reg-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={phone}
                  onChange={(event) => setPhone(onlyDigits(event.target.value))}
                  placeholder="98765 43210"
                  aria-invalid={Boolean(errors.phone)}
                  className="h-full w-full px-3 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              {errors.phone && <p className={errorText}>{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="reg-email" className={labelClasses}>
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className={fieldClasses}
              />
              {errors.email && <p className={errorText}>{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="reg-city" className={labelClasses}>
                City
              </label>
              <SearchSelect
                id="reg-city"
                value={city}
                onChange={(value) => {
                  setCity(value);
                  setErrors((current) => ({ ...current, city: '' }));
                }}
                options={CITY_SUGGESTIONS}
                placeholder="Start typing, e.g. Pune"
                emptyText="No city in the list"
                invalid={Boolean(errors.city)}
                aria-label="City"
              />
              {errors.city && <p className={errorText}>{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="reg-password" className={labelClasses}>
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimum 6 characters"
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
            </div>

            <div>
              <label htmlFor="reg-confirm-password" className={labelClasses}>
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter your password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className={`${fieldClasses} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className={errorText}>{errors.confirmPassword}</p>}
            </div>

            <button
              type="submit"
              className="h-11 w-full rounded-lg bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Register
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-sm text-slate-600">
          {mode === 'login' ? (
            <>
              New to MATLYNX?{' '}
              <Link to="/register" className="font-semibold text-blue-700 hover:underline">
                Register
              </Link>
            </>
          ) : (
            <>
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-blue-700 hover:underline">
                Log In
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
};

export default Auth;
