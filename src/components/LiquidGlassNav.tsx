import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, LayoutGrid, MessageSquare, Receipt, UserRound } from 'lucide-react';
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

  const [isDragging, setIsDragging] = useState(false);
  const [dragProgress, setDragProgress] = useState<number | null>(null);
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
      id: 'category',
      label: 'Category',
      to: '/categories',
      icon: LayoutGrid,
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
    if (current.includes('profile')) return 4;
    if (current.startsWith('/orders')) return 3;
    if (current.startsWith('/inquiries')) return 2;
    if (current.startsWith('/categories')) return 1;
    return 0; // Default marketplace
  };

  const activeIndex = getActiveIndex();

  // Unified fluid iOS hold-and-swipe touch/pointer gesture
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!navRef.current) return;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setIsDragging(true);
    const rect = navRef.current.getBoundingClientRect();
    const touchX = e.clientX - rect.left;
    const tabWidth = rect.width / tabs.length;
    const progress = Math.max(0, Math.min(tabs.length - 1, (touchX - tabWidth / 2) / tabWidth));
    setDragProgress(progress);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    const touchX = e.clientX - rect.left;
    const tabWidth = rect.width / tabs.length;
    // Fluid continuous offset tracking finger in real time
    const progress = Math.max(0, Math.min(tabs.length - 1, (touchX - tabWidth / 2) / tabWidth));
    setDragProgress(progress);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore if pointer capture was already released
    }
    if (dragProgress !== null) {
      const nearest = Math.round(dragProgress);
      if (nearest !== activeIndex && tabs[nearest]) {
        navigate(tabs[nearest].to);
      }
    }
    setIsDragging(false);
    setDragProgress(null);
  };

  // Compute displayed position
  const activePosition =
    dragProgress !== null
      ? dragProgress
      : hoveredIndex !== null
      ? hoveredIndex
      : activeIndex;

  const currentTabHighlight = Math.round(activePosition);

  return (
    <nav
      ref={navRef}
      aria-label="Liquid Glass Bottom Navigation"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        // 100% Fully transparent with backdrop blur
        backgroundColor: 'transparent',
        WebkitBackdropFilter: 'blur(20px)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(0, 0, 0, 0.08)',
        boxShadow:
          '0 8px 32px 0 rgba(0, 0, 0, 0.06), inset 0 1px 1px 0 rgba(255, 255, 255, 0.4)',
        touchAction: 'none',
      }}
      className={cn(
        'fixed bottom-5 left-1/2 -translate-x-1/2 z-40',
        'w-[92%] max-w-sm sm:max-w-md',
        'rounded-full p-1.5',
        'select-none transition-all duration-300'
      )}
    >
      <div className="relative flex items-center justify-between">
        {/* iOS-Style Fluid Sliding Active Pill Indicator */}
        <div
          className={cn(
            'absolute top-0 bottom-0 rounded-full pointer-events-none',
            isDragging
              ? 'transition-none scale-x-[1.04]'
              : 'transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]'
          )}
          style={{
            width: `${100 / tabs.length}%`,
            left: `${(activePosition * 100) / tabs.length}%`,
            backgroundColor: 'rgba(0, 0, 0, 0.07)',
            border: '1px solid rgba(0, 0, 0, 0.04)',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
            WebkitBackdropFilter: 'blur(8px)',
            backdropFilter: 'blur(8px)',
          }}
        />

        {/* Tab Buttons */}
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          const isSelected = idx === currentTabHighlight;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (!isDragging) navigate(tab.to);
              }}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={cn(
                'relative z-10 flex flex-1 flex-col items-center justify-center py-1.5 px-1 sm:px-2',
                'rounded-full transition-transform duration-150 active:scale-95',
                'focus-visible:outline-none'
              )}
            >
              <Icon
                className={cn(
                  'h-5 w-5 transition-colors duration-200',
                  isSelected
                    ? 'text-stone-900 stroke-[2.3]'
                    : 'text-stone-600 stroke-[1.8]'
                )}
              />
              <span
                className={cn(
                  'mt-0.5 text-[10px] sm:text-[11px] font-medium transition-colors duration-200 truncate max-w-full',
                  isSelected ? 'font-bold text-stone-900' : 'text-stone-600'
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
