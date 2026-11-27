import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import EmptyState from '@/components/EmptyState';
import InquiryCard from '@/components/InquiryCard';
import { ListSkeleton } from '@/components/Skeletons';
import { fetchInquiriesFor } from '@/lib/inquiriesDb';
import type { Inquiry } from '@/types';

/**
 * Open quote requests. Once a dealer confirms a receipt it leaves this list and
 * appears under Orders instead, so the two tabs never show the same thing.
 */
const MyInquiries: React.FC = () => {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setInquiries([]);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    void fetchInquiriesFor(user.email).then((rows) => {
      if (!active) return;
      setInquiries(rows.filter((inquiry) => (inquiry.status ?? 'open') === 'open'));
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
          {isDealer ? 'Inquiries Received' : 'My Inquiries'}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          {isDealer
            ? 'Open quote requests from contractors. Confirm one to turn it into an order.'
            : 'Open requests you generated. They move to Orders once the dealer confirms.'}
        </p>
      </div>

      {isLoading ? (
        <ListSkeleton />
      ) : inquiries.length === 0 ? (
        isDealer ? (
          <EmptyState
            title="No open inquiries"
            description="When a contractor generates an inquiry receipt for one of your materials, it appears here."
            actionLabel="Go to Dashboard"
            actionTo="/dealer"
          />
        ) : (
          <EmptyState
            title="No open inquiries"
            description="Open a material listing, enter the quantity you need, and generate your first inquiry receipt."
            actionLabel="Browse Materials"
            actionTo="/marketplace"
          />
        )
      ) : (
        <ul className="space-y-3">
          {inquiries.map((inquiry) => (
            <InquiryCard
              key={inquiry.id}
              inquiry={inquiry}
              perspective={isDealer ? 'dealer' : 'contractor'}
              showStatus={false}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

export default MyInquiries;
