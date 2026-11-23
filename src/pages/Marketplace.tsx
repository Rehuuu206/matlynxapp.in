import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import MaterialCard from '@/components/MaterialCard';
import EmptyState from '@/components/EmptyState';
import { MaterialGridSkeleton } from '@/components/Skeletons';
import { useInitialLoading } from '@/hooks/useInitialLoading';
import { getActiveMaterials } from '@/lib/storage';
import { resolveDealer } from '@/lib/material';
import { MATERIAL_CATEGORIES } from '@/lib/catalog';
import type { Material } from '@/types';

type SortOption = 'newest' | 'price-asc' | 'price-desc';

const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Newest First',
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
};

const selectClasses =
  'h-11 rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2';

const Marketplace: React.FC = () => {
  const isLoading = useInitialLoading();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [city, setCity] = useState('All');
  const [sort, setSort] = useState<SortOption>('newest');

  const category = searchParams.get('category') || 'All';

  const listings = useMemo(
    () =>
      getActiveMaterials().map((material: Material) => ({
        material,
        dealer: resolveDealer(material),
      })),
    [],
  );

  const cities = useMemo(() => {
    const values = new Set<string>();
    listings.forEach(({ dealer }) => {
      if (dealer.city) values.add(dealer.city);
    });
    return Array.from(values).sort((a, b) => a.localeCompare(b));
  }, [listings]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();

    const result = listings.filter(({ material, dealer }) => {
      const matchesCategory = category === 'All' || material.category === category;
      const matchesCity = city === 'All' || dealer.city === city;
      const matchesTerm =
        !term ||
        [
          material.name,
          material.brand,
          material.category,
          material.description,
          dealer.dealerName,
          dealer.shopName,
          dealer.city,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));

      return matchesCategory && matchesCity && matchesTerm;
    });

    return result.sort((a, b) => {
      if (sort === 'price-asc') return a.material.price - b.material.price;
      if (sort === 'price-desc') return b.material.price - a.material.price;
      return new Date(b.material.createdAt).getTime() - new Date(a.material.createdAt).getTime();
    });
  }, [listings, category, city, query, sort]);

  const setCategory = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'All') {
      next.delete('category');
    } else {
      next.set('category', value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearAll = () => {
    setQuery('');
    setCity('All');
    setSort('newest');
    setSearchParams({}, { replace: true });
  };

  const hasFilters = Boolean(query.trim()) || category !== 'All' || city !== 'All' || sort !== 'newest';

  return (
    <div>
      <div className="sticky top-14 z-20 -mx-4 mb-4 border-b border-slate-200 bg-white px-4 py-3 sm:-mx-6 sm:px-6 md:top-16 lg:-mx-8 lg:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="marketplace-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search cement, TMT steel, bricks, brand..."
              aria-label="Search materials"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <div>
              <label htmlFor="filter-category" className="sr-only">
                Category
              </label>
              <select
                id="filter-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={`${selectClasses} w-full`}
              >
                <option value="All">All categories</option>
                {MATERIAL_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-city" className="sr-only">
                City
              </label>
              <select
                id="filter-city"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className={`${selectClasses} w-full`}
              >
                <option value="All">All cities</option>
                {cities.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label htmlFor="filter-sort" className="sr-only">
                Sort listings
              </label>
              <select
                id="filter-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className={`${selectClasses} w-full`}
              >
                {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                  <option key={option} value={option}>
                    {SORT_LABELS[option]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {hasFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {query.trim() && (
              <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                “{query.trim()}”
              </span>
            )}
            {category !== 'All' && (
              <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                {category}
              </span>
            )}
            {city !== 'All' && (
              <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                {city}
              </span>
            )}
            {sort !== 'newest' && (
              <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                {SORT_LABELS[sort]}
              </span>
            )}
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-semibold text-blue-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">Marketplace</h1>
          <p className="mt-1 text-sm text-slate-600">
            Live material rates from dealers. Contact the shop directly to confirm.
          </p>
        </div>
        {listings.length > 0 && (
          <p className="text-sm tabular-nums text-slate-600">
            {filtered.length} of {listings.length} listings
          </p>
        )}
      </div>

      {isLoading ? (
        <MaterialGridSkeleton />
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map(({ material }) => (
            <MaterialCard key={material.id} material={material} />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <EmptyState
          title="No materials listed yet"
          description="Dealers have not published any active listings on this device. Check again once a shop adds stock."
          actionLabel="Check again"
          onAction={() => window.location.reload()}
        />
      ) : (
        <EmptyState
          title="No materials match your search"
          description="Try a different material, category or city. Clearing the filters shows every active listing."
          actionLabel="Clear Filters"
          onAction={clearAll}
        />
      )}
    </div>
  );
};

export default Marketplace;
