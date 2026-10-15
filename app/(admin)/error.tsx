'use client';

import { useEffect } from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Admin portal boundary caught error:', error);
  }, [error]);

  return (
    <div className="p-8 bg-[#1C1410] border-3 border-red-500 shadow-[4px_4px_0px_#000] text-center max-w-md mx-auto my-12 space-y-4">
      <div className="w-14 h-14 bg-red-950/60 border-2 border-red-500 flex items-center justify-center text-red-400 mx-auto">
        <AlertOctagon className="w-7 h-7" />
      </div>
      
      <div className="space-y-1">
        <h3 className="font-pixel font-bold text-xl text-white uppercase">
          Admin Control Interrupt
        </h3>
        <p className="text-xs text-gray-400 font-sans">
          An exception occurred while resolving administration data telemetry.
        </p>
      </div>

      <button
        onClick={() => reset()}
        className="pixel-btn text-xs inline-flex items-center gap-2"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Reset Console View</span>
      </button>
    </div>
  );
}
