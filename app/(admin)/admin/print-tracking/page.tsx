'use client';

import { useState, useEffect } from 'react';
import { 
  Printer, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Scale, 
  Settings, 
  Layers, 
  X, 
  Sparkles, 
  TrendingUp, 
  RefreshCcw, 
  CheckCircle2, 
  Cpu 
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

  // Active details panel drawer states
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  // Status updates in process
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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
    setUpdatingId(id);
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
      setUpdatingId(null);
      // Synchronize active panel drawer if visible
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

  const getLaneGlow = (lane: string) => {
    switch (lane) {
      case 'QUEUED':
        return 'border-t-yellow-500/50';
      case 'SLICING':
        return 'border-t-blue-500/50';
      case 'PRINTING':
        return 'border-t-orange-500/50';
      case 'FINISHED':
        return 'border-t-emerald-500/50';
      default:
        return 'border-t-gray-500/50';
    }
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-poppins font-black text-2xl text-[#FFF7F0] tracking-tight">Print Tracking Desk</h2>
          <p className="text-3xs text-gray-500 font-mono tracking-widest mt-0.5 uppercase">MANUFACTURING MONITOR • ALL MULTI-AXIS PRINTERS</p>
        </div>

        <button
          onClick={fetchPrintJobs}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/5 border border-white/10 text-gray-300 text-xs font-bold rounded-xl hover:bg-white/10 transition-all cursor-pointer"
        >
          <RefreshCcw className="w-4 h-4 text-[#FF7A3D]" />
          <span>Synchronize Node</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-16 text-center select-none">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs font-bold text-[#FF7A3D]">Indexing active slicer threads...</p>
        </div>
      ) : (
        /* Kanban Lane structures */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 select-none items-start">
          {LANES.map((lane) => {
            const laneJobs = jobs.filter((j) => j.status.toUpperCase() === lane);
            return (
              <div 
                key={lane}
                className={`bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] border-t-4 ${getLaneGlow(lane)} rounded-2xl p-4 flex flex-col space-y-4 min-h-[460px]`}
              >
                
                {/* Lane Header details */}
                <div className="flex justify-between items-center pb-2 border-b border-[rgba(255,122,61,0.08)]">
                  <span className="text-[11px] font-black tracking-wider text-gray-400 font-mono uppercase">{lane}</span>
                  <span className="text-3xs font-black text-white px-2 py-0.5 bg-[#1C1410] rounded-md border border-[rgba(255,122,61,0.1)] font-mono">
                    {laneJobs.length}
                  </span>
                </div>

                {/* Cards matching the lane */}
                <div className="space-y-4 overflow-y-auto max-h-[600px] pr-1 scrollbar-thin">
                  {laneJobs.map((job) => (
                    <div 
                      key={job.id}
                      className="bg-[#1C1410] border border-[rgba(255,122,61,0.08)] hover:border-[#FF7A3D]/40 p-4 rounded-xl space-y-3.5 transition-all cursor-pointer select-none"
                      onClick={() => setSelectedJob(job)}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-mono font-black text-[#FF7A3D]">{job.id}</span>
                        <div className="flex gap-1">
                          
                          {/* Backward move */}
                          {lane !== 'QUEUED' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateStatus(job.id, job.status, 'backward');
                              }}
                              className="p-1 hover:bg-white/5 border border-white/5 rounded text-gray-400 hover:text-[#FF7A3D]"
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
                              className="p-1 hover:bg-white/5 border border-white/5 rounded text-gray-400 hover:text-emerald-450"
                              title="Promote status"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          )}

                        </div>
                      </div>

                      <div>
                        <h4 className="font-mono font-bold text-[#FFF7F0] text-xs truncate" title={job.fileName}>
                          {job.fileName}
                        </h4>
                        <span className="text-[9px] text-[#FF7A3D] font-sans mt-0.5 block truncate">Req: {job.customer}</span>
                      </div>

                      {/* Small parameters logs */}
                      <div className="flex items-center justify-between text-4xs font-mono text-gray-500 font-bold border-t border-white/3 pt-2">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-orange-500/80" />
                          <span>{job.estTime}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Scale className="w-3.5 h-3.5 text-neutral-500" />
                          <span>{job.weight}</span>
                        </div>
                      </div>

                      {/* Printer assignment tags */}
                      <div className="bg-white/2 border border-white/5 p-1.5 rounded-lg text-4xs font-bold text-gray-400 truncate">
                        Printer: <span className="text-[#FFF7F0]">{job.printer || 'Awaiting Allocation'}</span>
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
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-xs"
              onClick={() => setSelectedJob(null)}
            />

            {/* Slide-over right drawer panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed top-0 bottom-0 right-0 w-full sm:max-w-md bg-[#2A1F1A] border-l border-[rgba(255,122,61,0.25)] z-55 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
            >
              
              {/* Header block details */}
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                  <div>
                    <h3 className="font-poppins font-black text-base text-[#FFF7F0]">Print Job Analyzer</h3>
                    <span className="font-mono text-xs text-[#FF7A3D]">{selectedJob.id}</span>
                  </div>
                  <button 
                    onClick={() => setSelectedJob(null)}
                    className="p-1 hover:bg-white/5 rounded text-gray-400"
                  >
                    <X className="w-5.5 h-5.5 text-[#FF7A3D]" />
                  </button>
                </div>

                {/* Specs Details */}
                <div className="space-y-5 select-none pt-2">
                  
                  <div className="bg-[#1C1410] p-4 rounded-2xl border border-white/5 space-y-3">
                    <span className="text-4xs font-mono font-bold text-gray-500 uppercase block">STL/STEP Filename</span>
                    <h4 className="font-mono font-black text-[#FFF7F0] text-sm break-all leading-tight">{selectedJob.fileName}</h4>
                    <span className="block text-3xs text-orange-400 font-sans font-bold">Requester: {selectedJob.customer}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-[#1C1410] p-3.5 rounded-xl border border-white/5">
                      <span className="text-4xs font-mono text-gray-500 uppercase block">Est. Print Duration</span>
                      <span className="text-xs font-mono font-bold text-[#FFF7F0] block mt-1 flex items-center gap-1">
                        <Clock className="w-4 h-4 text-[#FF7A3D]" /> {selectedJob.estTime}
                      </span>
                    </div>

                    <div className="bg-[#1C1410] p-3.5 rounded-xl border border-white/5">
                      <span className="text-4xs font-mono text-gray-500 uppercase block">Filament Mass Used</span>
                      <span className="text-xs font-mono font-bold text-[#FFF7F0] block mt-1 flex items-center gap-1">
                        <Scale className="w-4 h-4 text-emerald-500" /> {selectedJob.weight}
                      </span>
                    </div>
                  </div>

                  {/* Printer selection dropdown */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Assigned 3D Printer Node</label>
                    <select
                      value={selectedJob.printer}
                      onChange={(e) => handlePrinterChange(selectedJob.id, e.target.value)}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3 py-2.5 rounded-xl text-[#FFF7F0] focus:outline-none focus:border-[#FF7A3D]"
                    >
                      {PRINTERS_LIST.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  {/* Slicer Notes section textarea */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Manufacturing / Slicer Notes</label>
                    <textarea
                      rows={5}
                      defaultValue={selectedJob.notes}
                      onBlur={(e) => handleNotesChange(selectedJob.id, e.target.value)}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs p-3.5 rounded-xl text-[#FFF7F0] focus:outline-none focus:border-[#FF7A3D]"
                      placeholder="e.g. Set extrusion settings to 220C, bed 60C, structural support triggers on."
                    />
                    <span className="text-4xs text-gray-500 block font-sans">Notes save automatically when focus is lost (onBlur action).</span>
                  </div>

                  {/* Operational Lane Status */}
                  <div className="bg-[#1C1410] p-4 rounded-xl border border-white/5 select-none space-y-2">
                    <span className="text-4xs font-mono text-gray-500 uppercase block">Active Manufacturing State</span>
                    <span className="text-xs font-bold text-[#FF7A3D] block">{selectedJob.status}</span>
                  </div>

                </div>
              </div>

              {/* Close buttons */}
              <div className="pt-4 border-t border-white/5 flex gap-2">
                <button
                  onClick={() => setSelectedJob(null)}
                  className="w-full px-5 py-3 bg-[#FF7A3D] text-white text-xs font-bold rounded-xl transition-all cursor-pointer text-center hover:shadow-lg"
                >
                  Save & Return Board
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
