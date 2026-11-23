const Bar = ({ className }: { className: string }) => (
  <div className={`animate-pulse rounded bg-slate-200 ${className}`} />
);

export const MaterialCardSkeleton = () => (
  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
    <Bar className="aspect-[4/3] w-full" />
    <div className="space-y-2 p-3.5">
      <Bar className="h-3 w-16" />
      <Bar className="h-4 w-3/4" />
      <Bar className="h-5 w-24" />
      <Bar className="h-3 w-1/2" />
    </div>
    <div className="grid grid-cols-2 gap-2 border-t border-slate-100 p-3">
      <Bar className="h-10 w-full" />
      <Bar className="h-10 w-full" />
    </div>
  </div>
);

export const MaterialGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: count }).map((_, index) => (
      <MaterialCardSkeleton key={index} />
    ))}
  </div>
);

export const TableRowsSkeleton = ({ rows = 4 }: { rows?: number }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
        <Bar className="h-12 w-12" />
        <div className="flex-1 space-y-2">
          <Bar className="h-3.5 w-1/3" />
          <Bar className="h-3 w-1/4" />
        </div>
        <Bar className="h-4 w-16" />
      </div>
    ))}
  </div>
);

export const ListSkeleton = ({ rows = 3 }: { rows?: number }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="rounded-xl border border-slate-200 bg-white p-4">
        <Bar className="h-4 w-40" />
        <Bar className="mt-3 h-3 w-56" />
        <Bar className="mt-2 h-3 w-32" />
      </div>
    ))}
  </div>
);
