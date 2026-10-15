import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="w-full max-w-md pixel-box p-6 sm:p-8 space-y-6 bg-[var(--bg-surface)]">
        <div className="text-center">
          <Link href="/" className="inline-block group">
            <div className="bg-[#FFB84D] text-[#1C1410] px-4 py-1.5 border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] font-pixel text-2xl font-black tracking-wider group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform inline-block">
              👾 BDFAB
            </div>
            <div className="text-[10px] text-[#FF7A3D] font-pixel font-bold tracking-widest uppercase mt-2">
              From Idea to Physical Reality
            </div>
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
