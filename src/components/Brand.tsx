import { cn } from '@/lib/utils';

type BrandTone = 'brand' | 'white';

/** MATLYNX geometric mark: three solid faces of a cube in the brand blue range. */
export const BrandMark = ({
  className,
  tone = 'brand',
}: {
  className?: string;
  tone?: BrandTone;
}) => {
  const fills =
    tone === 'white' ? ['#ffffff', '#c7ccd4', '#f4f5f7'] : ['#1D4ED8', '#1E40AF', '#2563EB'];

  return (
    <svg
      viewBox="0 0 24 24"
      className={cn('h-7 w-7', className)}
      role="img"
      aria-label="MATLYNX"
      fill="none"
    >
      <path d="M12 2.5 21 7.5l-9 5-9-5 9-5Z" fill={fills[0]} />
      <path d="M3 7.5l9 5v9l-9-5v-9Z" fill={fills[1]} />
      <path d="M21 7.5l-9 5v9l9-5v-9Z" fill={fills[2]} />
    </svg>
  );
};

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
