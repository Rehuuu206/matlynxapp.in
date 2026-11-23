import { useEffect, useState } from 'react';

/**
 * Brief loading window so skeleton layouts can render before localStorage
 * content appears. Kept short: data is local and synchronous.
 */
export function useInitialLoading(delay = 160): boolean {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), delay);
    return () => window.clearTimeout(timer);
  }, [delay]);

  return isLoading;
}
