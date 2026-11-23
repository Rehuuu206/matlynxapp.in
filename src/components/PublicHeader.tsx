import { Link } from 'react-router-dom';
import Brand from '@/components/Brand';

const PublicHeader = () => (
  <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-white">
    <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
      >
        <Brand />
      </Link>

      <div className="flex items-center gap-2">
        <Link
          to="/login"
          className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Log In
        </Link>
        <Link
          to="/register"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Register
        </Link>
      </div>
    </div>
  </header>
);

export default PublicHeader;
