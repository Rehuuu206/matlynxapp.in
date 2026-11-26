import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import Brand from '@/components/Brand';
import { MenuDrawer } from '@/components/MenuDrawer';
import { LiquidGlassNav } from '@/components/LiquidGlassNav';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/contexts/ProfileContext';

const AppLayout: React.FC = () => {
  const { user } = useAuth();
  const { profile } = useProfile();

  if (!user) {
    return <Outlet />;
  }

  const role = user.role;
  const home = role === 'dealer' ? '/dealer' : '/marketplace';
  const roleLabel = role === 'dealer' ? 'Dealer' : 'Contractor';

  return (
    <div className="flex min-h-screen flex-col bg-[#faf8f5] text-stone-900 selection:bg-stone-900 selection:text-white">
      {/* Top Header matching reference design */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-stone-200/70 bg-[#faf8f5]/95 px-4 backdrop-blur-md transition-all sm:px-6">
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

      {/* Main Page Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-3 pb-32 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      {/* Fade Blur Scroll Mask: listings blur gracefully as user scrolls behind the dock */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-28 bg-gradient-to-t from-[#faf8f5] via-[#faf8f5]/75 to-transparent backdrop-blur-[5px]"
        style={{
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 100%)',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Bottom Floating Liquid Glass Navigation Bar with iOS Slide Animation */}
      <LiquidGlassNav />
    </div>
  );
};

export default AppLayout;
