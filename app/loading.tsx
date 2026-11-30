export default function RootLoading() {
  return (
    <div
      data-testid="cold-start-skeleton"
      className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] p-4 sm:p-6 md:p-8 animate-pulse space-y-8"
      aria-busy="true"
      aria-label="Loading BDFAB Platform"
    >
      {/* Top Progress & Branding Indicator */}
      <div className="max-w-7xl mx-auto flex items-center justify-between py-4 border-b-2 border-[var(--border-soft)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#FF7A3D]/20 border-2 border-[var(--border-main)] rounded animate-pulse" />
          <div className="h-6 w-32 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded" />
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-[#FF7A3D] border-t-transparent animate-spin" />
          <span className="font-pixel text-xs text-[#FF7A3D] uppercase tracking-widest font-bold">
            Initializing BDFAB Node...
          </span>
        </div>
      </div>

      {/* Hero Skeleton Block */}
      <section
        id="hero-skeleton"
        data-block="hero-skeleton"
        className="max-w-7xl mx-auto p-8 sm:p-12 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] shadow-[4px_4px_0px_var(--shadow-color)] space-y-4"
      >
        <div className="h-4 w-28 bg-[#FF7A3D]/30 rounded" />
        <div className="h-10 sm:h-12 w-3/4 max-w-xl bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded" />
        <div className="h-4 w-full max-w-md bg-[var(--bg-surface-warm)] rounded" />
        <div className="flex gap-4 pt-4">
          <div className="h-11 w-36 bg-[#FF7A3D]/40 border-2 border-[var(--border-main)] rounded" />
          <div className="h-11 w-36 bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] rounded" />
        </div>
      </section>

      {/* Card Grid Skeleton Block */}
      <section
        id="card-grid-skeleton"
        data-block="card-grid-skeleton"
        className="max-w-7xl mx-auto space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="h-6 w-48 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded" />
          <div className="h-4 w-24 bg-[var(--bg-surface-warm)] rounded" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-[var(--bg-surface)] border-2 border-[var(--border-main)] p-4 shadow-[3px_3px_0px_var(--shadow-color)] space-y-3"
            >
              <div className="aspect-[4/3] w-full bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded" />
              <div className="h-4 w-3/4 bg-[var(--bg-surface-warm)] rounded" />
              <div className="h-3 w-1/2 bg-[var(--bg-surface-warm)] rounded" />
              <div className="flex justify-between items-center pt-2 border-t border-[var(--border-soft)]">
                <div className="h-5 w-20 bg-[#FF7A3D]/20 rounded" />
                <div className="h-8 w-16 bg-[#FF7A3D]/40 rounded border border-[var(--border-main)]" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Skeleton Block */}
      <footer
        id="footer-skeleton"
        data-block="footer-skeleton"
        className="max-w-7xl mx-auto pt-8 border-t-2 border-[var(--border-soft)] flex flex-wrap justify-between items-center gap-4 text-xs font-mono text-[var(--text-muted)]"
      >
        <div className="h-4 w-40 bg-[var(--bg-surface-warm)] rounded" />
        <div className="h-4 w-60 bg-[var(--bg-surface-warm)] rounded" />
      </footer>
    </div>
  );
}
