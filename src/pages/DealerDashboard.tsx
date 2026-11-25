import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Edit3, Package, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/contexts/ProfileContext';
import type { Material } from '@/types';
import {
  deleteMaterial,
  getMaterialsByDealer,
  toggleMaterialActive,
} from '@/lib/storage';
import { getInquiriesByDealer } from '@/lib/inquiryStorage';
import { getMaterialCategory, getMaterialImages } from '@/lib/material';
import { formatINR, formatNumber, formatUnit } from '@/lib/format';
import { notifyError, notifySuccess } from '@/lib/toast';
import ConfirmDialog from '@/components/ConfirmDialog';
import EmptyState from '@/components/EmptyState';
import { TableRowsSkeleton } from '@/components/Skeletons';
import { useInitialLoading } from '@/hooks/useInitialLoading';

type StatusFilter = 'all' | 'active' | 'paused';

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
];

const statusBadge = (isActive: boolean) =>
  `inline-flex h-8 items-center rounded-md px-2 text-xs font-semibold ${
    isActive ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
  }`;

const DealerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const location = useLocation();
  const isLoading = useInitialLoading();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Material | null>(null);

  const inquiryCount = useMemo(() => (user ? getInquiriesByDealer(user.email).length : 0), [user]);

  const loadMaterials = () => {
    if (user) setMaterials(getMaterialsByDealer(user.email));
  };

  useEffect(() => {
    loadMaterials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (location.hash === '#materials' || location.pathname === '/dealer/materials') {
      const scroll = () => {
        const el = document.getElementById('materials');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
      scroll();
      const timer = setTimeout(scroll, 120);
      return () => clearTimeout(timer);
    }
  }, [location.hash, location.pathname, isLoading]);

  if (!user) return null;

  const shopName = profile?.shopName || profile?.fullName || user.name;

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

  const total = materials.length;
  const active = materials.filter((material) => material.isActive).length;
  const paused = total - active;

  const handleToggle = (material: Material) => {
    toggleMaterialActive(material.id);
    loadMaterials();
    notifySuccess(material.isActive ? 'Listing paused' : 'Listing activated');
  };

  const handleDelete = () => {
    if (!pendingDelete) return;
    try {
      deleteMaterial(pendingDelete.id);
      loadMaterials();
      notifySuccess('Listing deleted');
    } catch {
      notifyError('Could not delete that listing');
    } finally {
      setPendingDelete(null);
    }
  };

  const kpis = [
    { label: 'Total Materials', value: total, tone: 'text-slate-900' },
    { label: 'Active Listings', value: active, tone: 'text-green-700' },
    { label: 'Paused Listings', value: paused, tone: 'text-amber-700' },
    { label: 'Inquiries Received', value: inquiryCount, tone: 'text-blue-700' },
  ];

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">{shopName}</h1>
          <p className="mt-1 text-sm text-slate-600">Manage your material listings and stock.</p>
        </div>
        <Link
          to="/dealer/materials/new"
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Material
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className={`mt-1 text-2xl font-bold tabular-nums ${kpi.tone}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <section id="materials" className="mt-6 scroll-mt-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatus(tab.value)}
                aria-pressed={status === tab.value}
                className={`h-11 rounded-md px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  status === tab.value ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search your listings"
              aria-label="Search your listings"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            />
          </div>
        </div>

        <div className="mt-4">
          {isLoading ? (
            <TableRowsSkeleton rows={4} />
          ) : materials.length === 0 ? (
            <EmptyState
              title="No materials yet"
              description="Add your first construction material so contractors can find your shop."
              actionLabel="Add Your First Material"
              actionTo="/dealer/materials/new"
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No listings match this view"
              description="Try another status filter or clear the search to see all your materials."
              actionLabel="Clear Filters"
              onAction={() => {
                setStatus('all');
                setQuery('');
              }}
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                      <th scope="col" className="px-4 py-3 font-semibold">Material</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Price / Unit</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Stock</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                      <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((material) => {
                      const cover = getMaterialImages(material)[0];
                      return (
                        <tr key={material.id} className="border-b border-slate-100 last:border-0">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                                {cover ? (
                                  <img src={cover} alt="" className="h-full w-full object-cover" />
                                ) : (
                                  <Package className="h-4 w-4 text-slate-400" aria-hidden="true" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="max-w-[16rem] truncate text-sm font-semibold text-slate-900">
                                  {material.name}
                                </p>
                                {material.brand && (
                                  <p className="text-[11px] uppercase tracking-wide text-slate-500">
                                    {material.brand}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {getMaterialCategory(material)}
                          </td>
                          <td className="px-4 py-3 text-sm font-semibold tabular-nums text-slate-900">
                            {formatINR(material.price)}
                            <span className="ml-1 text-xs font-normal text-slate-500">
                              / {formatUnit(material.unit)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm tabular-nums text-slate-700">
                            {formatNumber(material.quantity)}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleToggle(material)}
                              aria-label={material.isActive ? `Pause ${material.name}` : `Activate ${material.name}`}
                              className={`${statusBadge(material.isActive)} hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2`}
                            >
                              {material.isActive ? 'Active' : 'Paused'}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                to={`/dealer/materials/${material.id}/edit`}
                                aria-label={`Edit ${material.name}`}
                                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                              >
                                <Edit3 className="h-4 w-4" aria-hidden="true" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => setPendingDelete(material)}
                                aria-label={`Delete ${material.name}`}
                                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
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

              {/* Mobile cards */}
              <ul className="space-y-3 md:hidden">
                {filtered.map((material) => {
                  const cover = getMaterialImages(material)[0];
                  return (
                    <li
                      key={material.id}
                      className="rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <div className="flex gap-3">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                          {cover ? (
                            <img src={cover} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <Package className="h-5 w-5 text-slate-400" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                            {material.name}
                          </p>
                          <p className="mt-0.5 text-sm font-bold tabular-nums text-blue-700">
                            {formatINR(material.price)}
                            <span className="ml-1 text-xs font-normal text-slate-500">
                              / {formatUnit(material.unit)}
                            </span>
                          </p>
                          <p className="text-xs tabular-nums text-slate-600">
                            Stock: {formatNumber(material.quantity)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggle(material)}
                          aria-label={material.isActive ? `Pause ${material.name}` : `Activate ${material.name}`}
                          className={`inline-flex h-11 flex-1 items-center justify-center rounded-lg border text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                            material.isActive
                              ? 'border-green-200 bg-green-50 text-green-800'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {material.isActive ? 'Active — tap to pause' : 'Paused — tap to activate'}
                        </button>
                        <Link
                          to={`/dealer/materials/${material.id}/edit`}
                          aria-label={`Edit ${material.name}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(material)}
                          aria-label={`Delete ${material.name}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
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
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this listing?"
        description={
          pendingDelete
            ? `“${pendingDelete.name}” will be removed from your shop and from contractor search. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default DealerDashboard;
