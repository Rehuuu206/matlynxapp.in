import type { User, UserRole } from '@/types';
import type { Profile } from '@/types/profile';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabaseClient';

interface ProfileRow {
  email: string;
  role: UserRole;
  name: string;
  phone: string | null;
  whatsapp: string | null;
  area: string | null;
  availability: string | null;
  auth_provider: string | null;
  email_verified_at: string | null;
  profile: Profile | null;
  created_at: string;
  updated_at: string;
}

export interface RemoteAccount {
  user: User;
  profile: Profile | null;
}

const normalize = (email: string) => email.trim().toLowerCase();

/**
 * Mirrors the account (never the password) and, when supplied, the shop profile
 * into Supabase. Passwords stay on the device that created them.
 */
export async function syncProfileToCloud(user: User, profile?: Profile | null): Promise<boolean> {
  if (!isSupabaseConfigured) return false;

  try {
    const client = await getSupabaseClient();
    if (!client) return false;

    const row: Record<string, unknown> = {
      email: normalize(user.email),
      role: user.role,
      name: user.name,
      phone: user.phone || null,
      whatsapp: user.whatsapp || null,
      area: user.area || null,
      availability: user.availability || null,
      auth_provider: user.authProvider ?? 'local',
      email_verified_at: user.emailVerifiedAt ?? null,
      updated_at: new Date().toISOString(),
    };
    if (profile !== undefined) row.profile = profile;

    const { error } = await client.from('profiles').upsert(row, { onConflict: 'email' });
    return !error;
  } catch {
    return false;
  }
}

export async function fetchRemoteAccount(email: string): Promise<RemoteAccount | null> {
  if (!isSupabaseConfigured) return null;

  try {
    const client = await getSupabaseClient();
    if (!client) return null;

    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('email', normalize(email))
      .maybeSingle<ProfileRow>();

    if (error || !data) return null;

    const user: User = {
      name: data.name || data.profile?.fullName || '',
      email: data.email,
      password: '',
      phone: data.phone || data.profile?.phone || '',
      whatsapp: data.whatsapp || data.profile?.whatsapp || undefined,
      area: data.area || data.profile?.address?.city || undefined,
      availability: data.availability || undefined,
      role: data.role,
      createdAt: data.created_at,
      authProvider: data.auth_provider === 'google' ? 'google' : 'local',
      emailVerifiedAt: data.email_verified_at ?? undefined,
    };

    return { user, profile: data.profile ?? null };
  } catch {
    return null;
  }
}

export async function fetchRemoteShopProfile(email: string): Promise<Profile | null> {
  const account = await fetchRemoteAccount(email);
  return account?.profile ?? null;
}
