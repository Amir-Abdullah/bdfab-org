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
    <div className="min-h-[50vh] flex flex-col justify-center items-center py-16 px-4 text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 mx-auto">
        <AlertTriangle className="w-7 h-7" />
      </div>
      
      <div className="space-y-1 max-w-sm">
        <h3 className="font-poppins font-bold text-base text-[#5C3B28]">
          Catalog Connection Issue
        </h3>
        <p className="text-xs text-gray-500 font-sans">
          Could not process product or quotation information.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8B5E3C] hover:bg-[#FF7A3D] text-white text-xs font-bold rounded-xl cursor-pointer transition-all shadow-xs"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Request
        </button>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-[#F5E6D3] text-[#8B5E3C] hover:text-[#FF7A3D] text-xs font-bold rounded-xl transition-all"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
