import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Plus,
  Receipt,
  Store,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/contexts/ProfileContext';
import type { Inquiry, Material } from '@/types';
import { fetchMaterialsFromDb } from '@/lib/materialDb';
import { fetchInquiriesFor } from '@/lib/inquiriesDb';
import { getMaterialCategory, getMaterialImages } from '@/lib/material';
import { formatINR, formatNumber, formatUnit } from '@/lib/format';
import { useInitialLoading } from '@/hooks/useInitialLoading';

const DealerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const isLoading = useInitialLoading();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  useEffect(() => {
    if (!user) return;

    let active = true;
    const email = user.email.toLowerCase();
    void Promise.all([fetchMaterialsFromDb(), fetchInquiriesFor(user.email)]).then(
      ([materialsList, inquiriesList]) => {
        if (!active) return;
        setMaterials(materialsList.filter((m) => m.dealerEmail.toLowerCase() === email));
        setInquiries(inquiriesList.filter((i) => i.dealerEmail.toLowerCase() === email));
      },
    );

    return () => {
      active = false;
    };
  }, [user]);

  if (!user) return null;

  const shopName = profile?.shopName || profile?.fullName || user.name;
  const area = profile?.city || user.area || 'Karnataka';

  const total = materials.length;
  const activeCount = materials.filter((m) => m.isActive).length;
  const pausedCount = total - activeCount;
  const openInquiries = inquiries.filter((inquiry) => (inquiry.status ?? 'open') === 'open');
  const confirmedOrders = inquiries.filter((inquiry) => inquiry.status === 'confirmed');
  const inquiryCount = openInquiries.length;
  const orderCount = confirmedOrders.length;

  const kpis = [
    {
      label: 'Total Materials',
      value: total,
      subtext: 'Listed in your shop',
      tone: 'text-slate-900',
      to: '/dealer/materials',
    },
    {
      label: 'Active Listings',
      value: activeCount,
      subtext: 'Visible to contractors',
      tone: 'text-green-700',
      to: '/dealer/materials',
    },
    {
      label: 'Paused Listings',
      value: pausedCount,
      subtext: 'Hidden from search',
      tone: 'text-amber-700',
      to: '/dealer/materials',
    },
    {
      label: 'Inquiries Received',
      value: inquiryCount,
      subtext: 'Awaiting your reply',
      tone: 'text-stone-900',
      to: '/inquiries',
    },
    {
      label: 'Confirmed Orders',
      value: orderCount,
      subtext: 'Accepted inquiries',
      tone: 'text-green-700',
      to: '/orders',
    },
  ];

  const recentMaterials = materials.slice(0, 3);
  const recentInquiries = openInquiries.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Shop Profile Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-900 border border-stone-200">
              <Store className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
                  {shopName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-900 border border-stone-200">
                  <UserCheck className="h-3.5 w-3.5" />
                  Verified Dealer
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 sm:text-sm">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {area} &bull; Construction Materials Dealer
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 sm:pt-0">
            <Link
              to="/dealer/materials/new"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-4 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-stone-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Material
            </Link>
            <Link
              to="/dealer/profile"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
            >
              Shop Profile
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="group block rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm transition hover:border-stone-400 hover:shadow"
          >
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className={`mt-1.5 text-2xl font-bold tabular-nums sm:text-3xl ${kpi.tone}`}>
              {isLoading ? '...' : kpi.value}
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
              <span>{kpi.subtext}</span>
              <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100 text-stone-900" />
            </div>
          </Link>
        ))}
      </div>

      {/* Two Column Section: Recent Inquiries & Quick Inventory Snapshot */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Recent Inquiries from Contractors */}
        <div id="inquiries" className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <Receipt className="h-5 w-5 text-stone-900" />
                Contractor Inquiries & Leads
              </h2>
              <p className="text-xs text-slate-500">
                Direct material inquiries generated by contractors for your shop.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-900">
                {inquiryCount} {inquiryCount === 1 ? 'Lead' : 'Leads'}
              </span>
              <Link
                to="/inquiries"
                className="text-xs font-semibold text-stone-900 hover:underline"
              >
                View all
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {recentInquiries.length === 0 ? (
              <div className="p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-900">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">No contractor inquiries yet</h3>
                <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                  When contractors browse your listings and generate an inquiry receipt, their details and direct WhatsApp chat will appear here.
                </p>
                <div className="mt-4">
                  <Link
                    to="/dealer/materials/new"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-stone-900 hover:underline"
                  >
                    + Add more materials to attract buyers
                  </Link>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentInquiries.map((inquiry) => {
                  const phoneDigits = inquiry.contractorPhone.replace(/\D/g, '');
                  const waText = encodeURIComponent(
                    `Hello ${inquiry.contractorName}, regarding your inquiry for ${inquiry.item.name} (${inquiry.receiptId}) on MATLYNX:`,
                  );
                  const waUrl = `https://wa.me/91${phoneDigits.slice(-10)}?text=${waText}`;

                  return (
                    <li key={inquiry.id} className="p-4 hover:bg-slate-50/70 transition">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              {inquiry.contractorName}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">
                              {inquiry.receiptId}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600 truncate">
                            Requested:{' '}
                            <strong className="text-slate-800">{inquiry.item.name}</strong> &bull;{' '}
                            {inquiry.item.quantity} {formatUnit(inquiry.item.unit)}
                          </p>
                          <p className="mt-1 text-xs font-semibold tabular-nums text-stone-900">
                            Est. {formatINR(inquiry.estimatedTotal)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-2 sm:pt-0">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-green-600 px-3 text-xs font-semibold text-white shadow-xs hover:bg-green-700 transition"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </a>
                          <Link
                            to={`/inquiries/${inquiry.id}`}
                            className="inline-flex h-8 items-center rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                          >
                            Receipt
                          </Link>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right: Quick Inventory Snapshot */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <Package className="h-5 w-5 text-stone-900" />
              Inventory Snapshot
            </h2>
            <Link
              to="/dealer/materials"
              className="text-xs font-semibold text-stone-900 hover:underline flex items-center gap-1"
            >
              My Materials &rarr;
            </Link>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-4 space-y-3">
            {recentMaterials.length === 0 ? (
              <div className="py-6 text-center">
                <Package className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-xs font-medium text-slate-600">No materials listed yet.</p>
                <Link
                  to="/dealer/materials/new"
                  className="mt-3 inline-flex h-8 items-center justify-center rounded-lg bg-stone-900 px-3 text-xs font-semibold text-white hover:bg-stone-800"
                >
                  + Add First Material
                </Link>
              </div>
            ) : (
              <>
                <ul className="divide-y divide-slate-100">
                  {recentMaterials.map((mat) => {
                    const cover = getMaterialImages(mat)[0];
                    return (
                      <li key={mat.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                          {cover ? (
                            <img src={cover} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <Package className="h-4 w-4 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-900">{mat.name}</p>
                          <p className="text-[11px] tabular-nums text-slate-500">
                            {formatINR(mat.price)} / {formatUnit(mat.unit)} &bull; {mat.quantity} in stock
                          </p>
                        </div>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            mat.isActive ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {mat.isActive ? 'Active' : 'Paused'}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="pt-2">
                  <Link
                    to="/dealer/materials"
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition"
                  >
                    <span>Manage all {total} items in My Materials</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Quick Actions Card */}
          <div className="rounded-xl border border-stone-200 bg-stone-100/50 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Link
                to="/dealer/materials/new"
                className="flex items-center gap-2 rounded-lg bg-white p-2.5 font-medium text-slate-700 shadow-xs border border-slate-200/60 hover:text-stone-900 transition"
              >
                <Plus className="h-4 w-4 text-stone-900" />
                Add Material
              </Link>
              <Link
                to="/dealer/profile"
                className="flex items-center gap-2 rounded-lg bg-white p-2.5 font-medium text-slate-700 shadow-xs border border-slate-200/60 hover:text-stone-900 transition"
              >
                <Store className="h-4 w-4 text-stone-900" />
                Edit Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealerDashboard;
