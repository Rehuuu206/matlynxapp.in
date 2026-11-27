import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, Phone } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/contexts/ProfileContext';
import { getMaterials } from '@/lib/storage';
import { fetchMaterialsFromDb } from '@/lib/materialDb';
import {
  getMaterialCategory,
  getMaterialImages,
  inquiryMessage,
  resolveDealer,
  telHref,
  whatsappHref,
} from '@/lib/material';
import { createInquiry } from '@/lib/inquiryStorage';
import { pushInquiryToCloud } from '@/lib/inquiriesDb';
import { formatINR, formatNumber, formatUnit } from '@/lib/format';
import { notifyError } from '@/lib/toast';

const MaterialDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useProfile();

  const [material, setMaterial] = useState<Material | null>(
    () => getMaterials().find((item) => item.id === id) || null,
  );

  useEffect(() => {
    if (!material && id) {
      void fetchMaterialsFromDb().then((all) => {
        const found = all.find((item) => item.id === id);
        if (found) setMaterial(found);
      });
    }
  }, [id, material]);

  const dealer = useMemo(() => (material ? resolveDealer(material) : null), [material]);

  const images = material ? getMaterialImages(material) : [];
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState('');
  const [quantityError, setQuantityError] = useState('');

  if (!material || !dealer) {
    return (
      <EmptyState
        title="Listing not found"
        description="This material may have been removed by the dealer."
        actionLabel="Back to Marketplace"
        actionTo="/marketplace"
      />
    );
  }

  const isOwner = user?.email === material.dealerEmail;
  const isContractor = user?.role === 'contractor';
  const category = getMaterialCategory(material);
  const unit = formatUnit(material.unit);
  const parsedQuantity = Number(quantity);
  const estimatedTotal =
    Number.isFinite(parsedQuantity) && parsedQuantity > 0 ? parsedQuantity * material.price : 0;

  if (!material.isActive && !isOwner) {
    return (
      <EmptyState
        title="This listing is paused"
        description="The dealer has paused this material. Browse other active listings in the marketplace."
        actionLabel="Back to Marketplace"
        actionTo="/marketplace"
      />
    );
  }

  const handleGenerateInquiry = () => {
    if (!isContractor || !user) return;

    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setQuantityError('Enter a quantity greater than zero');
      return;
    }
    setQuantityError('');

    try {
      const inquiry = createInquiry({
        materialId: material.id,
        item: {
          materialId: material.id,
          name: material.name,
          category,
          brand: material.brand,
          unit: material.unit,
          unitPrice: material.price,
          quantity: parsedQuantity,
        },
        estimatedTotal,
        contractorEmail: user.email,
        contractorName: profile?.fullName || user.name,
        contractorPhone: profile?.phone || user.phone,
        dealerEmail: material.dealerEmail,
        dealerName: dealer.dealerName,
        dealerShopName: dealer.shopName,
        dealerPhone: dealer.phone,
        dealerWhatsapp: dealer.whatsapp,
        dealerAddress: dealer.address,
        dealerCity: dealer.city,
        dealerPincode: dealer.pincode,
        createdAt: new Date().toISOString(),
      });

      void pushInquiryToCloud(inquiry).then((result) => {
        if (!result.ok) {
          notifyError('Receipt saved on this device, but it could not sync to the cloud.');
        }
      });

      navigate(`/inquiries/${inquiry.id}`);
    } catch {
      notifyError('Could not save the inquiry receipt on this device');
    }
  };

  return (
    <div>
      <Link
        to="/marketplace"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-900 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Marketplace
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="aspect-[4/3] max-h-[28rem] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            {images[activeImage] ? (
              <img
                src={images[activeImage]}
                alt={material.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                <Package className="h-12 w-12" aria-hidden="true" />
                <span className="text-xs font-medium">{category}</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {images.map((image, index) => (
                <button
                  key={`${image.slice(-12)}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1} of ${images.length}`}
                  aria-current={activeImage === index}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 ${
                    activeImage === index ? 'ring-2 ring-stone-900' : 'border-slate-200'
                  }`}
                >
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">Material details</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">Category</dt>
                <dd className="mt-0.5 text-slate-900">{category}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Brand</dt>
                <dd className="mt-0.5 text-slate-900">{material.brand || 'Not specified'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Availability</dt>
                <dd className={`mt-0.5 font-medium ${material.isActive ? 'text-green-700' : 'text-amber-700'}`}>
                  {material.isActive ? 'Active' : 'Paused'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Stock on listing</dt>
                <dd className="mt-0.5 tabular-nums text-slate-900">
                  {formatNumber(material.quantity)} {unit}
                </dd>
              </div>
            </dl>

            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {material.description || 'The dealer has not added a description for this material.'}
            </p>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                {category}
              </span>
              {material.brand && (
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {material.brand}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-xl font-bold text-slate-900 md:text-2xl">{material.name}</h1>

            <div className="mt-3 rounded-lg border border-stone-300 bg-stone-100 p-3.5">
              <p className="flex items-baseline gap-1">
                <span className="text-2xl font-bold tabular-nums text-stone-900">
                  {formatINR(material.price)}
                </span>
                <span className="text-xs font-medium text-slate-500">/ {unit}</span>
              </p>
              <p className="mt-1 text-sm tabular-nums text-slate-600">
                {formatNumber(material.quantity)} {unit} available
              </p>
            </div>
          </div>

          {isContractor ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">Generate an inquiry</h2>
              <p className="mt-1 text-xs text-slate-500">
                Estimates use the listed rate. The dealer confirms the final price.
              </p>

              <div className="mt-3">
                <label htmlFor="inquiry-quantity" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Enter Required Quantity
                </label>
                <div className="relative">
                  <input
                    id="inquiry-quantity"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    value={quantity}
                    onChange={(event) => {
                      setQuantity(event.target.value);
                      setQuantityError('');
                    }}
                    placeholder="0"
                    aria-invalid={Boolean(quantityError)}
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-20 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                    {unit}
                  </span>
                </div>
                {quantityError && <p className="mt-1 text-xs font-medium text-red-600">{quantityError}</p>}
                {!quantityError && parsedQuantity > material.quantity && material.quantity > 0 && (
                  <p className="mt-1 text-xs font-medium text-amber-700">
                    Listing shows {formatNumber(material.quantity)} {unit}. Confirm the rest with the dealer.
                  </p>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="text-xs font-medium text-slate-600">Estimated Total</span>
                <span className="text-lg font-bold tabular-nums text-slate-900">
                  {formatINR(estimatedTotal)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleGenerateInquiry}
                className="mt-3 h-11 w-full rounded-lg bg-stone-900 text-sm font-semibold text-white hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
              >
                Generate Inquiry Receipt
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">
                {isOwner ? 'This is your listing' : 'Dealer view'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {isOwner
                  ? 'Inquiry receipts are generated by contractors for this material.'
                  : 'Only contractor accounts can generate inquiry receipts.'}
              </p>
              {isOwner && (
                <Link
                  to={`/dealer/materials/${material.id}/edit`}
                  className="mt-3 inline-flex h-11 items-center justify-center rounded-lg border border-stone-900 px-4 text-sm font-semibold text-stone-900 hover:bg-stone-100"
                >
                  Edit this material
                </Link>
              )}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                {dealer.photo ? (
                  <img src={dealer.photo} alt={dealer.shopName || dealer.dealerName} className="h-full w-full object-cover" />
                ) : (
                  <Package className="h-5 w-5 text-slate-400" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {dealer.shopName || dealer.dealerName}
                </p>
                <p className="text-xs text-slate-600">{dealer.dealerName}</p>
              </div>
            </div>

            <div className="mt-3 space-y-1 text-xs text-slate-600">
              {dealer.address && <p>{dealer.address}</p>}
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                <span>{[dealer.city, dealer.pincode].filter(Boolean).join(' â€” ') || 'City not set'}</span>
              </p>
              <p className="tabular-nums">Phone: {dealer.phone}</p>
            </div>

            <Link
              to={`/marketplace?q=${encodeURIComponent(dealer.shopName || dealer.dealerName)}`}
              className="mt-3 inline-block text-sm font-medium text-stone-900 hover:underline"
            >
              View all materials from this dealer â†’
            </Link>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <a
                href={telHref(dealer.phone)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call Dealer
              </a>
              <a
                href={whatsappHref(
                  dealer.whatsapp,
                  inquiryMessage(material, Number.isFinite(parsedQuantity) ? parsedQuantity : undefined),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center rounded-lg bg-green-600 text-sm font-semibold text-white hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaterialDetail;
