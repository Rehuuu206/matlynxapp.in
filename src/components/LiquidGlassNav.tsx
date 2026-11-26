import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, MessageSquare, Receipt, UserRound } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

interface TabItem {
  id: string;
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const LiquidGlassNav: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const navRef = useRef<HTMLDivElement>(null);
  const [isSliding, setIsSliding] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const role = user?.role || 'contractor';
  const profilePath = role === 'dealer' ? '/dealer/profile' : '/contractor/profile';

  const tabs: TabItem[] = [
    {
      id: 'marketplace',
      label: 'Marketplace',
      to: role === 'dealer' ? '/dealer' : '/marketplace',
      icon: Home,
    },
    {
      id: 'inquiries',
      label: 'Inquiries',
      to: '/inquiries',
      icon: MessageSquare,
    },
    {
      id: 'orders',
      label: 'Orders',
      to: '/orders',
      icon: Receipt,
    },
    {
      id: 'profile',
      label: 'Profile',
      to: profilePath,
      icon: UserRound,
    },
  ];

  // Determine active index based on route
  const getActiveIndex = () => {
    const current = location.pathname;
    if (current.startsWith('/orders')) return 2;
    if (current.startsWith('/inquiries')) return 1;
    if (current.includes('profile')) return 3;
    return 0; // Default marketplace
  };

  const activeIndex = getActiveIndex();
  const displayedIndex = hoveredIndex !== null ? hoveredIndex : activeIndex;

  // Touch slide gesture support
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!navRef.current) return;
    setIsSliding(true);
    const rect = navRef.current.getBoundingClientRect();
    const touchX = e.touches[0].clientX - rect.left;
    const tabWidth = rect.width / tabs.length;
    const targetIndex = Math.min(Math.max(0, Math.floor(touchX / tabWidth)), tabs.length - 1);
    setHoveredIndex(targetIndex);
  };

  const handleTouchEnd = () => {
    if (hoveredIndex !== null && hoveredIndex !== activeIndex) {
      navigate(tabs[hoveredIndex].to);
    }
    setIsSliding(false);
    setHoveredIndex(null);
  };

  return (
    <nav
      ref={navRef}
      aria-label="Liquid Glass Bottom Navigation"
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        // Explicit inline styles to guarantee browser support for liquid glass
        backgroundColor: 'rgba(255, 255, 255, 0.42)',
        WebkitBackdropFilter: 'blur(24px) saturate(190%)',
        backdropFilter: 'blur(24px) saturate(190%)',
        border: '1px solid rgba(255, 255, 255, 0.65)',
        boxShadow:
          '0 12px 36px 0 rgba(0, 0, 0, 0.1), 0 2px 8px 0 rgba(0, 0, 0, 0.04), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.04)',
      }}
      className={cn(
        'fixed bottom-5 left-1/2 -translate-x-1/2 z-40',
        'w-[92%] max-w-sm sm:max-w-md',
        'rounded-full p-1.5',
        'select-none transition-all duration-300'
      )}
    >
      <div className="relative flex items-center justify-between">
        {/* iOS-Style Sliding Active Pill Indicator */}
        <div
          className={cn(
            'absolute top-0 bottom-0 rounded-full pointer-events-none',
            isSliding ? 'transition-none' : 'transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]'
          )}
          style={{
            width: `${100 / tabs.length}%`,
            left: `${(displayedIndex * 100) / tabs.length}%`,
            backgroundColor: 'rgba(0, 0, 0, 0.07)',
            border: '1px solid rgba(255, 255, 255, 0.55)',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05), inset 0 1px 1px rgba(255, 255, 255, 0.8)',
            WebkitBackdropFilter: 'blur(8px)',
            backdropFilter: 'blur(8px)',
          }}
        />

        {/* Tab Buttons */}
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          const isHoveredOrActive = idx === displayedIndex;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.to)}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={cn(
                'relative z-10 flex flex-1 flex-col items-center justify-center py-1.5 px-2',
                'rounded-full transition-transform duration-150 active:scale-95',
                'focus-visible:outline-none'
              )}
            >
              <Icon
                className={cn(
                  'h-5 w-5 transition-colors duration-200',
                  isHoveredOrActive
                    ? 'text-stone-900 stroke-[2.3]'
                    : 'text-stone-500 stroke-[1.8]'
                )}
              />
              <span
                className={cn(
                  'mt-0.5 text-[11px] font-medium transition-colors duration-200',
                  isHoveredOrActive ? 'font-semibold text-stone-900' : 'text-stone-500'
                )}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
