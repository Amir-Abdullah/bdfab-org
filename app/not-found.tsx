import Link from 'next/link';
import { Compass, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 text-center space-y-6 transition-colors duration-200">
      <div className="w-20 h-20 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] shadow-[4px_4px_0px_var(--shadow-color)] flex items-center justify-center text-[#FF7A3D] mx-auto">
        <Compass className="w-10 h-10 animate-spin" style={{ animationDuration: '10s' }} />
      </div>
      
      <div className="space-y-2 max-w-md">
        <span className="pixel-badge pixel-badge-orange text-[10px]">
          404 • SIGNAL DISCONNECT
        </span>
        <h1 className="font-pixel font-bold text-3xl sm:text-4xl text-[var(--text-primary)] uppercase tracking-tight">
          Page Not Located
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-sans leading-relaxed">
          The requested path or fabrication record could not be identified in the BDFAB digital cluster.
        </p>
      </div>

      <div className="flex gap-3 pt-2">
        <Link
          href="/"
          className="pixel-btn text-xs sm:text-sm flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Headquarters</span>
        </Link>
      </div>
    </div>
  );
}
