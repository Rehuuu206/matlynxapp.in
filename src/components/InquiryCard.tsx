import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import type { Inquiry } from '@/types';
import { formatDateTimeIN, formatINR, formatNumber, formatUnit } from '@/lib/format';

interface InquiryCardProps {
  inquiry: Inquiry;
  perspective: 'contractor' | 'dealer';
  showStatus?: boolean;
}

const InquiryCard: React.FC<InquiryCardProps> = ({ inquiry, perspective, showStatus = true }) => {
  const isConfirmed = inquiry.status === 'confirmed';
  const counterparty =
    perspective === 'dealer'
      ? `${inquiry.contractorName} · ${inquiry.contractorPhone}`
      : inquiry.dealerShopName || inquiry.dealerName;

  return (
    <li>
      <Link
        to={`/inquiries/${inquiry.id}`}
        className="block rounded-xl border border-stone-200 bg-white p-4 transition-colors hover:border-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono text-xs font-semibold text-stone-500">{inquiry.receiptId}</p>
              {showStatus && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    isConfirmed
                      ? 'bg-green-100 text-green-800'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {isConfirmed ? (
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Clock className="h-3 w-3" aria-hidden="true" />
                  )}
                  {isConfirmed ? 'Confirmed' : 'Open'}
                </span>
              )}
            </div>
            <p className="mt-1 truncate text-[15px] font-semibold text-stone-900">
              {inquiry.item.name}
            </p>
            <p className="mt-0.5 text-xs text-stone-600">
              {formatNumber(inquiry.item.quantity)} {formatUnit(inquiry.item.unit)} · {counterparty}
            </p>
          </div>
          <div className="text-right">
            <p className="text-base font-bold tabular-nums text-stone-900">
              {formatINR(inquiry.estimatedTotal)}
            </p>
            <p className="mt-0.5 text-xs tabular-nums text-stone-500">
              {formatDateTimeIN(inquiry.createdAt)}
            </p>
          </div>
        </div>
      </Link>
    </li>
  );
};

export default InquiryCard;
