export default function AdminLoading() {
  return (
    <div
      data-testid="admin-skeleton"
      className="p-4 sm:p-6 space-y-6 animate-pulse select-none"
      aria-busy="true"
      aria-label="Loading Admin Control Desk"
    >
      {/* Header Banner */}
      <div className="p-6 bg-[#1C1410] border-3 border-[#FF7A3D] shadow-[4px_4px_0px_#000] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-[#FF7A3D]/40 rounded" />
          <div className="h-8 w-64 bg-[#2B1E17] rounded" />
          <div className="h-3 w-48 bg-[#2B1E17] rounded" />
        </div>
        <div className="h-10 w-36 bg-[#FF7A3D]/30 border border-[#FF7A3D] rounded" />
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-4 bg-[#1C1410] border-2 border-[var(--border-soft)] space-y-2">
            <div className="h-3 w-20 bg-[#2B1E17] rounded" />
            <div className="h-7 w-28 bg-[#FF7A3D]/30 rounded" />
            <div className="h-2 w-16 bg-[#2B1E17] rounded" />
          </div>
        ))}
      </div>

      {/* Main Table / Kanban Workspace Placeholder */}
      <div className="p-6 bg-[#1C1410] border-2 border-[var(--border-soft)] space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-[var(--border-soft)]">
          <div className="h-5 w-40 bg-[#2B1E17] rounded" />
          <div className="h-8 w-24 bg-[#2B1E17] rounded" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 w-full bg-[#140E0A] border border-[var(--border-soft)] rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}
