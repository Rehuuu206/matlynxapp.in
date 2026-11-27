import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Brand from '@/components/Brand';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <Link
        to="/"
        className="mb-6 flex flex-col items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
      >
        <Brand markClassName="h-9 w-9" wordmarkClassName="text-xl" />
        <span className="mt-2 text-sm text-slate-600">Construction Materials Marketplace</span>
      </Link>

      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Reset your password</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter the email you registered with to check reset options.
        </p>

        {submitted ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
              <p className="font-semibold">Automated reset is not available on this build.</p>
              <p className="mt-1">
                MATLYNX accounts on this deployment are stored on the device where they were
                created. There is no email or OTP service to verify ownership of{' '}
                <span className="font-medium">{email.trim()}</span>.
              </p>
              <p className="mt-1">
                Use the password you set at registration, or create a new account with a different
                email. Contact your MATLYNX administrator if you need the device data cleared.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link
                to="/login"
                className="flex h-11 items-center justify-center rounded-lg bg-stone-900 text-sm font-semibold text-white hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
              >
                Back to Log In
              </Link>
              <Link
                to="/register"
                className="flex h-11 items-center justify-center rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
              >
                Register
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="reset-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                aria-invalid={Boolean(error)}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
              />
              {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
            </div>

            <button
              type="submit"
              className="h-11 w-full rounded-lg bg-stone-900 text-sm font-semibold text-white hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
            >
              Continue
            </button>

            <p className="text-center text-sm">
              <Link to="/login" className="font-semibold text-stone-900 hover:underline">
                Back to Log In
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
