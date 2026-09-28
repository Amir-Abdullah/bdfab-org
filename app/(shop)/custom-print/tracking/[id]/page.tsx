'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Navigation, 
  ArrowLeft, 
  Layers, 
  Cpu, 
  Thermometer, 
  Flame, 
  Hourglass, 
  CheckCircle, 
  User, 
  Wrench, 
  Package, 
  Truck, 
  Home,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';

const STAGES = [
  'Received',
  'Queued',
  'Assigned',
  'Printing',
  'Quality Check',
  'Post Processing',
  'Packaging',
  'Shipped',
  'Delivered'
];

export default function TrackingPage() {
  const params = useParams();
  const id = params?.id as string;

  const [job, setJob] = useState<any>({
    id: id || 'PRT-928',
    fileName: 'propeller_hub_assembly.stl',
    material: 'Nylon Carbon Fiber',
    color: 'Cosmic Black',
    quantity: 2,
    stage: 'Printing', // currently active
    elapsedTime: '04h 12m',
    totalEstimatedTime: '08h 30m',
    completionPercent: 49,
    failureRisk: 'Low',
    operator: 'Nayeem Islam',
    notes: 'Bed heater calibrated to 110°C. Direct extrusion flow steady. Staggered infill crosshatching complete.'
  });

  const [progress, setProgress] = useState(49);
  const [activeStageIdx, setActiveStageIdx] = useState(3); // 'Printing' is at index 3

  useEffect(() => {
    async function fetchTracking() {
      if (!id) return;
      try {
        let res;
        try {
          res = await apiClient.get(`/print-tracking/${id}`);
        } catch {
          res = await apiClient.get(`/print-tracking/quotation/${id}`);
        }
        
        if (res?.data?.success && res.data.data) {
          const trackData = res.data.data;
          const status = trackData.status ? trackData.status.replace(/_/g, ' ') : 'Printing';
          const matchIdx = STAGES.findIndex(s => s.toLowerCase() === status.toLowerCase());
          const stageIdx = matchIdx >= 0 ? matchIdx : 3;
          
          setActiveStageIdx(stageIdx);
          const computedProgress = Math.round(((stageIdx + 1) / STAGES.length) * 100);
          setProgress(computedProgress);

          setJob((prev: any) => ({
            ...prev,
            id: trackData.id || id,
            fileName: trackData.quotation?.upload?.originalName || prev.fileName,
            material: trackData.quotation?.material || prev.material,
            color: trackData.quotation?.color || prev.color,
            quantity: trackData.quotation?.quantity || prev.quantity,
            stage: STAGES[stageIdx],
            operator: trackData.assignedTo || prev.operator,
            notes: trackData.notes || prev.notes,
            completionPercent: computedProgress,
          }));
        }
      } catch (err) {
        console.warn('Using local simulated telemetry for tracking ID:', id);
      }
    }

    fetchTracking();
  }, [id]);

  useEffect(() => {
    // Simulated live telemetry progress updater
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          return 100;
        }
        return prev + 1;
      });
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const getStageIcon = (stageName: string, idx: number) => {
    const isCompleted = idx < activeStageIdx;
    const isActive = idx === activeStageIdx;

    if (isCompleted) {
      return <CheckCircle className="w-5 h-5 text-emerald-500" />;
    }

    switch (stageName) {
      case 'Received':
        return <Layers className={`w-4 h-4 ${isActive ? 'text-[#FF7A3D] animate-bounce' : 'text-gray-400'}`} />;
      case 'Queued':
        return <Hourglass className={`w-4 h-4 ${isActive ? 'text-[#FF7A3D] animate-spin' : 'text-gray-400'}`} />;
      case 'Assigned':
        return <User className={`w-4 h-4 ${isActive ? 'text-[#FF7A3D]' : 'text-gray-400'}`} />;
      case 'Printing':
        return <Cpu className={`w-4 h-4 ${isActive ? 'text-[#FF7A3D] animate-pulse' : 'text-gray-400'}`} />;
      case 'Quality Check':
        return <Flame className={`w-4 h-4 ${isActive ? 'text-[#FF7A3D]' : 'text-gray-400'}`} />;
      case 'Post Processing':
        return <Wrench className={`w-4 h-4 ${isActive ? 'text-[#FF7A3D]' : 'text-gray-400'}`} />;
      case 'Packaging':
        return <Package className={`w-4 h-4 ${isActive ? 'text-[#FF7A3D]' : 'text-gray-400'}`} />;
      case 'Shipped':
        return <Truck className={`w-4 h-4 ${isActive ? 'text-[#FF7A3D]' : 'text-gray-400'}`} />;
      case 'Delivered':
        return <Home className={`w-4 h-4 ${isActive ? 'text-[#FF7A3D]' : 'text-gray-400'}`} />;
      default:
        return <CheckCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF8F5] py-12 px-4 sm:px-6 lg:px-8 text-[#5C3B28]">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Top Header info */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#F5E6D3]/30 pb-6">
          <div className="space-y-1">
            <Link href="/dashboard/quotes" className="text-xs font-bold text-[#8B5E3C] hover:text-[#FF7A3D] flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Go back
            </Link>
            <h1 className="font-poppins font-black text-2xl text-[#5C3B28] tracking-tight">Active Slicing Telemetry</h1>
            <p className="text-xs text-gray-400 font-sans mt-0.5">Real-time status updates from our additive manufacturing laboratory floor.</p>
          </div>
          <div className="bg-white border border-[#F5E6D3] rounded-2xl px-5 py-3 text-center sm:text-right shrink-0">
            <span className="text-[10px] uppercase font-bold text-gray-400">Print Job Handle</span>
            <span className="font-mono text-sm font-black text-[#8B5E3C] block mt-0.5">{job.id}</span>
          </div>
        </div>

        {/* Content Panel Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Timeline Panel */}
          <div className="md:col-span-4 bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs">
            <h2 className="font-poppins font-black text-sm text-[#5C3B28] uppercase tracking-wide border-b border-[#FCF8F5] pb-3 mb-5">
              9-Stage Timeline
            </h2>

            <div className="relative pl-6 border-l border-orange-101/60 space-y-6">
              {STAGES.map((stageName, idx) => {
                const isCompleted = idx < activeStageIdx;
                const isActive = idx === activeStageIdx;
                
                return (
                  <div key={stageName} className="relative flex items-start gap-4">
                    {/* Ring bubble dot */}
                    <span className={`absolute -left-[35px] w-6.5 h-6.5 rounded-full border-2 flex items-center justify-center transition-all ${
                      isCompleted 
                        ? 'bg-emerald-50 border-emerald-500' 
                        : isActive 
                        ? 'bg-orange-100 border-[#FF7A3D]' 
                        : 'bg-white border-[#F5E6D3]'
                    }`}>
                      {getStageIcon(stageName, idx)}
                    </span>

                    <div className="min-w-0">
                      <span className={`text-xs font-poppins font-black block tracking-tight ${
                        isActive ? 'text-[#FF7A3D]' : isCompleted ? 'text-[#5C3B28]' : 'text-gray-400'
                      }`}>
                        {stageName}
                      </span>
                      {isActive && (
                        <span className="text-4xs text-[#FF7A3D] font-mono uppercase font-bold tracking-widest block mt-0.5">
                          Telemetries Active
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Telemetry diagnostics */}
          <div className="md:col-span-8 space-y-6">
            
            {/* Live Progress Card */}
            <div className="bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs space-y-5">
              <div className="flex justify-between items-center">
                <div className="space-y-0.5">
                  <span className="text-3xs uppercase font-bold text-gray-400">Current Phase</span>
                  <span className="font-poppins font-black text-lg text-[#5C3B28] tracking-tight">{job.stage}</span>
                </div>
                <div className="text-right">
                  <span className="text-3xs uppercase font-bold text-gray-400">Active completion</span>
                  <span className="font-mono text-xl font-black text-[#FF7A3D] block">{progress}%</span>
                </div>
              </div>

              {/* Progress visual slider */}
              <div className="w-full h-3 bg-[#FCF8F5] border border-[#F5E6D3] rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: '49%' }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D]"
                />
              </div>

              {/* Diagnostics widgets columns */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#FFF7F0] text-center">
                <div className="space-y-0.5">
                  <span className="text-4xs uppercase font-bold text-gray-400 font-sans block">Power Temp</span>
                  <span className="text-xs font-bold text-[#8B5E3C] flex items-center justify-center gap-1 font-mono">
                    <Thermometer className="w-3.5 h-3.5 text-orange-500" /> 230 °C
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-4xs uppercase font-bold text-gray-400 font-sans block">SLA Rate</span>
                  <span className="text-xs font-bold text-[#8B5E3C] flex items-center justify-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-orange-400" /> 60 mm/s
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-4xs uppercase font-bold text-gray-400 font-sans block">Nozzle Core</span>
                  <span className="text-xs font-bold text-[#8B5E3C] font-mono">0.40 mm</span>
                </div>
              </div>
            </div>

            {/* Print specifications detail */}
            <div className="bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs space-y-4">
              <h3 className="font-poppins font-black text-sm text-[#5C3B28] uppercase tracking-wide">Job Specifications</h3>
              
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-[#FCF8F5] border border-orange-50/50 rounded-xl">
                  <span className="text-3xs uppercase font-bold text-gray-400 font-sans">CAD Filename</span>
                  <p className="text-[#5C3B28] font-bold block truncate mt-1" title={job.fileName}>{job.fileName}</p>
                </div>
                <div className="p-3 bg-[#FCF8F5] border border-orange-50/50 rounded-xl">
                  <span className="text-3xs uppercase font-bold text-gray-400 font-sans">Polymer Filament</span>
                  <p className="text-[#5C3B28] font-bold block truncate mt-1">{job.material} ({job.color})</p>
                </div>
                <div className="p-3 bg-[#FCF8F5] border border-orange-50/50 rounded-xl">
                  <span className="text-3xs uppercase font-bold text-gray-400 font-sans">Lab Operator</span>
                  <p className="text-[#5C3B28] font-bold block truncate mt-1">{job.operator}</p>
                </div>
                <div className="p-3 bg-[#FCF8F5] border border-orange-50/50 rounded-xl">
                  <span className="text-3xs uppercase font-bold text-gray-400 font-sans">Telemetry risk</span>
                  <p className="text-emerald-600 font-bold block truncate mt-1 uppercase tracking-wider">{job.failureRisk}</p>
                </div>
              </div>

              {/* Operator note block */}
              {job.notes && (
                <div className="p-4 bg-[#FFF7F0] border border-[#F5E6D3] rounded-2xl flex gap-3 items-start">
                  <div className="p-1.5 bg-white border border-[#F5E6D3] rounded-md text-[#FF7A3D] shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-gray-450 block font-sans">Operator Laboratory Report Log</span>
                    <p className="text-xs text-[#8B5E3C] mt-1 leading-relaxed font-medium">{job.notes}</p>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
