import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Brand from "@/components/Brand";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
      <Brand markClassName="h-10 w-10" wordmarkClassName="text-xl" />
      <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500">Error 404</p>
      <h1 className="mt-1 text-xl font-bold text-slate-900">This page does not exist</h1>
      <p className="mt-1 max-w-sm text-center text-sm text-slate-600">
        The link may be outdated. Return to the marketplace or your dashboard.
      </p>
      <Link
        to="/"
        className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-stone-900 px-5 text-sm font-semibold text-white hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
      >
        Go to Home
      </Link>
    </div>
  );
};

export default NotFound;
