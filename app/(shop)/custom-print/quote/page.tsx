'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function QuoteRedirectHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const id = searchParams.get('id') || searchParams.get('quotationId');
    if (id) {
      router.replace(`/custom-print/quote/${id}`);
    } else {
      router.replace('/dashboard/quotes');
    }
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-[#FFF7F0] flex flex-col items-center justify-center p-8 gap-3">
      <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin" />
      <p className="text-xs font-bold text-[#8B5E3C] font-mono">Routing to quotation details...</p>
    </div>
  );
}

export default function CustomPrintQuoteIndexPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FFF7F0] flex flex-col items-center justify-center p-8 gap-3">
        <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-[#8B5E3C] font-mono">Loading quotation portal...</p>
      </div>
    }>
      <QuoteRedirectHandler />
    </Suspense>
  );
}
