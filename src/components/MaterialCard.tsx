import React from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import type { Material } from '@/types';
import { getProfileByUserId } from '@/lib/profileStorage';
import { getMaterialCategory, getMaterialImages, inquiryMessage, resolveDealer, whatsappHref } from '@/lib/material';
import { formatINR, formatNumber, formatUnit } from '@/lib/format';

interface MaterialCardProps {
  material: Material;
}

/** Contractor-facing listing card: image, identity, price/dealer, actions. */
const MaterialCard: React.FC<MaterialCardProps> = ({ material }) => {
  const dealer = React.useMemo(
    () => resolveDealer(material, getProfileByUserId(material.dealerEmail)),
    [material],
  );

  const category = getMaterialCategory(material);
  const images = getMaterialImages(material);
  const cover = images[0];
  const inStock = material.quantity > 0;

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-blue-300">
      <div>
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          {cover ? (
            <img
              src={cover}
              alt={material.name}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-1.5 text-slate-400">
              <Package className="h-9 w-9" aria-hidden="true" />
              <span className="text-[11px] font-medium">{category}</span>
            </div>
          )}

          <span className="absolute left-2 top-2 rounded border border-slate-200 bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-slate-800">
            {category}
          </span>
          <span
            className={`absolute right-2 top-2 rounded px-2 py-0.5 text-[11px] font-semibold ${
              inStock ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        <div className="p-3.5 pb-2">
          {material.brand && (
            <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {material.brand}
            </p>
          )}
          <h3 className="mt-0.5 line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900">
            {material.name}
          </h3>
        </div>

        <div className="space-y-1.5 px-3.5 pb-3">
          <p className="flex items-baseline gap-1">
            <span className="text-xl font-bold tabular-nums text-blue-700">
              {formatINR(material.price)}
            </span>
            <span className="text-xs font-medium text-slate-500">/ {formatUnit(material.unit)}</span>
          </p>
          <p className="text-xs tabular-nums text-slate-600">
            Available: {formatNumber(material.quantity)} {formatUnit(material.unit)}
          </p>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-slate-800">
              {dealer.shopName || dealer.dealerName}
            </p>
            <p className="truncate text-xs text-slate-500">
              {[dealer.area, dealer.city].filter(Boolean).join(', ') || 'Location not set'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-slate-100 p-3 pt-2.5">
        <Link
          to={`/materials/${material.id}`}
          className="flex h-10 items-center justify-center rounded-lg border border-blue-700 bg-white text-xs font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          View / Inquiry
        </Link>
        <a
          href={whatsappHref(dealer.whatsapp, inquiryMessage(material))}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-green-600 text-xs font-semibold text-white hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          WhatsApp
        </a>
      </div>
    </article>
  );
};

export default MaterialCard;
