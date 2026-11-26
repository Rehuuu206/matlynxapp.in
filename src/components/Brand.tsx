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
    src="/logo-mark.png"
    alt="MATLYNX"
    className={cn(
      'h-8 w-auto shrink-0 object-contain mix-blend-multiply',
      className
    )}
    onError={(e) => {
      // Fallback to /logo.png if logo-mark isn't cached
      (e.currentTarget as HTMLImageElement).src = '/logo.png';
    }}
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
  <span className={cn('inline-flex items-center gap-2', className)}>
    <BrandMark className={markClassName} tone={tone} />
    {showWordmark && (
      <span
        className={cn(
          'text-lg font-black tracking-tight uppercase',
          tone === 'white' ? 'text-white' : 'text-stone-900',
          wordmarkClassName
        )}
      >
        MATLYNX
      </span>
    )}
  </span>
);

export default Brand;
