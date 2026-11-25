import { cn } from '@/lib/utils';

type BrandTone = 'brand' | 'white';

/** MATLYNX brand mark using the official M-network logo */
export const BrandMark = ({
  className,
  tone = 'brand',
}: {
  className?: string;
  tone?: BrandTone;
}) => (
  <img
    src="/logo.png"
    alt="MATLYNX"
    className={cn(
      'h-8 w-8 shrink-0 rounded-lg object-cover shadow-sm',
      tone === 'white' ? 'ring-1 ring-white/40' : 'ring-1 ring-slate-200/80',
      className
    )}
  />
);

interface BrandProps {
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  showWordmark?: boolean;
  tone?: BrandTone;
}

const Brand = ({
  className,
  markClassName,
  wordmarkClassName,
  showWordmark = true,
  tone = 'brand',
}: BrandProps) => (
  <span className={cn('inline-flex items-center gap-2.5', className)}>
    <BrandMark className={markClassName} tone={tone} />
    {showWordmark && (
      <span
        className={cn(
          'text-lg font-bold tracking-tight',
          tone === 'white' ? 'text-white' : 'text-slate-900',
          wordmarkClassName
        )}
      >
        MATLYNX
      </span>
    )}
  </span>
);

export default Brand;
