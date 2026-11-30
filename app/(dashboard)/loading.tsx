export default function DashboardLoading() {
  return (
    <div
      data-testid="dashboard-skeleton"
      className="p-4 sm:p-6 space-y-6 animate-pulse select-none"
      aria-busy="true"
      aria-label="Loading Member Dashboard"
    >
      {/* User Header Profile Skeleton */}
      <div className="p-6 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] shadow-[4px_4px_0px_var(--shadow-color)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-[#FFB84D]/30 border-2 border-[var(--border-main)] rounded-full" />
          <div className="space-y-2">
            <div className="h-6 w-48 bg-[var(--bg-surface-warm)] rounded" />
            <div className="h-4 w-32 bg-[var(--bg-surface-warm)] rounded" />
          </div>
        </div>
        <div className="h-9 w-32 bg-[#FF7A3D]/30 border-2 border-[var(--border-main)] rounded" />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="p-4 bg-[var(--bg-surface)] border-2 border-[var(--border-main)] space-y-2 shadow-[2px_2px_0px_var(--shadow-color)]">
            <div className="h-3 w-24 bg-[var(--bg-surface-warm)] rounded" />
            <div className="h-7 w-20 bg-[#FF7A3D]/30 rounded" />
          </div>
        ))}
      </div>

      {/* Recent Orders List Skeleton */}
      <div className="p-6 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] space-y-4">
        <div className="h-5 w-36 bg-[var(--bg-surface-warm)] rounded pb-2 border-b border-[var(--border-soft)]" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] flex justify-between items-center rounded">
              <div className="space-y-1.5">
                <div className="h-4 w-32 bg-[var(--bg-surface)] rounded" />
                <div className="h-3 w-48 bg-[var(--bg-surface)] rounded" />
              </div>
              <div className="h-6 w-20 bg-[#FF7A3D]/20 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
