import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Brand from '@/components/Brand';
import EmptyState from '@/components/EmptyState';
import { useAuth } from '@/contexts/AuthContext';
import { getInquiryById } from '@/lib/inquiryStorage';
import { formatDateTimeIN, formatINR, formatNumber, formatUnit } from '@/lib/format';
import { whatsappHref } from '@/lib/material';
import { canonicalCity } from '@/lib/places';

const InquiryReceipt: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const inquiry = useMemo(() => (id ? getInquiryById(id) : null), [id]);

  if (!inquiry) {
    return (
      <EmptyState
        title="Inquiry receipt not found"
        description="This receipt was not saved on this device, or the link is incomplete."
        actionLabel="Back to My Inquiries"
        actionTo="/inquiries"
      />
    );
  }

  const email = user?.email?.toLowerCase();
  const canView =
    email === inquiry.contractorEmail.toLowerCase() || email === inquiry.dealerEmail.toLowerCase();

  if (!canView) {
    return (
      <EmptyState
        title="Receipt not available"
        description="Inquiry receipts are visible only to the contractor and dealer named on them."
        actionLabel="Back to My Inquiries"
        actionTo="/inquiries"
      />
    );
  }

  const unit = formatUnit(inquiry.item.unit);
  const city = canonicalCity(inquiry.dealerCity) ?? inquiry.dealerCity;
  const fullAddress = [inquiry.dealerAddress, city, inquiry.dealerPincode]
    .filter(Boolean)
    .join(', ');

  const shareText = [
    `MATLYNX inquiry ${inquiry.receiptId}`,
    `${inquiry.item.name} — ${formatNumber(inquiry.item.quantity)} ${unit}`,
    `Estimated total: ${formatINR(inquiry.estimatedTotal)}`,
    `Contractor: ${inquiry.contractorName} (${inquiry.contractorPhone})`,
    'Final pricing and availability to be confirmed with the dealer.',
  ].join('\n');

  const handleDownloadPdf = () => {
    window.print();
  };

  return (
    <div>
      <div className="print:hidden mx-auto mb-4 flex max-w-2xl flex-wrap items-center justify-between gap-3">
        <Link
          to="/inquiries"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Download PDF
          </button>
          <a
            href={whatsappHref(inquiry.dealerWhatsapp || inquiry.dealerPhone, shareText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Share on WhatsApp
          </a>
        </div>
      </div>

      <p className="print:hidden mx-auto mb-4 max-w-2xl text-xs text-slate-500">
        Download PDF opens your browser print dialog — choose “Save as PDF” there.
      </p>

      <article className="receipt-sheet mx-auto max-w-2xl overflow-hidden rounded-none border border-slate-300 bg-white sm:rounded-xl">
        <header className="flex flex-col gap-3 border-b-2 border-blue-900 p-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Brand markClassName="h-7 w-7" />
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-blue-800">
              Material Inquiry Receipt
            </p>
          </div>
          <div className="sm:text-right">
            <p className="font-mono text-sm font-bold text-slate-900">{inquiry.receiptId}</p>
            <p className="mt-0.5 text-xs tabular-nums text-slate-500">
              {formatDateTimeIN(inquiry.createdAt)}
            </p>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-4 border-b border-slate-200 bg-slate-50 p-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Contractor (Inquiry By)
            </p>
            <p className="mt-1 font-semibold text-slate-900">{inquiry.contractorName}</p>
            <p className="tabular-nums text-slate-600">{inquiry.contractorPhone}</p>
            <p className="break-all text-xs text-slate-500">{inquiry.contractorEmail}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Dealer (Supplier)
            </p>
            <p className="mt-1 font-semibold text-slate-900">
              {inquiry.dealerShopName || inquiry.dealerName}
            </p>
            <p className="text-slate-600">{inquiry.dealerName}</p>
            <p className="tabular-nums text-slate-600">{inquiry.dealerPhone}</p>
            {fullAddress && <p className="mt-1 text-xs leading-relaxed text-slate-600">{fullAddress}</p>}
          </div>
        </section>

        <section className="p-6">
          <table className="w-full table-fixed border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                <th scope="col" className="w-1/2 pb-2 pr-2 font-semibold">
                  Material
                </th>
                <th scope="col" className="w-1/4 pb-2 pr-2 font-semibold">
                  Rate × Qty
                </th>
                <th scope="col" className="w-1/4 pb-2 text-right font-semibold">
                  Estimated Total
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="align-top">
                <td className="py-3 pr-2">
                  <p className="break-words text-sm font-semibold text-slate-900">
                    {inquiry.item.name}
                  </p>
                  <p className="text-xs text-slate-500">{inquiry.item.category || 'Material'}</p>
                </td>
                <td className="py-3 pr-2 text-xs tabular-nums text-slate-700">
                  {formatINR(inquiry.item.unitPrice)} × {formatNumber(inquiry.item.quantity)} {unit}
                </td>
                <td className="py-3 text-right text-sm font-semibold tabular-nums text-slate-900">
                  {formatINR(inquiry.estimatedTotal)}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="mt-4 flex items-center justify-between rounded-b-lg border-t-2 border-blue-900 bg-blue-50 p-4">
            <span className="text-sm font-semibold text-slate-900">Estimated Total</span>
            <span className="text-xl font-bold tabular-nums text-blue-900">
              {formatINR(inquiry.estimatedTotal)}
            </span>
          </div>
        </section>

        <footer className="border-t border-slate-200 px-6 py-4 text-[11px] leading-relaxed text-slate-500">
          This is an inquiry receipt generated through MATLYNX. It is not a payment confirmation or
          final tax invoice. Final pricing, availability, transportation, taxes and order terms must
          be confirmed directly with the dealer.
        </footer>
      </article>
    </div>
  );
};

export default InquiryReceipt;
