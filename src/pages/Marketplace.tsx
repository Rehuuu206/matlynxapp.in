import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X, Check, ArrowUpDown, MapPin } from 'lucide-react';
import MaterialCard from '@/components/MaterialCard';
import EmptyState from '@/components/EmptyState';
import { MaterialGridSkeleton } from '@/components/Skeletons';
import { fetchMaterialsFromDb } from '@/lib/materialDb';
import { resolveDealer } from '@/lib/material';
import type { Material } from '@/types';

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'distance';

const CATEGORY_TABS = [
  'All',
  'Cement',
  'TMT Steel',
  'Bricks',
  'Sand',
  'Aggregates',
  'Tiles',
  'Paints',
  'Electrical',
  'Plumbing',
];

const Marketplace: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || 'All');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [sort, setSort] = useState<SortOption>('newest');

  // Load materials from Supabase Database (with local storage & showcase fallback)
  useEffect(() => {
    let mounted = true;
    const loadData = async () => {
      try {
        const data = await fetchMaterialsFromDb();
        if (mounted) {
          setMaterials(data.filter((m) => m.isActive));
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };
    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  // Update URL params when category changes
  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next, { replace: true });
  };

  const listings = useMemo(
    () =>
      materials.map((material) => ({
        material,
        dealer: resolveDealer(material),
      })),
    [materials],
  );

  const availableCities = useMemo(() => {
    const set = new Set<string>();
    listings.forEach(({ dealer }) => {
      if (dealer.city) set.add(dealer.city);
    });
    return Array.from(set).sort();
  }, [listings]);

  // Filtering and Sorting
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();

    const matched = listings.filter(({ material, dealer }) => {
      // Category match
      const matCategory = (material.category || '').toLowerCase();
      const targetCat = selectedCategory.toLowerCase();
      const matchesCategory =
        selectedCategory === 'All' ||
        matCategory === targetCat ||
        (targetCat === 'tmt steel' && (matCategory.includes('steel') || matCategory.includes('tmt')));

      // City match
      const matchesCity = selectedCity === 'All' || dealer.city === selectedCity;

      // Query search match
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
          .some((v) => String(v).toLowerCase().includes(term));

      return matchesCategory && matchesCity && matchesTerm;
    });

    // Sorting
    return matched.sort((a, b) => {
      if (sort === 'price-asc') return a.material.price - b.material.price;
      if (sort === 'price-desc') return b.material.price - a.material.price;
      if (sort === 'distance') {
        const distA = parseFloat(a.material.distanceKm || '99');
        const distB = parseFloat(b.material.distanceKm || '99');
        return distA - distB;
      }
      return new Date(b.material.createdAt).getTime() - new Date(a.material.createdAt).getTime();
    });
  }, [listings, selectedCategory, selectedCity, query, sort]);

  const clearAllFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedCity('All');
    setSort('newest');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      {/* 1. FIXED TOP CONTROLS: Completely stationary above the scroll area */}
      <div className="shrink-0 bg-[#faf8f5] px-4 pt-3 pb-2 sm:px-6 lg:px-8 space-y-2 z-30">
        {/* Search Input Bar (Toggled or inline when active) */}
        {isSearchOpen && (
          <div className="relative animate-in fade-in slide-in-from-top-2 duration-200">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search UltraTech, Tata Tiscon, Bricks, Sand..."
              className="h-11 w-full rounded-2xl border border-stone-200 bg-white pl-10 pr-10 text-sm text-stone-900 shadow-xs placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-500 hover:text-stone-800"
              >
                Cancel
              </button>
            )}
          </div>
        )}

        {/* Top Controls Row: Filter button, Category Pills, Search button */}
        <div className="flex items-center gap-2.5">
          {/* Left Circular Sliders Filter Button */}
          <button
            type="button"
            onClick={() => setIsFilterOpen((open) => !open)}
            aria-label="Filter and sort materials"
            aria-expanded={isFilterOpen}
            aria-controls="marketplace-filter-panel"
            title="Filter and sort options"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${
              isFilterOpen
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-200/90 bg-white text-stone-800 shadow-2xs hover:bg-stone-50'
            }`}
          >
            <SlidersHorizontal className="h-5 w-5 stroke-[1.9]" />
          </button>

          {/* Center Horizontal Category Pills Bar */}
          <div className="flex flex-1 items-center gap-2 overflow-x-auto py-1 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]">
            {CATEGORY_TABS.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 focus-visible:outline-none active:scale-95 ${
                    isSelected
                      ? 'bg-[#111827] text-white shadow-xs'
                      : 'border border-stone-200/90 bg-white text-stone-700 shadow-2xs hover:bg-stone-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Right Circular Search Button */}
          <button
            type="button"
            onClick={() => setIsSearchOpen((prev) => !prev)}
            aria-label="Search listings"
            title="Search listings"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-stone-200/90 bg-white text-stone-800 shadow-2xs transition hover:bg-stone-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
          >
            <Search className="h-5 w-5 stroke-[1.9]" />
          </button>
        </div>

        {/* Inline filter panel: expands below the controls and pushes the grid down */}
        {isFilterOpen && (
          <div
            id="marketplace-filter-panel"
            className="animate-in fade-in slide-in-from-top-2 overflow-hidden rounded-2xl border border-stone-200 bg-white p-4 shadow-sm duration-200"
          >
            <div className="space-y-4">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-stone-900">
                  <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
                  Sort by
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { id: 'newest', label: 'Newest First' },
                    { id: 'distance', label: 'Nearest' },
                    { id: 'price-asc', label: 'Price: Low to High' },
                    { id: 'price-desc', label: 'Price: High to Low' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSort(opt.id as SortOption)}
                      aria-pressed={sort === opt.id}
                      className={`flex min-h-10 items-center justify-between gap-1 rounded-xl border px-2.5 py-2 text-left text-[11px] leading-tight transition sm:text-xs ${
                        sort === opt.id
                          ? 'border-stone-900 bg-stone-900 font-semibold text-white'
                          : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {sort === opt.id && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              {availableCities.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-stone-900">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    Location
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCity('All')}
                      aria-pressed={selectedCity === 'All'}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        selectedCity === 'All'
                          ? 'bg-stone-900 text-white'
                          : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      All Locations
                    </button>
                    {availableCities.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setSelectedCity(city)}
                        aria-pressed={selectedCity === city}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          selectedCity === city
                            ? 'bg-stone-900 text-white'
                            : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 border-t border-stone-100 pt-3">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-stone-600 underline hover:text-stone-900"
                >
                  Reset all
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterOpen(false)}
                  className="h-10 rounded-xl bg-stone-900 px-5 text-xs font-bold text-white shadow-xs hover:bg-stone-800 active:scale-[0.99]"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Active Filter summary if applied */}
        {(query || selectedCity !== 'All' || sort !== 'newest') && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {query && (
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-3 py-0.5 text-xs font-semibold text-stone-800">
                "{query}"
                <X className="h-3 w-3 cursor-pointer" onClick={() => setQuery('')} />
              </span>
            )}
            {selectedCity !== 'All' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-3 py-0.5 text-xs font-semibold text-stone-800">
                City: {selectedCity}
                <X className="h-3 w-3 cursor-pointer" onClick={() => setSelectedCity('All')} />
              </span>
            )}
            {sort !== 'newest' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-3 py-0.5 text-xs font-semibold text-stone-800">
                Sort: {sort === 'price-asc' ? 'Price Low-High' : sort === 'price-desc' ? 'Price High-Low' : 'Nearest'}
                <X className="h-3 w-3 cursor-pointer" onClick={() => setSort('newest')} />
              </span>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-stone-600 underline hover:text-stone-900"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* 2. LISTINGS CONTAINER: Dynamic fade overlays that trigger on scroll */}
      <div className="relative flex-1 overflow-hidden">
        {/* TOP FADE-BLUR: Invisible at rest (scrollTop === 0), activates smoothly when user scrolls down */}
        <div
          aria-hidden="true"
          style={{
            WebkitBackdropFilter: 'blur(8px)',
            backdropFilter: 'blur(8px)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)',
          }}
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-9 transition-opacity duration-300 ${
            isScrolled ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-9 bg-gradient-to-b from-[#faf8f5] via-[#faf8f5]/80 to-transparent transition-opacity duration-300 ${
            isScrolled ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* SCROLLING LISTINGS: Tight natural spacing directly under pills */}
        <div
          onScroll={(e) => {
            const scrolled = e.currentTarget.scrollTop > 5;
            if (scrolled !== isScrolled) {
              setIsScrolled(scrolled);
            }
          }}
          style={{ WebkitOverflowScrolling: 'touch', transform: 'translateZ(0)' }}
          className="h-full overflow-y-auto overscroll-contain px-4 sm:px-6 lg:px-8 pt-2 pb-32 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]"
        >
          {isLoading ? (
            <MaterialGridSkeleton />
          ) : filtered.length > 0 ? (
            <div className="grid w-full grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-3 md:gap-8 xl:grid-cols-4 xl:gap-10">
              {filtered.map(({ material }) => (
                <MaterialCard key={material.id} material={material} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No materials found"
              description="Try adjusting your category pill or search term to discover available construction supplies."
              actionLabel="Reset Filters"
              onAction={clearAllFilters}
            />
          )}
        </div>

        {/* BOTTOM FADE-BLUR: Cards fade and blur out as they pass towards the bottom dock */}
        <div
          aria-hidden="true"
          style={{
            WebkitBackdropFilter: 'blur(8px)',
            backdropFilter: 'blur(8px)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-[#faf8f5]/80 to-transparent"
        />
      </div>

    </div>
  );
};

export default Marketplace;
