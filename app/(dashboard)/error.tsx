'use client';

import { useEffect } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Customer dashboard error boundary:', error);
  }, [error]);

  return (
    <div className="p-8 bg-white border border-[#F5E6D3] rounded-3xl text-center max-w-md mx-auto my-12 space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-[#FF7A3D] mx-auto">
        <AlertCircle className="w-7 h-7" />
      </div>
      
      <div className="space-y-1">
        <h3 className="font-poppins font-bold text-base text-[#5C3B28]">
          Dashboard Sync Interrupted
        </h3>
        <p className="text-xs text-gray-500 font-sans">
          Could not complete telemetry exchange for this dashboard panel.
        </p>
      </div>

      <button
        onClick={() => reset()}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8B5E3C] hover:bg-[#FF7A3D] text-white text-xs font-bold rounded-xl cursor-pointer transition-all shadow-xs"
      >
        <RefreshCw className="w-4 h-4" />
        Retry Dashboard Query
      </button>
    </div>
  );
}
