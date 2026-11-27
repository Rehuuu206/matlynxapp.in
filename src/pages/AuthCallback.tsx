import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Brand from '@/components/Brand';
import { useAuth } from '@/contexts/AuthContext';
import { readGoogleSession, saveGoogleIdentity } from '@/lib/googleAuth';
import { findUserByEmail, registerUser } from '@/lib/storage';
import { fetchRemoteAccount } from '@/lib/profilesDb';
import { saveProfile } from '@/lib/profileStorage';

/**
 * Landing point for the Google redirect. Existing accounts are signed straight in;
 * new ones are handed to the details form on /register.
 */
const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithGoogle } = useAuth();
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    void readGoogleSession().then(async ({ identity, error: sessionError }) => {
      if (!identity) {
        setError(sessionError ?? 'Google did not return a session.');
        return;
      }

      saveGoogleIdentity(identity);
      const existing = findUserByEmail(identity.email);

      if (existing) {
        const result = loginWithGoogle(identity.email);
        if (!result.success) {
          setError(result.error ?? 'Could not sign in with this Google account.');
          return;
        }
        navigate(existing.role === 'dealer' ? '/dealer' : '/marketplace', { replace: true });
        return;
      }

      // A new device knows nothing about this account. Pull it from the cloud,
      // so signing in with Google works anywhere without signing up again.
      const remote = await fetchRemoteAccount(identity.email);
      if (remote) {
        registerUser({ ...remote.user, authProvider: 'google' });
        if (remote.profile) saveProfile(remote.profile);

        const result = loginWithGoogle(remote.user.email);
        if (!result.success) {
          setError(result.error ?? 'Could not sign in with this Google account.');
          return;
        }
        navigate(remote.user.role === 'dealer' ? '/dealer' : '/marketplace', { replace: true });
        return;
      }

      navigate('/register?complete=1', { replace: true });
    });
  }, [loginWithGoogle, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <Link
        to="/"
        className="mb-6 flex flex-col items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
      >
        <Brand markClassName="h-9 w-9" wordmarkClassName="text-xl" />
        <span className="mt-2 text-sm text-slate-600">Construction Materials Marketplace</span>
      </Link>

      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
        {error ? (
          <>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Google sign-in did not finish</h1>
            <p
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
            <Link
              to="/login"
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-lg bg-stone-900 text-sm font-semibold text-white hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
            >
              Back to login
            </Link>
          </>
        ) : (
          <>
            <div
              className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-stone-900"
              aria-hidden="true"
            />
            <p role="status" className="mt-4 text-sm text-slate-600">
              Completing sign-inâ€¦
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default AuthCallback;
