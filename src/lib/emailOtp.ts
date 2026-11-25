import { getSupabaseClient, isSupabaseConfigured, SUPABASE_SETUP_HINT } from '@/lib/supabaseClient';

const NOT_CONFIGURED = `Email verification is not set up on this build. ${SUPABASE_SETUP_HINT}`;

export { isSupabaseConfigured };

/**
 * Sends the six-digit code Supabase emails for sign-up. The Gmail app password
 * belongs in Supabase → Authentication → SMTP, never in this bundle.
 */
export async function sendEmailOtp(email: string, fullName: string): Promise<{ error?: string }> {
  const supabase = await getSupabaseClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      data: { full_name: fullName },
    },
  });

  return error ? { error: error.message } : {};
}

export async function verifyEmailOtp(email: string, token: string): Promise<{ error?: string }> {
  const supabase = await getSupabaseClient();
  if (!supabase) return { error: NOT_CONFIGURED };

  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
  if (error) return { error: error.message };

  // MATLYNX keeps its own session; drop Supabase's so it cannot leak into Google sign-in.
  await supabase.auth.signOut();
  return {};
}
