import { getSupabaseClient, SUPABASE_SETUP_HINT } from '@/lib/supabaseClient';

const CALLBACK_PATH = '/auth/callback';

const NOT_CONFIGURED = `Google sign-in is not set up on this build. ${SUPABASE_SETUP_HINT}`;

export interface GoogleIdentity {
  email: string;
  name: string;
}

const PENDING_KEY = 'matlynx_google_pending';

/** Holds the verified Google identity between the callback redirect and the details form. */
export function saveGoogleIdentity(identity: GoogleIdentity): void {
  localStorage.setItem(PENDING_KEY, JSON.stringify(identity));
}

export function readGoogleIdentity(): GoogleIdentity | null {
  const raw = localStorage.getItem(PENDING_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<GoogleIdentity>;
    if (!parsed.email) return null;
    return { email: parsed.email.toLowerCase(), name: parsed.name ?? '' };
  } catch {
    return null;
  }
}

export function clearGoogleIdentity(): void {
  localStorage.removeItem(PENDING_KEY);
}

/** Leaves the app for Google's consent screen. Resolves only when it cannot start. */
export async function startGoogleSignIn(): Promise<{ error?: string }> {
  const supabase = await getSupabaseClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}${CALLBACK_PATH}`,
      queryParams: { prompt: 'select_account' },
    },
  });

  return error ? { error: error.message } : {};
}

/** Reads the session Supabase puts on the callback URL, or the reason it was refused. */
export async function readGoogleSession(): Promise<{ identity?: GoogleIdentity; error?: string }> {
  const supabase = await getSupabaseClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  // A refused consent comes back as error_description before any session exists.
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);
  const providerError = hash.get('error_description') || query.get('error_description');
  if (providerError) return { error: providerError };

  // 1. If tokens are in the hash fragment (implicit flow), set the session explicitly
  const accessToken = hash.get('access_token');
  const refreshToken = hash.get('refresh_token');
  if (accessToken && refreshToken) {
    const { error: setErr } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (setErr) {
      console.warn('Failed to set Supabase session from hash:', setErr);
    }
  }

  // 2. If an auth code is present in the query params (PKCE flow), exchange it
  const code = query.get('code');
  if (code) {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError) return { error: exchangeError.message };
  }

  const { data, error } = await supabase.auth.getSession();
  if (error) return { error: error.message };

  let googleUser = data.session?.user;

  // Fallback: If session isn't immediately populated in memory, verify user using access token
  if (!googleUser && accessToken) {
    const { data: userData } = await supabase.auth.getUser(accessToken);
    if (userData?.user) {
      googleUser = userData.user;
    }
  }

  if (!googleUser) return { error: 'Google did not return a session. Try signing in again.' };

  // A leftover email-OTP session must never be mistaken for a Google one.
  const appMetadata = (googleUser.app_metadata ?? {}) as { provider?: string };
  if (appMetadata.provider && appMetadata.provider !== 'google') {
    return { error: 'That session is not a Google sign-in. Try again.' };
  }

  const email = googleUser.email?.trim().toLowerCase();
  if (!email) return { error: 'Google did not share an email address with MATLYNX.' };

  const metadata = (googleUser.user_metadata ?? {}) as { full_name?: string; name?: string };

  return {
    identity: { email, name: (metadata.full_name || metadata.name || '').trim() },
  };
}
