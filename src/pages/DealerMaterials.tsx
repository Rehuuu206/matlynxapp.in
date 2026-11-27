import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Package, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import type { Material } from '@/types';
import {
  deleteMaterialFromDb,
  fetchMaterialsFromDb,
  updateMaterialInDb,
} from '@/lib/materialDb';
import { getMaterialCategory, getMaterialImages } from '@/lib/material';
import { formatINR, formatNumber, formatUnit } from '@/lib/format';
import { notifyError, notifySuccess } from '@/lib/toast';
import ConfirmDialog from '@/components/ConfirmDialog';
import EmptyState from '@/components/EmptyState';
import { TableRowsSkeleton } from '@/components/Skeletons';
import { useInitialLoading } from '@/hooks/useInitialLoading';

type StatusFilter = 'all' | 'active' | 'paused';

const statusBadge = (isActive: boolean) =>
  `inline-flex h-8 items-center rounded-md px-2.5 text-xs font-semibold ${
    isActive ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
  }`;

const DealerMaterials: React.FC = () => {
  const { user } = useAuth();
  const isLoading = useInitialLoading();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Material | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMaterials = async () => {
    if (!user) return;
    const all = await fetchMaterialsFromDb();
    setMaterials(all.filter((m) => m.dealerEmail.toLowerCase() === user.email.toLowerCase()));
    setLoading(false);
  };

  useEffect(() => {
    void loadMaterials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user) return null;

  const total = materials.length;
  const activeCount = materials.filter((m) => m.isActive).length;
  const pausedCount = total - activeCount;

  const statusTabs: { value: StatusFilter; label: string; count: number }[] = [
    { value: 'all', label: 'All Materials', count: total },
    { value: 'active', label: 'Active', count: activeCount },
    { value: 'paused', label: 'Paused', count: pausedCount },
  ];

  const filtered = materials.filter((material) => {
    const matchesStatus =
      status === 'all' || (status === 'active' ? material.isActive : !material.isActive);
    const term = query.trim().toLowerCase();
    const matchesTerm =
      !term ||
      [material.name, material.brand, getMaterialCategory(material)]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    return matchesStatus && matchesTerm;
  });

  const handleToggle = async (material: Material) => {
    const result = await updateMaterialInDb(material.id, { isActive: !material.isActive });
    await loadMaterials();
    if (!result.ok) {
      notifyError('Status changed on this device only. Cloud sync failed.');
      return;
    }
    notifySuccess(material.isActive ? 'Listing paused' : 'Listing activated');
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      const result = await deleteMaterialFromDb(pendingDelete.id);
      await loadMaterials();
      if (!result.ok) {
        notifyError('Deleted on this device only. Cloud sync failed.');
      } else {
        notifySuccess('Listing deleted');
      }
    } catch {
      notifyError('Could not delete that listing');
    } finally {
      setPendingDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              My Materials
            </h1>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {total} {total === 1 ? 'item' : 'items'}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Manage your inventory, live contractor pricing, stock counts, and visibility.
          </p>
        </div>
        <Link
          to="/dealer/materials/new"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 text-sm font-semibold text-white shadow-sm hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add New Material
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white p-1">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatus(tab.value)}
              aria-pressed={status === tab.value}
              className={`flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${
                status === tab.value
                  ? 'bg-stone-100 text-stone-900'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                  status === tab.value ? 'bg-stone-300/70 text-stone-800' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative sm:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, brand, or category..."
            aria-label="Search materials"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
          />
        </div>
      </div>

      {/* Content */}
      {isLoading || loading ? (
        <TableRowsSkeleton rows={4} />
      ) : materials.length === 0 ? (
        <EmptyState
          title="No materials added yet"
          description="Your shop catalog is empty. Add your materials (cement, steel, bricks, sand, etc.) so contractors can find you."
          actionLabel="Add Your First Material"
          actionTo="/dealer/materials/new"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No materials match your filter"
          description="Try changing the status tab or clearing your search query to see all your listings."
          actionLabel="Clear Filters"
          onAction={() => {
            setStatus('all');
            setQuery('');
          }}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Material
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Price / Unit
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    In Stock
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((material) => {
                  const cover = getMaterialImages(material)[0];
                  return (
                    <tr
                      key={material.id}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50/60 last:border-0"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                            {cover ? (
                              <img src={cover} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <Package className="h-5 w-5 text-slate-400" aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[18rem] truncate text-sm font-semibold text-slate-900">
                              {material.name}
                            </p>
                            {material.brand && (
                              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                                {material.brand}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate-600">
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                          {getMaterialCategory(material)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-sm font-semibold tabular-nums text-slate-900">
                        {formatINR(material.price)}
                        <span className="ml-1 text-xs font-normal text-slate-500">
                          / {formatUnit(material.unit)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-sm tabular-nums text-slate-700 font-medium">
                        {formatNumber(material.quantity)}{' '}
                        <span className="text-xs text-slate-500">{formatUnit(material.unit)}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggle(material)}
                          title="Click to toggle status"
                          className={`${statusBadge(
                            material.isActive,
                          )} cursor-pointer transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900`}
                        >
                          {material.isActive ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/dealer/materials/${material.id}/edit`}
                            title="Edit Listing"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(material)}
                            title="Delete Listing"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <ul className="space-y-3 md:hidden">
            {filtered.map((material) => {
              const cover = getMaterialImages(material)[0];
              return (
                <li
                  key={material.id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
                >
                  <div className="flex gap-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      {cover ? (
                        <img src={cover} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <Package className="h-6 w-6 text-slate-400" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                        {material.name}
                      </p>
                      <p className="mt-1 text-sm font-bold tabular-nums text-stone-900">
                        {formatINR(material.price)}
                        <span className="ml-1 text-xs font-normal text-slate-500">
                          / {formatUnit(material.unit)}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Stock: {formatNumber(material.quantity)} {formatUnit(material.unit)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleToggle(material)}
                      className={`inline-flex h-9 flex-1 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                        material.isActive
                          ? 'border-green-200 bg-green-50 text-green-800'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {material.isActive ? 'Active (tap to pause)' : 'Paused (tap to activate)'}
                    </button>
                    <Link
                      to={`/dealer/materials/${material.id}/edit`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
                      aria-label="Edit"
                    >
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(material)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this listing?"
        description={
          pendingDelete
            ? `â€œ${pendingDelete.name}â€ will be removed from your shop catalog and contractor searches. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Listing"
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default DealerMaterials;
