import { cn } from '@/lib/utils';

/** MATLYNX geometric mark: three solid faces of a cube in the brand blue range. */
export const BrandMark = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={cn('h-7 w-7', className)}
    role="img"
    aria-label="MATLYNX"
    fill="none"
  >
    <path d="M12 2.5 21 7.5l-9 5-9-5 9-5Z" fill="#1D4ED8" />
    <path d="M3 7.5l9 5v9l-9-5v-9Z" fill="#1E40AF" />
    <path d="M21 7.5l-9 5v9l9-5v-9Z" fill="#2563EB" />
  </svg>
);

interface BrandProps {
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  showWordmark?: boolean;
}

const Brand = ({ className, markClassName, wordmarkClassName, showWordmark = true }: BrandProps) => (
  <span className={cn('inline-flex items-center gap-2', className)}>
    <BrandMark className={markClassName} />
    {showWordmark && (
      <span
        className={cn('text-lg font-bold tracking-tight text-slate-900', wordmarkClassName)}
      >
        MATLYNX
      </span>
    )}
  </span>
);

export default Brand;
