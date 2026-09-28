import Link from 'next/link';
import { Compass, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FFF7F0] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 text-center space-y-6">
      <div className="w-20 h-20 rounded-3xl bg-white border border-[#F5E6D3] flex items-center justify-center text-[#FF7A3D] mx-auto shadow-sm">
        <Compass className="w-10 h-10 animate-spin" style={{ animationDuration: '10s' }} />
      </div>
      
      <div className="space-y-2 max-w-md">
        <span className="text-[11px] font-mono font-bold tracking-widest text-[#FF7A3D] uppercase">
          404 • Coordinate Disconnect
        </span>
        <h1 className="font-poppins font-black text-3xl text-[#5C3B28] tracking-tight">
          Page Not Located
        </h1>
        <p className="text-xs text-gray-500 font-sans leading-relaxed">
          The requested path or fabrication record could not be identified in the BDFAB cluster.
        </p>
      </div>

      <div className="flex gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Headquarters
        </Link>
      </div>
    </div>
  );
}
