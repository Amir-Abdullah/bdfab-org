'use client';

import { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Scale, 
  X, 
  RefreshCcw, 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';

const MOCK_JOBS = [
  { id: 'JOB-901', fileName: 'drone_clamp.stl', customer: 'Imtiaz Rezwan', status: 'QUEUED', printer: 'Prusa i3 MK3S+', estTime: '3h 15m', weight: '28g', notes: 'Layer height set to 0.15mm as structural bracket.' },
  { id: 'JOB-902', fileName: 'gear_mechanism.step', customer: 'Nafis Ahmed', status: 'SLICING', printer: 'Bambu Lab X1-Carbon', estTime: '1h 45m', weight: '12g', notes: 'Using Nylon CF infill 50% for maximum durability.' },
  { id: 'JOB-903', fileName: 'prosthetic_socket.obj', customer: 'Mariam Begum', status: 'PRINTING', printer: 'Prusa i3 MK3S+', estTime: '8h 30m', weight: '142g', notes: 'PETG support structures require manual trimming.' },
  { id: 'JOB-904', fileName: 'housing_bracket_v4.stl', customer: 'Farhana Chowdhury', status: 'PRINTING', printer: 'Bambu Lab X1-Carbon', estTime: '4h 12m', weight: '55g', notes: 'Default PLA heatbed alignment.' },
  { id: 'JOB-905', fileName: 'test_cube_calib.stl', customer: 'Tanvir Hossain', status: 'FINISHED', printer: 'Ender 3 V2', estTime: '0h 42m', weight: '8g', notes: 'Calibration pass.' },
  { id: 'JOB-906', fileName: 'sensor_box_base.step', customer: 'Sajid Islam', status: 'QUEUED', printer: 'Ender 3 V2', estTime: '2h 10m', weight: '34g', notes: 'PLA default settings.' }
];

const LANES = ['QUEUED', 'SLICING', 'PRINTING', 'FINISHED'];
const PRINTERS_LIST = ['Prusa i3 MK3S+', 'Bambu Lab X1-Carbon', 'Ender 3 V2', 'Ultimaker S5'];

export default function AdminPrintTrackingDesk() {
  const [jobs, setJobs] = useState<any[]>(MOCK_JOBS);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  const fetchPrintJobs = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/print-tracking');
      if (res.data?.success && res.data.data) {
        setJobs(res.data.data);
      } else {
        setJobs(MOCK_JOBS);
      }
    } catch (e) {
      console.log('Dublin printing registry fetched failed, fallback to mock lists');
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
    const currIdx = LANES.indexOf(currentStatus);
    let nextIdx = direction === 'forward' ? currIdx + 1 : currIdx - 1;
    if (nextIdx < 0 || nextIdx >= LANES.length) return;
    const nextStatus = LANES[nextIdx];

    try {
      const res = await apiClient.patch(`/print-tracking/${id}/status`, { status: nextStatus });
      if (res.data?.success) {
        fetchPrintJobs();
      } else {
        setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: nextStatus } : j)));
      }
    } catch (err) {
      console.warn('API connection offline, simulating state move locally');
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
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, printer } : j)));
    } catch (err) {
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, printer } : j)));
    }

    if (selectedJob && selectedJob.id === id) {
      setSelectedJob((prev: any) => ({ ...prev, printer }));
    }
  };

  const handleNotesChange = async (id: string, notes: string) => {
    try {
      await apiClient.patch(`/print-tracking/${id}/notes`, { notes });
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, notes } : j)));
    } catch (err) {
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, notes } : j)));
    }
  };

  const getLaneBadge = (lane: string) => {
    switch (lane) {
      case 'QUEUED':
        return 'pixel-badge pixel-badge-gold';
      case 'SLICING':
        return 'pixel-badge pixel-badge-cyan';
      case 'PRINTING':
        return 'pixel-badge pixel-badge-orange';
      case 'FINISHED':
        return 'pixel-badge pixel-badge-mint';
      default:
        return 'pixel-badge';
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper header */}
      <div className="pixel-box p-6 bg-[#1C1410] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">MANUFACTURING MONITOR</span>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-white uppercase tracking-wide">
            Print Tracking Desk
          </h1>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            Real-time nozzle & machine workload tracking across all multi-axis beds.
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

      {loading ? (
        <div className="pixel-box p-16 text-center bg-[#1C1410]">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-xs font-pixel text-white uppercase">Indexing active slicer threads...</p>
        </div>
      ) : (
        /* Kanban Lane structures */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 select-none items-start">
          {LANES.map((lane) => {
            const laneJobs = jobs.filter((j) => j.status.toUpperCase() === lane);
            return (
              <div 
                key={lane}
                className="pixel-box p-4 bg-[#1C1410] flex flex-col space-y-4 min-h-[460px]"
              >
                
                {/* Lane Header details */}
                <div className="flex justify-between items-center pb-2 border-b border-[var(--border-soft)]">
                  <span className={getLaneBadge(lane)}>{lane}</span>
                  <span className="text-xs font-mono font-bold text-white px-2 py-0.5 bg-[#120D0A] border border-[var(--border-soft)]">
                    {laneJobs.length}
                  </span>
                </div>

                {/* Cards matching the lane */}
                <div className="space-y-4 overflow-y-auto max-h-[600px] pr-1">
                  {laneJobs.map((job) => (
                    <div 
                      key={job.id}
                      className="bg-[#120D0A] border-2 border-[var(--border-soft)] hover:border-[#FF7A3D] p-4 space-y-3 transition-all cursor-pointer select-none"
                      onClick={() => setSelectedJob(job)}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-mono font-bold text-[#FF7A3D]">{job.id}</span>
                        <div className="flex gap-1">
                          
                          {/* Backward move */}
                          {lane !== 'QUEUED' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateStatus(job.id, job.status, 'backward');
                              }}
                              className="p-1.5 bg-[#1C1410] hover:bg-[#FF7A3D] text-gray-400 hover:text-white border border-[var(--border-soft)] transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center cursor-pointer"
                              title="Demote status"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Forward move */}
                          {lane !== 'FINISHED' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateStatus(job.id, job.status, 'forward');
                              }}
                              className="p-1.5 bg-[#1C1410] hover:bg-[#FF7A3D] text-gray-400 hover:text-white border border-[var(--border-soft)] transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center cursor-pointer"
                              title="Promote status"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          )}

                        </div>
                      </div>

                      <div>
                        <h4 className="font-pixel font-bold text-white text-xs truncate uppercase leading-snug" title={job.fileName}>
                          {job.fileName}
                        </h4>
                        <span className="text-[10px] text-[#FF7A3D] font-mono mt-0.5 block truncate">Req: {job.customer}</span>
                      </div>

                      {/* Small parameters logs */}
                      <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 font-bold border-t border-[var(--border-soft)] pt-2">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#FF7A3D]" />
                          <span>{job.estTime}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Scale className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{job.weight}</span>
                        </div>
                      </div>

                      {/* Printer assignment tags */}
                      <div className="bg-[#1C1410] border border-[var(--border-soft)] p-1.5 text-[10px] font-bold text-gray-300 truncate">
                        Printer: <span className="text-white">{job.printer || 'Awaiting'}</span>
                      </div>

                    </div>
                  ))}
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
            {/* Backdrop lock panel */}
            <div 
              className="fixed inset-0 bg-black/70 z-50 backdrop-blur-xs"
              onClick={() => setSelectedJob(null)}
            />

            {/* Slide-over right drawer panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed top-0 bottom-0 right-0 w-full sm:max-w-md bg-[#1C1410] border-l-2 border-[#FF7A3D] z-55 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
            >
              
              {/* Header block details */}
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-[var(--border-soft)]">
                  <div>
                    <h3 className="font-pixel font-bold text-base text-white uppercase">Print Job Analyzer</h3>
                    <span className="font-mono text-xs text-[#FF7A3D]">{selectedJob.id}</span>
                  </div>
                  <button 
                    onClick={() => setSelectedJob(null)}
                    className="p-1 text-gray-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-6 h-6 text-[#FF7A3D]" />
                  </button>
                </div>

                {/* Specs Details */}
                <div className="space-y-4 pt-2">
                  
                  <div className="bg-[#120D0A] p-4 border border-[var(--border-soft)] space-y-2">
                    <span className="text-[10px] font-pixel text-gray-400 uppercase block">STL/STEP Filename</span>
                    <h4 className="font-mono font-bold text-white text-xs break-all leading-tight">{selectedJob.fileName}</h4>
                    <span className="block text-xs text-[#FF7A3D] font-mono">Requester: {selectedJob.customer}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#120D0A] p-3 border border-[var(--border-soft)]">
                      <span className="text-[10px] font-pixel text-gray-400 uppercase block">Est. Duration</span>
                      <span className="text-xs font-mono font-bold text-white block mt-1 flex items-center gap-1">
                        <Clock className="w-4 h-4 text-[#FF7A3D]" /> {selectedJob.estTime}
                      </span>
                    </div>

                    <div className="bg-[#120D0A] p-3 border border-[var(--border-soft)]">
                      <span className="text-[10px] font-pixel text-gray-400 uppercase block">Mass</span>
                      <span className="text-xs font-mono font-bold text-white block mt-1 flex items-center gap-1">
                        <Scale className="w-4 h-4 text-emerald-400" /> {selectedJob.weight}
                      </span>
                    </div>
                  </div>

                  {/* Printer selection dropdown */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Assigned Printer Node</label>
                    <select
                      value={selectedJob.printer}
                      onChange={(e) => handlePrinterChange(selectedJob.id, e.target.value)}
                      className="pixel-input text-xs"
                    >
                      {PRINTERS_LIST.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  {/* Slicer Notes section textarea */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Manufacturing Notes</label>
                    <textarea
                      rows={4}
                      defaultValue={selectedJob.notes}
                      onBlur={(e) => handleNotesChange(selectedJob.id, e.target.value)}
                      className="pixel-input text-xs resize-none"
                      placeholder="Extrusion settings, temperature, bed levelling..."
                    />
                    <span className="text-[10px] text-gray-400 block font-sans">Saves on blur.</span>
                  </div>

                  {/* Operational Lane Status */}
                  <div className="bg-[#120D0A] p-3 border border-[var(--border-soft)] space-y-1">
                    <span className="text-[10px] font-pixel text-gray-400 uppercase block">Active State</span>
                    <span className="text-xs font-pixel font-bold text-[#FF7A3D] block uppercase">{selectedJob.status}</span>
                  </div>

                </div>
              </div>

              {/* Close buttons */}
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
