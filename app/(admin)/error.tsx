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
    <div className="p-8 bg-[#1C1410] border border-red-500/20 rounded-3xl text-center max-w-md mx-auto my-12 space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 mx-auto">
        <AlertOctagon className="w-7 h-7" />
      </div>
      
      <div className="space-y-1">
        <h3 className="font-poppins font-bold text-base text-[#FFF7F0]">
          Admin Control Interrupt
        </h3>
        <p className="text-xs text-gray-400 font-sans">
          An exception occurred while resolving administration data telemetry.
        </p>
      </div>

      <button
        onClick={() => reset()}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-xs font-bold rounded-xl cursor-pointer hover:shadow-lg transition-all"
      >
        <RotateCcw className="w-4 h-4" />
        Reset Console View
      </button>
    </div>
  );
}
