export default function ShopLoading() {
  return (
    <div
      data-testid="shop-catalog-skeleton"
      className="min-h-screen bg-[var(--bg-primary)] p-4 sm:p-6 lg:p-8 animate-pulse space-y-6 select-none"
      aria-busy="true"
      aria-label="Loading Storefront Catalog"
    >
      {/* Search & Banner Bar Skeleton */}
      <div className="max-w-7xl mx-auto bg-[var(--bg-surface)] p-6 border-3 border-[var(--border-main)] shadow-[4px_4px_0px_var(--shadow-color)] space-y-4">
        <div className="h-4 w-32 bg-[#FF7A3D]/30 rounded" />
        <div className="h-8 w-64 bg-[var(--bg-surface-warm)] rounded" />
        <div className="h-10 w-full max-w-2xl bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded" />
      </div>

      {/* Main Layout Area: Sidebar Skeleton + Product Cards */}
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Sticky Sidebar Skeleton */}
        <aside className="hidden lg:block w-72 shrink-0 bg-[var(--bg-surface)] p-5 border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] space-y-6">
          <div className="h-5 w-24 bg-[#FF7A3D]/30 rounded" />
          <div className="space-y-3 pt-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-4 h-4 bg-[var(--bg-surface-warm)] rounded" />
                <div className="h-3 w-28 bg-[var(--bg-surface-warm)] rounded" />
              </div>
            ))}
          </div>
          <div className="h-4 w-20 bg-[var(--bg-surface-warm)] rounded pt-2" />
          <div className="h-8 w-full bg-[var(--bg-surface-warm)] rounded" />
        </aside>

        {/* Product Grid Area Skeleton */}
        <div className="flex-1 w-full space-y-4">
          <div className="bg-[var(--bg-surface)] p-4 border-2 border-[var(--border-main)] flex justify-between items-center shadow-[2px_2px_0px_var(--shadow-color)]">
            <div className="h-4 w-36 bg-[var(--bg-surface-warm)] rounded" />
            <div className="h-6 w-28 bg-[var(--bg-surface-warm)] rounded" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-[var(--bg-surface)] border-2 border-[var(--border-main)] p-4 shadow-[3px_3px_0px_var(--shadow-color)] space-y-3"
              >
                <div className="aspect-[4/3] w-full bg-[var(--bg-surface-warm)] rounded border border-[var(--border-soft)]" />
                <div className="h-4 w-3/4 bg-[var(--bg-surface-warm)] rounded" />
                <div className="h-3 w-1/2 bg-[var(--bg-surface-warm)] rounded" />
                <div className="flex justify-between items-center pt-3 border-t border-[var(--border-soft)]">
                  <div className="h-5 w-20 bg-[#FF7A3D]/20 rounded" />
                  <div className="h-8 w-8 bg-[#FF7A3D]/30 rounded border border-[var(--border-main)]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
