import React from 'react';
import { LayoutGrid } from 'lucide-react';

const Categories: React.FC = () => {
  return (
    <div className="pb-24">
      <div className="mb-4">
        <h1 className="text-xl font-bold tracking-tight text-stone-900 md:text-2xl">
          Categories
        </h1>
        <p className="text-sm text-stone-500">
          Browse materials by category.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-white/50 p-12 text-center">
        <div className="mb-3 rounded-full bg-stone-100 p-3 text-stone-600">
          <LayoutGrid className="h-6 w-6" />
        </div>
        <h2 className="text-base font-semibold text-stone-900">Categories</h2>
        <p className="mt-1 text-xs text-stone-500">Category browsing will appear here.</p>
      </div>
    </div>
  );
};

export default Categories;
