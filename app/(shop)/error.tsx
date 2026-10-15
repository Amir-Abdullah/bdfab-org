'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function ShopError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Commerce route boundary caught error:', error);
  }, [error]);

  return (
    <div className="min-h-[50vh] flex flex-col justify-center items-center py-16 px-4 text-center space-y-4 font-sans bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      <div className="w-14 h-14 bg-red-100 border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] flex items-center justify-center text-red-600 mx-auto">
        <AlertTriangle className="w-7 h-7" />
      </div>
      
      <div className="space-y-1 max-w-sm">
        <h3 className="font-pixel font-bold text-xl text-[var(--text-primary)] uppercase">
          Catalog Connection Issue
        </h3>
        <p className="text-xs text-[var(--text-muted)] font-sans">
          Could not process product or quotation information.
        </p>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          onClick={() => reset()}
          className="pixel-btn text-xs flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry Request</span>
        </button>
        <Link
          href="/products"
          className="pixel-btn-outline text-xs flex items-center gap-2"
        >
          <span>Browse Products</span>
        </Link>
      </div>
    </div>
  );
}
