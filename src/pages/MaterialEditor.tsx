import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import MaterialForm, { MaterialFormValues } from '@/components/MaterialForm';
import EmptyState from '@/components/EmptyState';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/contexts/ProfileContext';
import { generateId, getMaterialsByDealer } from '@/lib/storage';
import { createMaterialInDb, updateMaterialInDb } from '@/lib/materialDb';
import type { Material } from '@/types';
import { notifyError, notifySuccess } from '@/lib/toast';

const MaterialEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useProfile();

  const existing = useMemo(() => {
    if (!user || !id) return null;
    return getMaterialsByDealer(user.email).find((material) => material.id === id) || null;
  }, [id, user]);

  if (!user) return null;

  if (isEdit && !existing) {
    return (
      <EmptyState
        title="Listing not found"
        description="This material does not belong to your shop or was deleted."
        actionLabel="Back to Dashboard"
        actionTo="/dealer"
      />
    );
  }

  const handleSubmit = async (values: MaterialFormValues) => {
    const now = new Date().toISOString();
    const dealerArea = profile?.address
      ? `${profile.address.area}, ${profile.address.city}`
      : user.area;

    const snapshot = {
      dealerEmail: user.email,
      dealerName: profile?.fullName || user.name,
      dealerPhone: profile?.phone || user.phone,
      dealerWhatsapp: profile?.whatsapp || profile?.phone || user.whatsapp || user.phone,
      dealerShopName: profile?.shopName,
      dealerCity: profile?.address?.city || user.area,
      dealerArea,
      dealerAvailability: user.availability,
    };

    try {
      if (existing) {
        const priceChanged = existing.price !== values.price;
        const result = await updateMaterialInDb(existing.id, {
          ...values,
          imageUrl: values.imageUrls[0],
          ...(priceChanged ? { priceUpdatedAt: now } : {}),
        });
        if (!result.ok) {
          notifyError(`Saved on this device. Cloud sync failed: ${result.error ?? 'unknown error'}`);
        } else {
          notifySuccess('Listing updated');
        }
      } else {
        const material: Material = {
          ...values,
          ...snapshot,
          id: generateId(),
          imageUrl: values.imageUrls[0],
          priceUpdatedAt: now,
          createdAt: now,
          updatedAt: now,
        };
        const result = await createMaterialInDb(material);
        if (!result.ok) {
          notifyError(`Saved on this device. Cloud sync failed: ${result.error ?? 'unknown error'}`);
        } else {
          notifySuccess('Listing published');
        }
      }

      navigate('/dealer', { replace: true });
    } catch {
      notifyError('Device storage is full. Remove an image and try again.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        to="/dealer"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-900 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Dashboard
      </Link>

      <div className="mb-4">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          {isEdit ? 'Edit Material' : 'Add Material'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isEdit
            ? 'Update the price, stock or status. Contractors see changes immediately.'
            : 'List what your shop has in stock. Contractors contact you directly.'}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
        <MaterialForm
          material={existing}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/dealer')}
        />
      </div>
    </div>
  );
};

export default MaterialEditor;
