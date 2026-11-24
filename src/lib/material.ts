import type { Material } from '@/types';
import type { Profile } from '@/types/profile';
import { getProfileByUserId } from '@/lib/profileStorage';
import { FALLBACK_CATEGORY } from '@/lib/catalog';
import { formatUnit } from '@/lib/format';
import { canonicalCity } from '@/lib/places';

export interface DealerInfo {
  dealerName: string;
  shopName?: string;
  city?: string;
  address?: string;
  pincode?: string;
  phone: string;
  whatsapp: string;
  photo?: string;
  area?: string;
}

/** Images for a listing. `imageUrls` is additive; `imageUrl` keeps legacy records working. */
export function getMaterialImages(material: Material): string[] {
  if (material.imageUrls && material.imageUrls.length > 0) return material.imageUrls;
  return material.imageUrl ? [material.imageUrl] : [];
}

export function getMaterialCategory(material: Material): string {
  return material.category?.trim() || FALLBACK_CATEGORY;
}

/** Resolves dealer contact details from the saved profile, falling back to the listing snapshot. */
export function resolveDealer(material: Material, profileOverride?: Profile | null): DealerInfo {
  const profile = profileOverride !== undefined ? profileOverride : getProfileByUserId(material.dealerEmail);
  const phone = profile?.phone || material.dealerPhone;
  const rawCity = profile?.address?.city || material.dealerCity;

  return {
    dealerName: profile?.fullName || material.dealerName,
    shopName: profile?.shopName || material.dealerShopName,
    // Stored records may hold "pune" / "PUNE"; every surface shows the list spelling.
    city: canonicalCity(rawCity) ?? rawCity,
    address: profile?.address
      ? [profile.address.street, profile.address.area].filter(Boolean).join(', ')
      : material.dealerArea,
    pincode: profile?.address?.pincode,
    phone,
    whatsapp: profile?.whatsapp || material.dealerWhatsapp || phone,
    photo: profile?.profilePhoto,
    area: profile?.address?.area,
  };
}

export function whatsappHref(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/\s/g, '')}`;
}

export function inquiryMessage(material: Material, quantity?: number): string {
  const qtyPart = quantity ? ` for ${quantity} ${formatUnit(material.unit).toLowerCase()}` : '';
  return `Hi, I'm interested in your material "${material.name}" listed on MATLYNX${qtyPart}. Please share more details.`;
}
