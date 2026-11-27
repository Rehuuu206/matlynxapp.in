import type { Inquiry } from '@/types';
import { generateId } from '@/lib/storage';

const INQUIRIES_KEY = 'matlynx_inquiries';

export const getInquiries = (): Inquiry[] => {
  const data = localStorage.getItem(INQUIRIES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveInquiries = (inquiries: Inquiry[]): void => {
  localStorage.setItem(INQUIRIES_KEY, JSON.stringify(inquiries));
};

export const getInquiryById = (id: string): Inquiry | null => {
  return getInquiries().find((inquiry) => inquiry.id === id) || null;
};

export const getInquiriesByContractor = (email: string): Inquiry[] => {
  return getInquiries().filter(
    (inquiry) => inquiry.contractorEmail.toLowerCase() === email.toLowerCase(),
  );
};

export const getInquiriesByDealer = (email: string): Inquiry[] => {
  return getInquiries().filter(
    (inquiry) => inquiry.dealerEmail.toLowerCase() === email.toLowerCase(),
  );
};

/** Receipt ID format used on the printed sheet: MLNX-20261123-1042 */
const buildReceiptId = (existingReceiptIds: string[]): string => {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');
  const timePart = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  const base = `MLNX-${datePart}-${timePart}`;

  if (!existingReceiptIds.includes(base)) return base;

  let suffix = 2;
  while (existingReceiptIds.includes(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
};

export const createInquiry = (inquiry: Omit<Inquiry, 'id' | 'receiptId'>): Inquiry => {
  const inquiries = getInquiries();
  const saved: Inquiry = {
    ...inquiry,
    id: generateId(),
    receiptId: buildReceiptId(inquiries.map((item) => item.receiptId)),
    status: inquiry.status ?? 'open',
  };

  inquiries.unshift(saved);
  saveInquiries(inquiries);
  return saved;
};
