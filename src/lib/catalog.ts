import type { MaterialUnit } from '@/types';

/** Canonical material categories used by listings, filters and the landing page. */
export const MATERIAL_CATEGORIES = [
  'Cement',
  'Steel',
  'Bricks',
  'Sand',
  'Aggregates',
  'Blocks',
  'Plumbing materials',
  'Electrical materials',
  'Paints',
  'Tiles',
  'Other construction materials',
] as const;

export type MaterialCategory = (typeof MATERIAL_CATEGORIES)[number];

/** Short labels for the landing page quick-browse grid. */
export const QUICK_CATEGORIES: { label: string; category: MaterialCategory }[] = [
  { label: 'Cement', category: 'Cement' },
  { label: 'Steel', category: 'Steel' },
  { label: 'Bricks', category: 'Bricks' },
  { label: 'Sand', category: 'Sand' },
  { label: 'Aggregates', category: 'Aggregates' },
  { label: 'Blocks', category: 'Blocks' },
  { label: 'Plumbing', category: 'Plumbing materials' },
  { label: 'Electrical', category: 'Electrical materials' },
  { label: 'Paints', category: 'Paints' },
  { label: 'Tiles', category: 'Tiles' },
];

export const FALLBACK_CATEGORY = 'Other construction materials';

export const UNIT_OPTIONS: { value: MaterialUnit; label: string }[] = [
  { value: 'bags', label: 'Bags' },
  { value: 'kg', label: 'Kg' },
  { value: 'ton', label: 'Ton' },
  { value: 'pieces', label: 'Piece' },
  { value: 'cubic_feet', label: 'Cubic feet' },
  { value: 'cubic_meter', label: 'Cubic metre' },
  { value: 'bundle', label: 'Bundle' },
  { value: 'box', label: 'Box' },
  { value: 'load', label: 'Load' },
];
