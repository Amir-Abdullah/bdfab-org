'use client';

import { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Scale, 
  X, 
  RefreshCcw,
  Layers,
  Sparkles,
  Printer,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';

const MOCK_JOBS = [
  {
    id: 'JOB-901',
    jobType: 'CUSTOM_PRINT',
    fileName: 'drone_clamp.stl',
    title: 'drone_clamp.stl',
    customer: 'Imtiaz Rezwan',
    customerName: 'Imtiaz Rezwan',
    status: 'QUEUED',
    printer: 'Prusa i3 MK3S+',
    assignedPrinter: 'Prusa i3 MK3S+',
    material: 'PETG-CF',
    estTime: '3h 15m',
    weight: '28g',
    notes: 'Layer height set to 0.15mm as structural bracket.',
    version: 1,
  },
  {
    id: 'JOB-902',
    jobType: 'CATALOG_PRODUCT',
    fileName: 'Parametric Spiral Hexagon Vase',
    title: 'Parametric Spiral Hexagon Vase',
    customer: 'Arafat Rahman',
    customerName: 'Arafat Rahman',
    status: 'RECEIVED',
    printer: 'Awaiting',
    assignedPrinter: null,
    material: 'PLA Silk Gold',
    estTime: '5h 00m',
    weight: '120g',
    notes: 'Vase mode printing; nozzle temp 215C.',
    version: 1,
  },
  {
    id: 'JOB-903',
    jobType: 'CUSTOM_PRINT',
    fileName: 'prosthetic_socket.obj',
    title: 'prosthetic_socket.obj',
    customer: 'Mariam Begum',
    customerName: 'Mariam Begum',
    status: 'PRINTING',
    printer: 'Prusa i3 MK3S+',
    assignedPrinter: 'Prusa i3 MK3S+',
    material: 'PETG',
    estTime: '8h 30m',
    weight: '142g',
    notes: 'PETG support structures require manual trimming.',
    version: 1,
  },
  {
    id: 'JOB-904',
    jobType: 'CATALOG_PRODUCT',
    fileName: 'Articulated Dragon Toy (MakerWorld)',
    title: 'Articulated Dragon Toy (MakerWorld)',
    customer: 'Fatima Zohra',
    customerName: 'Fatima Zohra',
    status: 'POST_PROCESSING',
    printer: 'Bambu Lab X1-Carbon',
    assignedPrinter: 'Bambu Lab X1-Carbon',
    material: 'PLA Silk Rainbow',
    estTime: '8h 00m',
    weight: '140g',
    notes: 'Quality inspection and support removal in progress.',
    version: 1,
  },
  {
    id: 'JOB-905',
    jobType: 'CUSTOM_PRINT',
    fileName: 'test_cube_calib.stl',
    title: 'test_cube_calib.stl',
    customer: 'Tanvir Hossain',
    customerName: 'Tanvir Hossain',
    status: 'DELIVERED',
    printer: 'Ender 3 V2',
    assignedPrinter: 'Ender 3 V2',
    material: 'PLA',
    estTime: '0h 42m',
    weight: '8g',
    notes: 'Calibration pass completed successfully.',
    version: 1,
  },
  {
    id: 'JOB-906',
    jobType: 'CATALOG_PRODUCT',
    fileName: 'Low-Poly Geometric Planter',
    title: 'Low-Poly Geometric Planter',
    customer: 'Shakib Al Hasan',
    customerName: 'Shakib Al Hasan',
    status: 'QUEUED',
    printer: 'Awaiting',
    assignedPrinter: null,
    material: 'PLA Woodfill',
    estTime: '4h 00m',
    weight: '95g',
    notes: '0.6mm brass nozzle required for woodfill filament.',
    version: 1,
  },
];

const LANES = ['QUEUE', 'PRINTING', 'POST_PROCESSING', 'COMPLETED'];
const PRINTERS_LIST = ['Prusa i3 MK3S+', 'Bambu Lab X1-Carbon', 'Ender 3 V2', 'Ultimaker S5', 'Voron 2.4'];

function mapToKanbanLane(status: string): string {
  const s = (status || '').toUpperCase();
  switch (s) {
    case 'RECEIVED':
    case 'QUEUED':
    case 'QUEUE':
      return 'QUEUE';
    case 'ASSIGNED':
    case 'PRINTING':
      return 'PRINTING';
    case 'QUALITY_CHECK':
    case 'POST_PROCESSING':
      return 'POST_PROCESSING';
    case 'PACKAGING':
    case 'SHIPPED':
    case 'DELIVERED':
    case 'FINISHED':
    case 'COMPLETED':
      return 'COMPLETED';
    default:
      return 'QUEUE';
  }
}

function getLaneTargetStatus(lane: string): string {
  switch (lane) {
    case 'QUEUE':
      return 'QUEUED';
    case 'PRINTING':
      return 'PRINTING';
    case 'POST_PROCESSING':
      return 'POST_PROCESSING';
    case 'COMPLETED':
      return 'DELIVERED';
    default:
      return 'QUEUED';
  }
}

export default function AdminPrintTrackingDesk() {
  const [jobs, setJobs] = useState<any[]>(MOCK_JOBS);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'CUSTOM_PRINT' | 'CATALOG_PRODUCT'>('ALL');
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  const fetchPrintJobs = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/print-tracking');
      const items = res.data?.data || res.data?.items;
      if (Array.isArray(items) && items.length > 0) {
        setJobs(items);
      } else {
        setJobs(MOCK_JOBS);
      }
    } catch {
      setJobs(MOCK_JOBS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      fetchPrintJobs();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const handleUpdateStatus = async (id: string, currentStatus: string, direction: 'forward' | 'backward') => {
    const currentLane = mapToKanbanLane(currentStatus);
    const currIdx = LANES.indexOf(currentLane);
    let nextIdx = direction === 'forward' ? currIdx + 1 : currIdx - 1;
    if (nextIdx < 0 || nextIdx >= LANES.length) return;
    const targetLane = LANES[nextIdx];
    const nextStatus = getLaneTargetStatus(targetLane);

    try {
      const res = await apiClient.patch(`/print-tracking/${id}/status`, { status: nextStatus });
      if (res.data?.success) {
        fetchPrintJobs();
      } else {
        setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: nextStatus } : j)));
      }
    } catch {
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: nextStatus } : j)));
    } finally {
      if (selectedJob && selectedJob.id === id) {
        setSelectedJob((prev: any) => ({ ...prev, status: nextStatus }));
      }
    }
  };

  const handlePrinterChange = async (id: string, printer: string) => {
    try {
      await apiClient.patch(`/print-tracking/${id}/printer`, { printer });
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, printer, assignedPrinter: printer } : j)));
    } catch {
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, printer, assignedPrinter: printer } : j)));
    }

    if (selectedJob && selectedJob.id === id) {
      setSelectedJob((prev: any) => ({ ...prev, printer, assignedPrinter: printer }));
    }
  };

  const handleNotesChange = async (id: string, notes: string) => {
    try {
      await apiClient.patch(`/print-tracking/${id}/notes`, { notes });
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, notes } : j)));
    } catch {
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, notes } : j)));
    }
  };

  const getLaneBadge = (lane: string) => {
    switch (lane) {
      case 'QUEUE':
        return 'pixel-badge pixel-badge-gold';
      case 'PRINTING':
        return 'pixel-badge pixel-badge-orange';
      case 'POST_PROCESSING':
        return 'pixel-badge pixel-badge-cyan';
      case 'COMPLETED':
        return 'pixel-badge pixel-badge-mint';
      default:
        return 'pixel-badge';
    }
  };

  const getLaneTitle = (lane: string) => {
    switch (lane) {
      case 'QUEUE':
        return 'QUEUE (Received / Queued)';
      case 'PRINTING':
        return 'PRINTING (In Production)';
      case 'POST_PROCESSING':
        return 'POST-PROCESSING & QC';
      case 'COMPLETED':
        return 'COMPLETED (Delivered)';
      default:
        return lane;
    }
  };

  const filteredJobs = jobs.filter((j) => {
    if (activeFilter === 'ALL') return true;
    return j.jobType === activeFilter;
  });

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      {/* Upper header */}
      <div className="pixel-box p-6 bg-[#1C1410] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">MANUFACTURING MONITOR</span>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-white uppercase tracking-wide">
            Live Print Tracking Desk
          </h1>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            Real-time multi-bed tracking for custom print quotations and printed store catalog products.
          </p>
        </div>

        <button
          onClick={fetchPrintJobs}
          className="pixel-btn text-xs inline-flex items-center gap-2 self-start sm:self-auto min-h-[44px] cursor-pointer"
        >
          <RefreshCcw className="w-4 h-4" />
          <span>Synchronize Node</span>
        </button>
      </div>

      {/* Filter Tabs: All, Custom Print Jobs, Store Catalog Products */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-soft)] pb-4">
        {[
          { key: 'ALL', label: 'All Print Workloads' },
          { key: 'CUSTOM_PRINT', label: 'Custom 3D Prints (Quotes)' },
          { key: 'CATALOG_PRODUCT', label: 'Store Catalog Products' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key as any)}
            className={`px-4 py-2 text-xs font-pixel uppercase cursor-pointer border-2 transition-all ${
              activeFilter === tab.key
                ? 'bg-[#FF7A3D] text-black border-[#FF7A3D] shadow-[2px_2px_0px_#000]'
                : 'bg-[#1C1410] text-gray-300 border-[var(--border-soft)] hover:border-[#FF7A3D]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="pixel-box p-16 text-center bg-[#1C1410]">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-xs font-pixel text-white uppercase">Indexing live multi-bed manufacturing streams...</p>
        </div>
      ) : (
        /* Kanban Lane structures */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 select-none items-start">
          {LANES.map((lane) => {
            const laneJobs = filteredJobs.filter((j) => mapToKanbanLane(j.status) === lane);
            return (
              <div 
                key={lane}
                className="pixel-box p-4 bg-[#1C1410] flex flex-col space-y-4 min-h-[480px]"
              >
                {/* Lane Header details */}
                <div className="flex justify-between items-center pb-2 border-b border-[var(--border-soft)]">
                  <div className="flex flex-col">
                    <span className={getLaneBadge(lane)}>{lane}</span>
                    <span className="text-[10px] text-gray-400 font-mono mt-1">{getLaneTitle(lane)}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-white px-2 py-0.5 bg-[#120D0A] border border-[var(--border-soft)]">
                    {laneJobs.length}
                  </span>
                </div>

                {/* Cards matching the lane */}
                <div className="space-y-4 overflow-y-auto max-h-[620px] pr-1">
                  {laneJobs.map((job) => {
                    const isCatalog = job.jobType === 'CATALOG_PRODUCT';
                    return (
                      <div 
                        key={job.id}
                        className="bg-[#120D0A] border-2 border-[var(--border-soft)] hover:border-[#FF7A3D] p-4 space-y-3 transition-all cursor-pointer select-none"
                        onClick={() => setSelectedJob(job)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-mono font-bold text-[#FF7A3D]">{job.id}</span>
                            <span className={`text-[9px] font-pixel px-1.5 py-0.5 uppercase inline-block w-fit ${
                              isCatalog ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-purple-950 text-purple-300 border border-purple-800'
                            }`}>
                              {isCatalog ? 'Catalog Product' : 'Custom Print'}
                            </span>
                          </div>

                          <div className="flex gap-1">
                            {/* Backward move */}
                            {lane !== 'QUEUE' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleUpdateStatus(job.id, job.status, 'backward');
                                }}
                                className="p-1.5 bg-[#1C1410] hover:bg-[#FF7A3D] text-gray-400 hover:text-white border border-[var(--border-soft)] transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center cursor-pointer"
                                title="Demote stage"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {/* Forward move */}
                            {lane !== 'COMPLETED' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleUpdateStatus(job.id, job.status, 'forward');
                                }}
                                className="p-1.5 bg-[#1C1410] hover:bg-[#FF7A3D] text-gray-400 hover:text-white border border-[var(--border-soft)] transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center cursor-pointer"
                                title="Advance stage"
                              >
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 className="font-pixel font-bold text-white text-xs truncate uppercase leading-snug" title={job.title || job.fileName}>
                            {job.title || job.fileName}
                          </h4>
                          <span className="text-[10px] text-[#FF7A3D] font-mono mt-0.5 block truncate">
                            Req: {job.customerName || job.customer}
                          </span>
                        </div>

                        {/* Metrics bar */}
                        <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 font-bold border-t border-[var(--border-soft)] pt-2">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#FF7A3D]" />
                            <span>{job.estTime || '2h 00m'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Scale className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{job.weight || `${job.filamentWeightG || 45}g`}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{job.material || 'PLA'}</span>
                          </div>
                        </div>

                        {/* Printer assignment tag */}
                        <div className="bg-[#1C1410] border border-[var(--border-soft)] p-1.5 text-[10px] font-bold text-gray-300 truncate flex items-center justify-between">
                          <span>Printer: <span className="text-white">{job.assignedPrinter || job.printer || 'Awaiting'}</span></span>
                          <span className="text-[9px] font-mono text-gray-400 uppercase">{job.status}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DETAIL DRAWER SIDE-OVER INTERACTIVE DIALOG */}
      <AnimatePresence>
        {selectedJob && (
          <>
            <div 
              className="fixed inset-0 bg-black/70 z-50 backdrop-blur-xs"
              onClick={() => setSelectedJob(null)}
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed top-0 bottom-0 right-0 w-full sm:max-w-md bg-[#1C1410] border-l-2 border-[#FF7A3D] z-55 shadow-2xl p-4 sm:p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-[var(--border-soft)]">
                  <div>
                    <h3 className="font-pixel font-bold text-base text-white uppercase">Print Job Inspector</h3>
                    <span className="font-mono text-xs text-[#FF7A3D]">{selectedJob.id}</span>
                  </div>
                  <button 
                    onClick={() => setSelectedJob(null)}
                    className="p-1 text-gray-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-6 h-6 text-[#FF7A3D]" />
                  </button>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="bg-[#120D0A] p-4 border border-[var(--border-soft)] space-y-2">
                    <span className="text-[10px] font-pixel text-gray-400 uppercase block">Model / Product Title</span>
                    <h4 className="font-mono font-bold text-white text-xs break-all leading-tight">
                      {selectedJob.title || selectedJob.fileName}
                    </h4>
                    <div className="flex items-center justify-between text-xs font-mono text-[#FF7A3D] pt-1">
                      <span>Customer: {selectedJob.customerName || selectedJob.customer}</span>
                      <span className="text-[10px] text-gray-400">{selectedJob.customerPhone || 'Phone: N/A'}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#120D0A] p-3 border border-[var(--border-soft)]">
                      <span className="text-[10px] font-pixel text-gray-400 uppercase block">Est. Duration</span>
                      <span className="text-xs font-mono font-bold text-white block mt-1 flex items-center gap-1">
                        <Clock className="w-4 h-4 text-[#FF7A3D]" /> {selectedJob.estTime || '2h 00m'}
                      </span>
                    </div>

                    <div className="bg-[#120D0A] p-3 border border-[var(--border-soft)]">
                      <span className="text-[10px] font-pixel text-gray-400 uppercase block">Mass & Material</span>
                      <span className="text-xs font-mono font-bold text-white block mt-1 flex items-center gap-1">
                        <Scale className="w-4 h-4 text-emerald-400" /> {selectedJob.weight || `${selectedJob.filamentWeightG || 45}g`} ({selectedJob.material || 'PLA'})
                      </span>
                    </div>
                  </div>

                  {/* Printer selection dropdown */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1 flex items-center gap-1">
                      <Printer className="w-3.5 h-3.5 text-[#FF7A3D]" />
                      <span>Assigned Printer Node</span>
                    </label>
                    <select
                      value={selectedJob.assignedPrinter || selectedJob.printer || 'Awaiting'}
                      onChange={(e) => handlePrinterChange(selectedJob.id, e.target.value)}
                      className="pixel-input text-xs"
                    >
                      <option value="Awaiting">Awaiting Assignment</option>
                      {PRINTERS_LIST.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  {/* Technician Notes textarea */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">
                      Technician & Slicer Notes
                    </label>
                    <textarea
                      rows={4}
                      defaultValue={selectedJob.notes}
                      onBlur={(e) => handleNotesChange(selectedJob.id, e.target.value)}
                      className="pixel-input text-xs resize-none"
                      placeholder="Bed leveling, nozzle offset, fan speeds, chamber temp..."
                    />
                    <span className="text-[10px] text-gray-400 block font-sans">Automatically persists on blur.</span>
                  </div>

                  {/* Active Lifecycle Stage */}
                  <div className="bg-[#120D0A] p-3 border border-[var(--border-soft)] space-y-1">
                    <span className="text-[10px] font-pixel text-gray-400 uppercase block">Active Backend Stage</span>
                    <span className="text-xs font-pixel font-bold text-[#FF7A3D] block uppercase">
                      {selectedJob.status} (Lane: {mapToKanbanLane(selectedJob.status)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-soft)]">
                <button
                  onClick={() => setSelectedJob(null)}
                  className="pixel-btn text-xs w-full py-3 min-h-[44px] cursor-pointer"
                >
                  Save & Return to Board
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
