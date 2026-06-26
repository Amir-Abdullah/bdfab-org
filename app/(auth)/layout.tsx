'use client';

import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FFF7F0] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md bg-white rounded-[20px] p-8 shadow-lg border border-[#F5E6D3] space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-block">
            <span className="font-poppins font-extrabold text-3xl tracking-wider bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] bg-clip-text text-transparent">
              BDFAB
            </span>
            <div className="text-[10px] text-[#FF7A3D] font-bold tracking-widest uppercase -mt-0.5">
              From Idea to Reality
            </div>
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
