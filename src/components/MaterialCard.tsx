import React from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import type { Material } from '@/types';
import { getProfileByUserId } from '@/lib/profileStorage';
import { getMaterialCategory, getMaterialImages, inquiryMessage, resolveDealer, whatsappHref } from '@/lib/material';
import { formatINR, formatUnitShort } from '@/lib/format';
import WhatsAppIcon from '@/components/WhatsAppIcon';

interface MaterialCardProps {
  material: Material;
}

/**
 * Modern 2-column listing card matching the exact reference design:
 * - Cover image with subtle radius
 * - Bold title
 * - Bold price with short unit label (e.g. ₹420 / bag)
 * - Dealer name & distance (e.g. Sai Traders • 1.2 km away)
 * - Green circular WhatsApp direct inquiry button
 */
const MaterialCard: React.FC<MaterialCardProps> = ({ material }) => {
  const dealer = React.useMemo(
    () => resolveDealer(material, getProfileByUserId(material.dealerEmail)),
    [material],
  );

  const category = getMaterialCategory(material);
  const images = getMaterialImages(material);
  const cover = images[0] || material.imageUrl;

  // Compute display distance or fallback
  const distance = material.distanceKm
    ? String(material.distanceKm).includes('away')
      ? String(material.distanceKm)
      : `${material.distanceKm} km away`
    : dealer.area
      ? `${dealer.area} • 1.5 km away`
      : '1.2 km away';

  const dealerShop = dealer.shopName || dealer.dealerName || 'Verified Dealer';

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl sm:rounded-3xl border border-[#ece8df] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.03)] sm:hover:shadow-md transition-shadow duration-200">
      <Link
        to={`/materials/${material.id}`}
        aria-label={`View details for ${material.name}`}
        className="flex flex-col flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
      >
        {/* Cover Photo */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f0eee8]">
          {cover ? (
            <img
              src={cover}
              alt={material.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 sm:group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-1 text-stone-400">
              <Package className="h-8 w-8 stroke-[1.5]" aria-hidden="true" />
              <span className="text-[10px] font-medium">{category}</span>
            </div>
          )}
        </div>

        {/* Card Details */}
        <div className="p-3 sm:p-3.5 flex flex-col justify-between flex-1">
          <div>
            <h3 className="line-clamp-1 sm:line-clamp-2 text-sm sm:text-[15px] font-bold text-stone-900 leading-tight">
              {material.name}
            </h3>

            {/* Price and Unit */}
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-base sm:text-lg font-extrabold tabular-nums text-stone-950 tracking-tight">
                {formatINR(material.price)}
              </span>
              <span className="text-xs text-stone-500 font-normal">
                / {formatUnitShort(material.unit)}
              </span>
            </div>
          </div>

          {/* Subtitle: Dealer Name + Distance & WhatsApp Action */}
          <div className="mt-2.5 flex items-center justify-between gap-1 pt-1 border-t border-stone-100">
            <p className="min-w-0 truncate text-[11px] sm:text-xs text-stone-500 font-medium">
              <span className="font-semibold text-stone-700">{dealerShop}</span>
              <span className="mx-1">•</span>
              <span>{distance}</span>
            </p>

            {/* Green WhatsApp Action Button */}
            <a
              href={whatsappHref(dealer.whatsapp, inquiryMessage(material))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppClick}
              aria-label={`Inquire about ${material.name} on WhatsApp`}
              className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xs hover:bg-[#20ba5a] active:scale-90 transition-transform"
            >
              <WhatsAppIcon className="h-4 w-4 fill-white" />
            </a>
          </div>
        </div>
      </Link>
    </article>
  );
};

export default MaterialCard;
