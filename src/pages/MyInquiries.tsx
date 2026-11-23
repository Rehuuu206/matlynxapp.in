import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import EmptyState from '@/components/EmptyState';
import { ListSkeleton } from '@/components/Skeletons';
import { useInitialLoading } from '@/hooks/useInitialLoading';
import { getInquiriesByContractor, getInquiriesByDealer } from '@/lib/inquiryStorage';
import { formatDateTimeIN, formatINR, formatNumber, formatUnit } from '@/lib/format';

const MyInquiries: React.FC = () => {
  const { user } = useAuth();
  const isLoading = useInitialLoading();

  const inquiries = useMemo(() => {
    if (!user) return [];
    return user.role === 'dealer'
      ? getInquiriesByDealer(user.email)
      : getInquiriesByContractor(user.email);
  }, [user]);

  if (!user) return null;

  const isDealer = user.role === 'dealer';

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          {isDealer ? 'Inquiries Received' : 'My Inquiries'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isDealer
            ? 'Inquiry receipts contractors generated for your listings.'
            : 'Receipts you generated. Share them with the dealer to confirm the deal.'}
        </p>
      </div>

      {isLoading ? (
        <ListSkeleton />
      ) : inquiries.length === 0 ? (
        isDealer ? (
          <EmptyState
            title="No inquiries yet"
            description="When a contractor generates an inquiry receipt for one of your materials, it appears here."
            actionLabel="Go to Dashboard"
            actionTo="/dealer"
          />
        ) : (
          <EmptyState
            title="No inquiries yet"
            description="Open a material listing, enter the quantity you need, and generate your first inquiry receipt."
            actionLabel="Browse Materials"
            actionTo="/marketplace"
          />
        )
      ) : (
        <ul className="space-y-3">
          {inquiries.map((inquiry) => (
            <li key={inquiry.id}>
              <Link
                to={`/inquiries/${inquiry.id}`}
                className="block rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-slate-500">
                      {inquiry.receiptId}
                    </p>
                    <p className="mt-1 truncate text-[15px] font-semibold text-slate-900">
                      {inquiry.item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {formatNumber(inquiry.item.quantity)} {formatUnit(inquiry.item.unit)}
                      {isDealer
                        ? ` · ${inquiry.contractorName} · ${inquiry.contractorPhone}`
                        : ` · ${inquiry.dealerShopName || inquiry.dealerName}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold tabular-nums text-blue-700">
                      {formatINR(inquiry.estimatedTotal)}
                    </p>
                    <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                      {formatDateTimeIN(inquiry.createdAt)}
                    </p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MyInquiries;
