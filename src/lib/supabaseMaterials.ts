import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabaseClient';
import type { Material } from '@/types';
import { INITIAL_SAMPLE_MATERIALS } from '@/lib/initialMaterials';

interface SupabaseMaterialRow {
  id: string;
  name: string;
  brand?: string | null;
  category?: string | null;
  price: number;
  quantity: number;
  unit: string;
  description?: string | null;
  image_url?: string | null;
  image_urls?: string[] | null;
  dealer_email: string;
  dealer_name: string;
  dealer_phone: string;
  dealer_whatsapp?: string | null;
  dealer_city?: string | null;
  dealer_area?: string | null;
  dealer_shop_name?: string | null;
  distance_km?: string | null;
  is_active: boolean;
  price_updated_at?: string | null;
  price_valid_until?: string | null;
  created_at: string;
  updated_at: string;
}

export function mapRowToMaterial(row: SupabaseMaterialRow): Material {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand || undefined,
    category: row.category || undefined,
    price: Number(row.price),
    quantity: Number(row.quantity),
    unit: row.unit as Material['unit'],
    description: row.description || '',
    imageUrl: row.image_url || undefined,
    imageUrls: row.image_urls || undefined,
    dealerEmail: row.dealer_email,
    dealerName: row.dealer_name,
    dealerPhone: row.dealer_phone,
    dealerWhatsapp: row.dealer_whatsapp || undefined,
    dealerCity: row.dealer_city || undefined,
    dealerArea: row.dealer_area || undefined,
    dealerShopName: row.dealer_shop_name || undefined,
    distanceKm: row.distance_km || undefined,
    isActive: Boolean(row.is_active),
    priceUpdatedAt: row.price_updated_at || row.updated_at,
    priceValidUntil: row.price_valid_until || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapMaterialToRow(mat: Material): SupabaseMaterialRow {
  return {
    id: mat.id,
    name: mat.name,
    brand: mat.brand || null,
    category: mat.category || null,
    price: Number(mat.price),
    quantity: Number(mat.quantity),
    unit: mat.unit,
    description: mat.description || null,
    image_url: mat.imageUrl || null,
    image_urls: mat.imageUrls || null,
    dealer_email: mat.dealerEmail,
    dealer_name: mat.dealerName,
    dealer_phone: mat.dealerPhone,
    dealer_whatsapp: mat.dealerWhatsapp || null,
    dealer_city: mat.dealerCity || null,
    dealer_area: mat.dealerArea || null,
    dealer_shop_name: mat.dealerShopName || null,
    distance_km: mat.distanceKm ? String(mat.distanceKm) : null,
    is_active: mat.isActive,
    price_updated_at: mat.priceUpdatedAt,
    price_valid_until: mat.priceValidUntil || null,
    created_at: mat.createdAt,
    updated_at: mat.updatedAt,
  };
}

/**
 * Fetch all materials from Supabase `materials` table.
 * If Supabase is not configured or table has not been created yet (PGRST205),
 * returns null so the caller can safely fall back to local storage.
 */
export async function fetchMaterialsFromSupabase(): Promise<Material[] | null> {
  if (!isSupabaseConfigured) return null;

  try {
    const supabase = await getSupabaseClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from('materials')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      // Table doesn't exist yet or connection issue
      if (error.code !== 'PGRST205') {
        console.warn('Supabase materials query note:', error.message);
      }
      return null;
    }

    if (data && Array.isArray(data)) {
      return data.map((row) => mapRowToMaterial(row as SupabaseMaterialRow));
    }
    return null;
  } catch (err) {
    console.warn('Supabase fetch failed, falling back to local cache:', err);
    return null;
  }
}

/**
 * Persist a material into Supabase `materials` table.
 */
export async function upsertMaterialToSupabase(material: Material): Promise<boolean> {
  if (!isSupabaseConfigured) return false;

  try {
    const supabase = await getSupabaseClient();
    if (!supabase) return false;

    const row = mapMaterialToRow(material);
    const { error } = await supabase.from('materials').upsert(row, { onConflict: 'id' });

    if (error) {
      console.warn('Supabase upsert note:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Supabase upsert error:', err);
    return false;
  }
}

/**
 * Delete a material from Supabase `materials` table.
 */
export async function deleteMaterialFromSupabase(id: string): Promise<boolean> {
  if (!isSupabaseConfigured) return false;

  try {
    const supabase = await getSupabaseClient();
    if (!supabase) return false;

    const { error } = await supabase.from('materials').delete().eq('id', id);
    if (error) {
      console.warn('Supabase delete note:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Supabase delete error:', err);
    return false;
  }
}
