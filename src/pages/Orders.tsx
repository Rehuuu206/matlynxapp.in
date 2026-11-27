import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import EmptyState from '@/components/EmptyState';
import InquiryCard from '@/components/InquiryCard';
import { ListSkeleton } from '@/components/Skeletons';
import { fetchInquiriesFor } from '@/lib/inquiriesDb';
import type { Inquiry } from '@/types';

/**
 * Confirmed inquiries. A dealer confirms a receipt from the inquiry page; from
 * that moment both sides see it here as an order.
 */
const Orders: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    void fetchInquiriesFor(user.email).then((rows) => {
      if (!active) return;
      setOrders(rows.filter((inquiry) => inquiry.status === 'confirmed'));
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [user]);

  if (!user) return null;

  const isDealer = user.role === 'dealer';

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-xl font-bold tracking-tight text-stone-900 md:text-2xl">
          {isDealer ? 'Confirmed Orders' : 'My Orders'}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          {isDealer
            ? 'Inquiries you accepted. Contact the contractor to arrange delivery.'
            : 'Inquiries the dealer confirmed. Contact the dealer to arrange delivery.'}
        </p>
      </div>

      {isLoading ? (
        <ListSkeleton />
      ) : orders.length === 0 ? (
        isDealer ? (
          <EmptyState
            title="No confirmed orders yet"
            description="Open an inquiry receipt and confirm it once you can supply the material."
            actionLabel="View Inquiries"
            actionTo="/inquiries"
          />
        ) : (
          <EmptyState
            title="No confirmed orders yet"
            description="When a dealer confirms one of your inquiry receipts, it appears here."
            actionLabel="View My Inquiries"
            actionTo="/inquiries"
          />
        )
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <InquiryCard
              key={order.id}
              inquiry={order}
              perspective={isDealer ? 'dealer' : 'contractor'}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

export default Orders;
