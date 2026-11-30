'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function QuotesRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab') || 'quotes';
    router.replace(`/dashboard/uploads?tab=${tab}`);
  }, [router, searchParams]);

  return (
    <div className="p-12 text-center text-xs font-mono text-[var(--text-muted)] flex flex-col items-center justify-center gap-2">
      <div className="w-6 h-6 border-2 border-[#FF7A3D] border-t-transparent animate-spin rounded-full" />
      <span>Redirecting to your unified Uploads & Quotes dashboard...</span>
    </div>
  );
}

export default function DeprecatedQuotesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-[var(--text-muted)]">Loading...</div>}>
      <QuotesRedirect />
    </Suspense>
  );
}
