import React from 'react';
import { Link } from 'react-router-dom';
import Brand from '@/components/Brand';

interface AuthShellProps {
  title: string;
  subtitle: string;
  /** Small line above the title, e.g. the signup step. */
  eyebrow?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Brand header plus the white card shared by every signed-out screen. */
const AuthShell: React.FC<AuthShellProps> = ({ title, subtitle, eyebrow, children, footer }) => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
    <Link
      to="/"
      className="mb-6 flex flex-col items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
    >
      <Brand markClassName="h-9 w-9" wordmarkClassName="text-xl" />
      <span className="mt-2 text-sm text-slate-600">Construction Materials Marketplace</span>
    </Link>

    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
      {eyebrow && <p className="text-xs font-medium text-slate-500">{eyebrow}</p>}
      <h1 className="text-xl font-bold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>

      {children}

      {footer && <div className="mt-5 text-center text-sm text-slate-600">{footer}</div>}
    </div>
  </div>
);

export default AuthShell;
