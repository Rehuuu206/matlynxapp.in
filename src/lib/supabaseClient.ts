import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase project settings. Paste the values into `.env.local` (git-ignored);
 * see `.env.example` for the exact keys.
 */
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const SUPABASE_SETUP_HINT =
  'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local, then restart the dev server.';

let clientPromise: Promise<SupabaseClient | null> | null = null;

/**
 * Loaded on demand so the Supabase client stays out of the first paint bundle;
 * only sign-in and the callback route need it.
 */
export const getSupabaseClient = (): Promise<SupabaseClient | null> => {
  if (!isSupabaseConfigured) return Promise.resolve(null);
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { detectSessionInUrl: true, persistSession: true },
      }),
    );
  }
  return clientPromise;
};
