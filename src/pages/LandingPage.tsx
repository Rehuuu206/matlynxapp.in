import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import PublicHeader from '@/components/PublicHeader';
import { useAuth } from '@/contexts/AuthContext';
import { QUICK_CATEGORIES } from '@/lib/catalog';

const LandingPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'dealer' ? '/dealer' : '/marketplace'} replace />;
  }

  const browseHref = '/login';

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicHeader />

      <section className="border-b border-slate-200 bg-white py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Compare Construction Material Prices. Contact Dealers Directly.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 md:text-base">
              Browse live rates from verified local dealers, generate inquiry receipts, and
              connect instantly on WhatsApp.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                to={browseHref}
                className="inline-flex h-11 items-center justify-center rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                Browse Materials
              </Link>
              <Link
                to="/register"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-blue-700 bg-white px-5 text-sm font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                List Your Shop (Dealer)
              </Link>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              MATLYNX does not take payments or deliver materials. Pricing and availability are
              confirmed with the dealer.
            </p>
          </div>
        </div>
      </section>

      <section className="py-6 md:py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-base font-semibold text-slate-900 md:text-lg">Browse by category</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {QUICK_CATEGORIES.map((item) => (
              <Link
                key={item.category}
                to={`/marketplace?category=${encodeURIComponent(item.category)}`}
                className="flex h-14 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto max-w-7xl px-4 text-sm text-slate-500 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} MATLYNX. B2B construction materials marketplace.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
