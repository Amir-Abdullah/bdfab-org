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
    <div className="p-8 pixel-box bg-[var(--bg-surface)] text-center max-w-md mx-auto my-12 space-y-4">
      <div className="w-14 h-14 bg-orange-100 border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] flex items-center justify-center text-[#FF7A3D] mx-auto">
        <AlertCircle className="w-7 h-7" />
      </div>
      
      <div className="space-y-1">
        <h3 className="font-pixel font-bold text-xl text-[var(--text-primary)] uppercase">
          Dashboard Sync Interrupted
        </h3>
        <p className="text-xs text-[var(--text-muted)] font-sans">
          Could not complete telemetry exchange for this dashboard panel.
        </p>
      </div>

      <button
        onClick={() => reset()}
        className="pixel-btn text-xs inline-flex items-center gap-2"
      >
        <RefreshCw className="w-4 h-4" />
        <span>Retry Dashboard Query</span>
      </button>
    </div>
  );
}
