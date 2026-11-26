import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Brand from '@/components/Brand';
import { MenuDrawer } from '@/components/MenuDrawer';
import { LiquidGlassNav } from '@/components/LiquidGlassNav';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/contexts/ProfileContext';
import { cn } from '@/lib/utils';

const AppLayout: React.FC = () => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const location = useLocation();

  if (!user) {
    return <Outlet />;
  }

  const role = user.role;
  const home = role === 'dealer' ? '/dealer' : '/marketplace';
  const roleLabel = role === 'dealer' ? 'Dealer' : 'Contractor';
  const isMarketplace = location.pathname === '/marketplace' || location.pathname === '/';

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#faf8f5] text-stone-900 selection:bg-stone-900 selection:text-white">
      {/* Top Header: Fixed at the very top, NEVER scrolls */}
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-stone-200/70 bg-[#faf8f5]/95 px-4 backdrop-blur-md transition-all sm:px-6">
        {/* Left: 3-lines Hamburger Menu (opens Terms, Privacy, Settings) */}
        <div className="flex items-center">
          <MenuDrawer />
        </div>

        {/* Center: MATLYNX Brand Mark + Wordmark */}
        <Link
          to={home}
          aria-label="MATLYNX Home"
          className="flex items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
        >
          <Brand markClassName="h-7 w-auto" wordmarkClassName="text-lg font-black tracking-tight" />
        </Link>

        {/* Right: Role indicator badge */}
        <div className="flex items-center justify-end w-10">
          <span className="hidden sm:inline-block rounded-full border border-stone-300 bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700 shadow-2xs">
            {roleLabel}
          </span>
        </div>
      </header>

      {/* Main Body:
          - On Marketplace: flex-1 flex-col overflow-hidden (Marketplace handles its own internal listing scroll)
          - On other pages: flex-1 overflow-y-auto (scrolls normally)
      */}
      <main
        className={cn(
          'relative mx-auto flex w-full max-w-7xl flex-1 flex-col',
          isMarketplace ? 'overflow-hidden' : 'overflow-y-auto px-4 pt-4 pb-32 sm:px-6 lg:px-8'
        )}
      >
        <Outlet />
      </main>

      {/* Floating Liquid Glass Bottom Navigation Bar */}
      <LiquidGlassNav />
    </div>
  );
};

export default AppLayout;
