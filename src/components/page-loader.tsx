'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function PageLoader() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 200);
    return () => clearTimeout(timer);
  }, [pathname]);

  if (!loading) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/20 backdrop-blur-[1px]">
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/95 shadow-xl">
        <span className="absolute h-10 w-10 animate-ping rounded-full bg-emerald-400/25" />
        <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-500 border-r-emerald-400" />
      </div>
    </div>
  );
}
