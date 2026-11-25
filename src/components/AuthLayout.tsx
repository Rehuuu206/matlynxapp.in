import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import Brand from '@/components/Brand';

/* ---------- Shared form styles (used by both login and register) ---------- */

export const authLabel = 'mb-1.5 block text-sm font-medium text-[#1f2937]';

export const authField =
  'h-12 w-full rounded-xl border border-[#d9d2c4] bg-[#fbf9f5] px-4 text-[15px] text-[#111827] placeholder:text-[#9ca3af] transition-colors focus:border-[#1d4ed8] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]/20';

export const authPrimaryButton =
  'h-12 w-full rounded-xl bg-[#111c2e] px-4 text-[15px] font-semibold text-white shadow-sm hover:bg-[#0b1420] active:scale-[0.99] transition-all disabled:cursor-wait disabled:bg-[#4b5563] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111c2e] focus-visible:ring-offset-2';

export const authGoogleButton =
  'flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-[#d9d2c4] bg-white px-4 text-[15px] font-medium text-[#111827] shadow-sm hover:bg-[#faf7f1] active:scale-[0.99] transition-all disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2';

export const authErrorText = 'mt-1.5 text-xs font-medium text-[#b91c1c]';

export const authIconButton =
  'absolute right-3 top-1/2 -translate-y-1/2 rounded-md text-[#6b7280] hover:text-[#374151] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]';

/* ---------- Small building blocks ---------- */

export const AuthDivider: React.FC<{ label?: string }> = ({ label = 'or use email' }) => (
  <div className="my-6 flex items-center gap-3" aria-hidden="true">
    <span className="h-px flex-1 bg-[#e4ded3]" />
    <span className="text-xs font-medium uppercase tracking-wider text-[#78716c]">{label}</span>
    <span className="h-px flex-1 bg-[#e4ded3]" />
  </div>
);

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => (
  <div className="min-h-screen w-full bg-[#f6f3eb] flex flex-col lg:flex-row">
    {/* Left Visual Hero panel */}
    <div className="relative min-h-[300px] h-[38vh] sm:h-[42vh] lg:h-auto lg:w-[48%] xl:w-[50%] lg:min-h-screen overflow-hidden shrink-0">
      <img
        src="/login-bg.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-center blur-[1px] brightness-[0.88] contrast-[1.05]"
      />
      {/* Subtle tint overlay for crystal clear contrast */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-black/40" />

      {/* Brand logo at top left - clean, no background or shadow box */}
      <div className="absolute left-6 top-6 z-20 md:left-10 md:top-8">
        <Link
          to="/"
          aria-label="MATLYNX home"
          className="inline-flex items-center rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Brand
            tone="white"
            markClassName="h-9 w-9 shadow-none ring-0"
            wordmarkClassName="text-xl font-bold tracking-[0.03em] text-white"
          />
        </Link>
      </div>

      {/* Centered Hello! text */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-4 overflow-visible pointer-events-none select-none">
        <div className="relative flex items-center justify-center overflow-visible">
          <h1
            className={cn(
              'hello-script hello-write text-white',
              'text-7xl sm:text-8xl md:text-9xl lg:text-[10rem] xl:text-[11.5rem]',
              'leading-none tracking-normal',
              '[text-shadow:0_4px_30px_rgba(0,0,0,0.45)]'
            )}
          >
            Hello!
          </h1>
        </div>
      </div>
    </div>

    {/* Right Form column - scales cleanly with zoom in and out */}
    <div className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12 md:px-10 lg:px-12 xl:px-16 overflow-y-auto">
      <div className="w-full max-w-[480px]">
        <div className="rounded-2xl border border-[#e4ded3] bg-white/95 p-6 sm:p-8 md:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.05)] backdrop-blur-sm">
          {children}
        </div>
      </div>
    </div>
  </div>
);

export default AuthLayout;
