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
  category?: string | null;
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

const IMAGE_BUCKET = 'material-images';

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
  category: row.category ?? undefined,
  brand: row.brand ?? undefined,
  price: Number(row.price),
  quantity: Number(row.quantity),
  unit: row.unit as Material['unit'],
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

export const materialToRow = (m: Material): DbMaterialRow => ({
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
  distance_km: m.distanceKm ? String(m.distanceKm) : '1.5 km away',
  is_active: m.isActive,
  price_updated_at: m.priceUpdatedAt,
  price_valid_until: m.priceValidUntil ?? null,
  created_at: m.createdAt,
  updated_at: m.updatedAt,
});

/** Public URLs we already uploaded, so an edit does not re-upload the same photo. */
const uploadedUrls = new Map<string, string>();

const isDataUrl = (value: string) => value.startsWith('data:');

const slug = (value: string) => value.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');

async function uploadImage(dataUrl: string, materialId: string, index: number): Promise<string | null> {
  if (uploadedUrls.has(dataUrl)) return uploadedUrls.get(dataUrl) ?? null;

  const client = await getSupabaseClient();
  if (!client) return null;

  try {
    const blob = await (await fetch(dataUrl)).blob();
    const extension = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
    const path = `${slug(materialId)}/${index}-${Date.now()}.${extension}`;

    const { error } = await client.storage.from(IMAGE_BUCKET).upload(path, blob, {
      upsert: true,
      contentType: blob.type || 'image/jpeg',
      cacheControl: '31536000',
    });
    if (error) return null;

    const { data } = client.storage.from(IMAGE_BUCKET).getPublicUrl(path);
    if (!data?.publicUrl) return null;

    uploadedUrls.set(dataUrl, data.publicUrl);
    return data.publicUrl;
  } catch {
    return null;
  }
}

/**
 * Replaces inline base64 photos with Storage URLs where possible. Anything that
 * cannot be uploaded keeps its data URL so the listing still renders everywhere.
 */
async function prepareImages(material: Material): Promise<Map<string, string>> {
  const replacements = new Map<string, string>();
  const sources = [material.imageUrl, ...(material.imageUrls ?? [])].filter(
    (value): value is string => Boolean(value),
  );

  for (const [index, source] of sources.entries()) {
    if (!isDataUrl(source)) continue;
    const url = await uploadImage(source, material.id, index);
    if (url) replacements.set(source, url);
  }

  return replacements;
}

function applyImageReplacements(material: Material, replacements: Map<string, string>): Material {
  if (replacements.size === 0) return material;
  const swap = (value?: string) => (value && replacements.get(value)) || value;
  return {
    ...material,
    imageUrl: swap(material.imageUrl),
    imageUrls: material.imageUrls?.map((url) => swap(url) ?? url),
  };
}

const MIGRATED_KEY = 'matlynx_materials_migrated';

/**
 * Loads listings from Supabase. The cloud copy wins whenever the query succeeds,
 * even when it is empty, so a second device never silently falls back to its own
 * localStorage copy.
 *
 * On the first successful read this device uploads any listings it already had,
 * which is what recovers inventory created before the cloud tables existed.
 */
export async function fetchMaterialsFromDb(): Promise<Material[]> {
  const local = getMaterials();

  if (!isSupabaseConfigured) return local;

  try {
    const client = await getSupabaseClient();
    if (!client) return local;

    const read = () =>
      client.from('materials').select('*').order('created_at', { ascending: false });

    const first = await read();
    if (first.error) return local;

    if (!localStorage.getItem(MIGRATED_KEY) && local.length > 0) {
      await client.from('materials').upsert(local.map((material) => materialToRow(material)), {
        onConflict: 'id',
      });
      localStorage.setItem(MIGRATED_KEY, '1');

      const second = await read();
      if (!second.error) {
        const merged = (second.data ?? []).map((row) => rowToMaterial(row as DbMaterialRow));
        saveMaterials(merged);
        return merged;
      }
      return local;
    }

    const remote = (first.data ?? []).map((row) => rowToMaterial(row as DbMaterialRow));
    saveMaterials(remote);
    return remote;
  } catch {
    return local;
  }
}

export interface SyncResult {
  ok: boolean;
  error?: string;
}

export async function createMaterialInDb(material: Material): Promise<SyncResult> {
  const local = getMaterials();
  saveMaterials([material, ...local.filter((m) => m.id !== material.id)]);

  if (!isSupabaseConfigured) return { ok: false, error: 'Supabase is not configured' };

  try {
    const client = await getSupabaseClient();
    if (!client) return { ok: false, error: 'Supabase is not configured' };

    const prepared = applyImageReplacements(material, await prepareImages(material));
    if (prepared.imageUrl !== material.imageUrl || prepared.imageUrls !== material.imageUrls) {
      saveMaterials(
        getMaterials().map((item) => (item.id === prepared.id ? prepared : item)),
      );
    }

    const { error } = await client.from('materials').upsert(materialToRow(prepared), {
      onConflict: 'id',
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Could not reach Supabase' };
  }
}

export async function updateMaterialInDb(id: string, updates: Partial<Material>): Promise<SyncResult> {
  const updatedAt = new Date().toISOString();
  const next = getMaterials().map((m) => (m.id === id ? { ...m, ...updates, updatedAt } : m));
  const target = next.find((m) => m.id === id);
  if (!target) return { ok: false, error: 'Listing not found' };
  saveMaterials(next);

  if (!isSupabaseConfigured) return { ok: false, error: 'Supabase is not configured' };

  try {
    const client = await getSupabaseClient();
    if (!client) return { ok: false, error: 'Supabase is not configured' };

    const prepared = applyImageReplacements(target, await prepareImages(target));
    const { error } = await client.from('materials').upsert(materialToRow(prepared), {
      onConflict: 'id',
    });
    if (error) return { ok: false, error: error.message };

    if (prepared !== target) {
      saveMaterials(getMaterials().map((item) => (item.id === id ? prepared : item)));
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Could not reach Supabase' };
  }
}

export async function deleteMaterialFromDb(id: string): Promise<SyncResult> {
  saveMaterials(getMaterials().filter((m) => m.id !== id));

  if (!isSupabaseConfigured) return { ok: false, error: 'Supabase is not configured' };

  try {
    const client = await getSupabaseClient();
    if (!client) return { ok: false, error: 'Supabase is not configured' };
    const { error } = await client.from('materials').delete().eq('id', id);
    return error ? { ok: false, error: error.message } : { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Could not reach Supabase' };
  }
}

/** Seeds the showcase listings when the cloud and this device are both empty. */
export function ensureShowcaseMaterials(): Material[] {
  const local = getMaterials();
  if (local.length > 0) return local;
  saveMaterials(SHOWCASE_MATERIALS);
  return SHOWCASE_MATERIALS;
}
