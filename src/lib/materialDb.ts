import type { Material } from '@/types';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabaseClient';
import { SHOWCASE_MATERIALS } from '@/lib/materialsData';
import { getMaterials, saveMaterials } from '@/lib/storage';

export interface DbMaterialRow {
  id: string;
  dealer_email: string;
  dealer_name: string;
  dealer_phone: string;
  dealer_whatsapp?: string | null;
  dealer_shop_name?: string | null;
  dealer_area?: string | null;
  dealer_city?: string | null;
  dealer_availability?: string | null;
  name: string;
  category: string;
  brand?: string | null;
  price: number;
  quantity: number;
  unit: string;
  description?: string | null;
  image_url?: string | null;
  image_urls?: string[] | null;
  distance_km?: string | null;
  is_active: boolean;
  price_updated_at?: string | null;
  price_valid_until?: string | null;
  created_at: string;
  updated_at: string;
}

export const rowToMaterial = (row: DbMaterialRow): Material => ({
  id: row.id,
  dealerEmail: row.dealer_email,
  dealerName: row.dealer_name,
  dealerPhone: row.dealer_phone,
  dealerWhatsapp: row.dealer_whatsapp ?? undefined,
  dealerShopName: row.dealer_shop_name ?? undefined,
  dealerArea: row.dealer_area ?? undefined,
  dealerCity: row.dealer_city ?? undefined,
  dealerAvailability: row.dealer_availability ?? undefined,
  name: row.name,
  category: row.category,
  brand: row.brand ?? undefined,
  price: Number(row.price),
  quantity: Number(row.quantity),
  unit: row.unit as any,
  description: row.description ?? '',
  imageUrl: row.image_url ?? undefined,
  imageUrls: row.image_urls ?? (row.image_url ? [row.image_url] : []),
  distanceKm: row.distance_km ?? '1.5 km away',
  isActive: row.is_active,
  priceUpdatedAt: row.price_updated_at ?? row.updated_at,
  priceValidUntil: row.price_valid_until ?? undefined,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const materialToRow = (m: Material): Partial<DbMaterialRow> => ({
  id: m.id,
  dealer_email: m.dealerEmail,
  dealer_name: m.dealerName,
  dealer_phone: m.dealerPhone,
  dealer_whatsapp: m.dealerWhatsapp ?? null,
  dealer_shop_name: m.dealerShopName ?? null,
  dealer_area: m.dealerArea ?? null,
  dealer_city: m.dealerCity ?? null,
  dealer_availability: m.dealerAvailability ?? null,
  name: m.name,
  category: m.category ?? 'Other construction materials',
  brand: m.brand ?? null,
  price: m.price,
  quantity: m.quantity,
  unit: m.unit,
  description: m.description,
  image_url: m.imageUrl ?? null,
  image_urls: m.imageUrls ?? (m.imageUrl ? [m.imageUrl] : null),
  distance_km: m.distanceKm ?? '1.5 km away',
  is_active: m.isActive,
  price_updated_at: m.priceUpdatedAt,
  price_valid_until: m.priceValidUntil ?? null,
  created_at: m.createdAt,
  updated_at: m.updatedAt,
});

/**
 * Loads materials from Supabase Database if available.
 * If Supabase is not reachable, the table isn't created yet, or returns 0 rows,
 * falls back to local storage and showcase materials.
 */
export async function fetchMaterialsFromDb(): Promise<Material[]> {
  if (isSupabaseConfigured) {
    try {
      const client = await getSupabaseClient();
      if (client) {
        const { data, error } = await client
          .from('materials')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          const list = data.map(rowToMaterial);
          // Sync to local cache
          saveMaterials(list);
          return list;
        }
      }
    } catch {
      // Supabase table or network issue; safely fall back to local storage
    }
  }

  // Fallback to localStorage or pre-seeded materials
  const localList = getMaterials();
  if (localList && localList.length > 0) {
    return localList;
  }

  // Seed showcase materials locally
  saveMaterials(SHOWCASE_MATERIALS);
  return SHOWCASE_MATERIALS;
}

/**
 * Creates or inserts a new material in Supabase DB and local storage.
 */
export async function createMaterialInDb(material: Material): Promise<void> {
  // Update local storage first for instant feedback
  const list = getMaterials();
  const next = [material, ...list.filter((m) => m.id !== material.id)];
  saveMaterials(next);

  if (isSupabaseConfigured) {
    try {
      const client = await getSupabaseClient();
      if (client) {
        const row = materialToRow(material);
        await client.from('materials').upsert(row);
      }
    } catch (err) {
      console.warn('Could not sync material creation to Supabase:', err);
    }
  }
}

/**
 * Updates a material in Supabase DB and local storage.
 */
export async function updateMaterialInDb(id: string, updates: Partial<Material>): Promise<void> {
  const list = getMaterials();
  const next = list.map((m) => (m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m));
  saveMaterials(next);

  if (isSupabaseConfigured) {
    try {
      const client = await getSupabaseClient();
      if (client) {
        const updated = next.find((m) => m.id === id);
        if (updated) {
          const row = materialToRow(updated);
          await client.from('materials').update(row).eq('id', id);
        }
      }
    } catch (err) {
      console.warn('Could not sync material update to Supabase:', err);
    }
  }
}

/**
 * Deletes a material from Supabase DB and local storage.
 */
export async function deleteMaterialFromDb(id: string): Promise<void> {
  const list = getMaterials();
  const next = list.filter((m) => m.id !== id);
  saveMaterials(next);

  if (isSupabaseConfigured) {
    try {
      const client = await getSupabaseClient();
      if (client) {
        await client.from('materials').delete().eq('id', id);
      }
    } catch (err) {
      console.warn('Could not sync material deletion to Supabase:', err);
    }
  }
}
