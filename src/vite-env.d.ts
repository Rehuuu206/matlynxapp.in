/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional: Supabase project URL used for Google sign-in. */
  readonly VITE_SUPABASE_URL?: string;
  /** Optional: Supabase anon/public key used for Google sign-in. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
