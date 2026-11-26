import type { MaterialUnit } from '@/types';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

/** Indian currency formatting: ₹1,25,000 / ₹385 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return inrFormatter.format(amount);
}

/** Indian digit grouping without a currency symbol: 1,25,000 */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return numberFormatter.format(value);
}

const UNIT_LABELS: Record<MaterialUnit, string> = {
  bags: 'Bags',
  kg: 'Kg',
  ton: 'Tons',
  pieces: 'Pieces',
  pc: 'Pc',
  brass: 'Brass',
  cubic_meter: 'Cubic Metre',
  cubic_feet: 'Cubic Feet',
  sq_ft: 'Sq. Ft.',
  bundle: 'Bundles',
  box: 'Boxes',
  load: 'Loads',
};

const SHORT_UNIT_LABELS: Record<MaterialUnit, string> = {
  bags: 'bag',
  kg: 'kg',
  ton: 'ton',
  pieces: 'pc',
  pc: 'pc',
  brass: 'brass',
  cubic_meter: 'm³',
  cubic_feet: 'cu.ft',
  sq_ft: 'sq.ft',
  bundle: 'bundle',
  box: 'box',
  load: 'load',
};

/** "Bags", "Kg", "Cubic Metre" — used after prices and quantities */
export function formatUnit(unit: MaterialUnit): string {
  return UNIT_LABELS[unit] ?? unit;
}

/** Short unit notation: "bag", "ton", "pc", "brass" */
export function formatUnitShort(unit: MaterialUnit | string): string {
  return SHORT_UNIT_LABELS[unit as MaterialUnit] ?? unit;
}

/** 23 Nov 2026 */
export function formatDateIN(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** 23 Nov 2026, 10:42 AM */
export function formatDateTimeIN(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
