import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import Brand from '@/components/Brand';

/**
 * Split sign-in shell matching the reference:
 * - Desktop: full-height background photo on the left with the MATLYNX logo and
 *   an animated "Hello!"; cream form column on the right.
 * - Mobile: photo band on top, form stacked below.
 */

/* ---------- Shared form styles (used by both login and register) ---------- */

export const authLabel = 'mb-2 block text-sm font-medium text-[#1f2937]';

export const authField =
  'h-12 w-full rounded-xl border border-[#d9d2c4] bg-[#f4f0e8] px-4 text-[15px] text-[#111827] placeholder:text-[#9ca3af] focus:border-[#1d4ed8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]/30';

export const authPrimaryButton =
  'h-12 w-full rounded-xl bg-[#111c2e] px-4 text-[15px] font-semibold text-white hover:bg-[#0b1420] disabled:cursor-wait disabled:bg-[#4b5563] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111c2e] focus-visible:ring-offset-2';

export const authGoogleButton =
  'flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-[#e5dfd3] bg-white px-4 text-[15px] font-medium text-[#111827] hover:bg-[#faf7f1] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2';

export const authErrorText = 'mt-1.5 text-xs font-medium text-[#b91c1c]';

export const authIconButton =
  'absolute right-3 top-1/2 -translate-y-1/2 rounded-md text-[#6b7280] hover:text-[#374151] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]';

/* ---------- Small building blocks ---------- */

export const AuthDivider: React.FC<{ label?: string }> = ({ label = 'or use email' }) => (
  <div className="my-6 flex items-center gap-3" aria-hidden="true">
    <span className="h-px flex-1 bg-[#e0d9cc]" />
    <span className="text-sm text-[#6b7280]">{label}</span>
    <span className="h-px flex-1 bg-[#e0d9cc]" />
  </div>
);

const Sparkle: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 1.5c.7 5.6 2.9 7.8 8.5 8.5-5.6.7-7.8 2.9-8.5 8.5-.7-5.6-2.9-7.8-8.5-8.5C9.1 9.3 11.3 7.1 12 1.5Z" />
  </svg>
);

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => (
  <div className="min-h-screen w-full bg-[#f7f4ee] md:flex">
    {/* Photo panel */}
    <div className="relative h-[42vh] w-full overflow-hidden md:h-auto md:w-1/2 md:min-h-screen">
      <img
        src="/login-bg.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full scale-105 object-cover object-center blur-[5px]"
      />
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6">
        <Link
          to="/"
          aria-label="MATLYNX home"
          className="absolute left-6 top-6 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:left-9 md:top-8"
        >
          <Brand
            tone="white"
            markClassName="h-9 w-9"
            wordmarkClassName="text-xl font-bold tracking-[0.02em]"
          />
        </Link>

        <h1
          className={cn(
            'hello-script hello-write inline-block px-4 py-5 text-white',
            'text-6xl leading-[1.15] md:text-[7.5rem]',
            '[text-shadow:0_6px_26px_rgba(0,0,0,0.35)]'
          )}
        >
          Hello!
        </h1>
      </div>
    </div>

    {/* Form column */}
    <div className="relative flex w-full items-center justify-center px-6 py-10 md:w-1/2 md:min-h-screen md:px-10">
      <div className="w-full max-w-[420px]">{children}</div>
      <Sparkle className="pointer-events-none absolute bottom-6 right-6 h-7 w-7 text-[#cdc6b8]" />
    </div>
  </div>
);

export default AuthLayout;
