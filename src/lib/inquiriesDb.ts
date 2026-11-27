import type { Inquiry, InquiryStatus } from '@/types';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabaseClient';
import { getInquiries, saveInquiries } from '@/lib/inquiryStorage';

interface InquiryRow {
  id: string;
  receipt_id: string;
  material_id: string;
  item: Inquiry['item'];
  estimated_total: number;
  contractor_email: string;
  contractor_name: string;
  contractor_phone: string;
  dealer_email: string;
  dealer_name: string;
  dealer_shop_name: string | null;
  dealer_phone: string | null;
  dealer_whatsapp: string | null;
  dealer_address: string | null;
  dealer_city: string | null;
  dealer_pincode: string | null;
  status: InquiryStatus;
  confirmed_at: string | null;
  created_at: string;
}

const rowToInquiry = (row: InquiryRow): Inquiry => ({
  id: row.id,
  receiptId: row.receipt_id,
  materialId: row.material_id,
  item: row.item,
  estimatedTotal: Number(row.estimated_total),
  contractorEmail: row.contractor_email,
  contractorName: row.contractor_name,
  contractorPhone: row.contractor_phone,
  dealerEmail: row.dealer_email,
  dealerName: row.dealer_name,
  dealerShopName: row.dealer_shop_name ?? undefined,
  dealerPhone: row.dealer_phone ?? '',
  dealerWhatsapp: row.dealer_whatsapp ?? undefined,
  dealerAddress: row.dealer_address ?? undefined,
  dealerCity: row.dealer_city ?? undefined,
  dealerPincode: row.dealer_pincode ?? undefined,
  status: row.status,
  confirmedAt: row.confirmed_at ?? undefined,
  createdAt: row.created_at,
});

const inquiryToRow = (inquiry: Inquiry) => ({
  id: inquiry.id,
  receipt_id: inquiry.receiptId,
  material_id: inquiry.materialId,
  item: inquiry.item,
  estimated_total: inquiry.estimatedTotal,
  contractor_email: inquiry.contractorEmail,
  contractor_name: inquiry.contractorName,
  contractor_phone: inquiry.contractorPhone,
  dealer_email: inquiry.dealerEmail,
  dealer_name: inquiry.dealerName,
  dealer_shop_name: inquiry.dealerShopName ?? null,
  dealer_phone: inquiry.dealerPhone ?? null,
  dealer_whatsapp: inquiry.dealerWhatsapp ?? null,
  dealer_address: inquiry.dealerAddress ?? null,
  dealer_city: inquiry.dealerCity ?? null,
  dealer_pincode: inquiry.dealerPincode ?? null,
  status: inquiry.status ?? 'open',
  confirmed_at: inquiry.confirmedAt ?? null,
  created_at: inquiry.createdAt,
});

const normalize = (value?: string) => (value ?? '').trim().toLowerCase();

/** Merges cloud rows into the local cache, cloud entries winning on conflicts. */
function cacheInquiries(rows: Inquiry[]): void {
  const local = getInquiries();
  const byId = new Map(local.map((inquiry) => [inquiry.id, inquiry]));
  rows.forEach((inquiry) => byId.set(inquiry.id, inquiry));
  saveInquiries(
    Array.from(byId.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
  );
}

const MIGRATED_KEY = 'matlynx_inquiries_migrated';

/**
 * Inquiries that involve this email, from Supabase. Falls back to the device
 * cache when the cloud is unreachable so the page still renders offline.
 *
 * The first successful call also uploads receipts that only exist on this
 * device, which recovers anything created before the cloud tables existed.
 */
export async function fetchInquiriesFor(email: string): Promise<Inquiry[]> {
  const local = getInquiries().filter(
    (inquiry) =>
      normalize(inquiry.contractorEmail) === normalize(email) ||
      normalize(inquiry.dealerEmail) === normalize(email),
  );

  if (!isSupabaseConfigured) return local;

  try {
    const client = await getSupabaseClient();
    if (!client) return local;

    const read = () =>
      client
        .from('inquiries')
        .select('*')
        .or(`contractor_email.eq.${normalize(email)},dealer_email.eq.${normalize(email)}`)
        .order('created_at', { ascending: false });

    const first = await read();
    if (first.error) return local;

    const cached = getInquiries();
    if (!localStorage.getItem(MIGRATED_KEY) && cached.length > 0) {
      await client.from('inquiries').upsert(cached.map(inquiryToRow), { onConflict: 'id' });
      localStorage.setItem(MIGRATED_KEY, '1');

      const second = await read();
      if (!second.error) {
        const rows = (second.data ?? []).map((row) => rowToInquiry(row as InquiryRow));
        cacheInquiries(rows);
        return rows;
      }
    }

    const rows = (first.data ?? []).map((row) => rowToInquiry(row as InquiryRow));
    cacheInquiries(rows);
    return rows;
  } catch {
    return local;
  }
}

export async function fetchInquiryById(id: string): Promise<Inquiry | null> {
  const cached = getInquiries().find((inquiry) => inquiry.id === id);
  if (cached) return cached;

  if (!isSupabaseConfigured) return null;

  try {
    const client = await getSupabaseClient();
    if (!client) return null;

    const { data, error } = await client
      .from('inquiries')
      .select('*')
      .eq('id', id)
      .maybeSingle<InquiryRow>();

    if (error || !data) return null;
    const inquiry = rowToInquiry(data);
    cacheInquiries([inquiry]);
    return inquiry;
  } catch {
    return null;
  }
}

export async function pushInquiryToCloud(inquiry: Inquiry): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { ok: false, error: 'Supabase is not configured' };

  try {
    const client = await getSupabaseClient();
    if (!client) return { ok: false, error: 'Supabase is not configured' };

    const { error } = await client
      .from('inquiries')
      .upsert(inquiryToRow(inquiry), { onConflict: 'id' });
    return error ? { ok: false, error: error.message } : { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Could not reach Supabase' };
  }
}

export interface ConfirmResult {
  ok: boolean;
  synced: boolean;
  error?: string;
}

/** Dealer-side confirmation: the inquiry becomes an order for both parties. */
export async function confirmInquiryInDb(id: string): Promise<ConfirmResult> {
  const confirmedAt = new Date().toISOString();
  const local = getInquiries();
  const target = local.find((inquiry) => inquiry.id === id);
  if (!target) return { ok: false, synced: false, error: 'Inquiry not found' };

  saveInquiries(
    local.map((inquiry) =>
      inquiry.id === id ? { ...inquiry, status: 'confirmed', confirmedAt } : inquiry,
    ),
  );

  if (!isSupabaseConfigured) return { ok: true, synced: false, error: 'Supabase is not configured' };

  try {
    const client = await getSupabaseClient();
    if (!client) return { ok: true, synced: false, error: 'Supabase is not configured' };

    const { error } = await client
      .from('inquiries')
      .update({ status: 'confirmed', confirmed_at: confirmedAt })
      .eq('id', id);
    return error
      ? { ok: true, synced: false, error: error.message }
      : { ok: true, synced: true };
  } catch (error) {
    return {
      ok: true,
      synced: false,
      error: error instanceof Error ? error.message : 'Could not reach Supabase',
    };
  }
}
