import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  PlusSquare,
  ReceiptText,
  Store,
  UserRound,
} from 'lucide-react';
import Brand from '@/components/Brand';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/contexts/ProfileContext';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

interface NavItem {
  label: string;
  to: string;
  end?: boolean;
}

const DESKTOP_LINKS: Record<UserRole, NavItem[]> = {
  contractor: [
    { label: 'Marketplace', to: '/marketplace' },
    { label: 'My Inquiries', to: '/inquiries' },
    { label: 'Profile', to: '/contractor/profile' },
  ],
  dealer: [
    { label: 'Dashboard', to: '/dealer', end: true },
    { label: 'My Materials', to: '/dealer#materials' },
    { label: '+ Add Material', to: '/dealer/materials/new' },
    { label: 'Shop Profile', to: '/dealer/profile' },
  ],
};

const MOBILE_TABS: Record<
  UserRole,
  { label: string; to: string; icon: typeof Store; end?: boolean; shortLabel: string }[]
> = {
  contractor: [
    { label: 'Marketplace', shortLabel: 'Marketplace', to: '/marketplace', icon: Store },
    { label: 'My Inquiries', shortLabel: 'Inquiries', to: '/inquiries', icon: ReceiptText },
    { label: 'Profile', shortLabel: 'Profile', to: '/contractor/profile', icon: UserRound },
  ],
  dealer: [
    { label: 'Dashboard', shortLabel: 'Dashboard', to: '/dealer', icon: LayoutDashboard, end: true },
    { label: '+ Add Material', shortLabel: 'Add', to: '/dealer/materials/new', icon: PlusSquare },
    { label: 'Shop Profile', shortLabel: 'Profile', to: '/dealer/profile', icon: UserRound },
  ],
};

const roleLabel = (role: UserRole) => (role === 'dealer' ? 'Dealer' : 'Contractor');

const AppLayout = () => {
  const { user, logout } = useAuth();
  const { profile } = useProfile();
  const navigate = useNavigate();

  if (!user) {
    // Let ProtectedRoute/RequireAuth decide the redirect; the shell needs a signed-in user.
    return <Outlet />;
  }

  const role = user.role;
  const displayName = profile?.fullName || user.name;
  const home = role === 'dealer' ? '/dealer' : '/marketplace';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Desktop top bar */}
      <header className="sticky top-0 z-30 hidden h-16 border-b border-slate-200 bg-white md:block print:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to={home}
            className="flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Brand />
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1">
            {DESKTOP_LINKS[role].map((item) =>
              item.to.includes('#') ? (
                <Link
                  key={item.label}
                  to={item.to}
                  className="flex h-16 items-center border-b-2 border-transparent px-3 text-sm text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  {item.label}
                </Link>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex h-16 items-center border-b-2 px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2',
                      isActive
                        ? 'border-blue-700 font-semibold text-blue-700'
                        : 'border-transparent text-slate-600 hover:text-slate-900',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-[12rem] truncate text-sm font-medium text-slate-900 lg:block">
              {displayName}
            </span>
            <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              {roleLabel(role)}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 md:hidden print:hidden">
        <Link to={home} className="flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
          <Brand markClassName="h-6 w-6" wordmarkClassName="text-base" />
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
            {roleLabel(role)}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-4 sm:px-6 md:pb-8 md:pt-6 lg:px-8 print:max-w-none print:p-0">
        <Outlet />
      </main>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-3 border-t border-slate-200 bg-white md:hidden print:hidden"
      >
        {MOBILE_TABS[role].map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.label}
              to={tab.to}
              end={tab.end}
              aria-label={tab.label}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-1 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600',
                  isActive ? 'font-semibold text-blue-700' : 'text-slate-500',
                )
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {tab.shortLabel}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default AppLayout;
