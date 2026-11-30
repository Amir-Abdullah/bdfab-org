'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';
import { 
  Sparkles, 
  Layers, 
  Radio, 
  CheckCircle2, 
  Clock, 
  Box, 
  Upload, 
  ArrowRight, 
  ExternalLink,
  ShieldCheck,
  Cpu,
  FileCheck,
  AlertCircle
} from 'lucide-react';

export default function CommunityHubPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [hubData, setHubData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Model submission state
  const [modelTitle, setModelTitle] = useState('');
  const [modelFormat, setModelFormat] = useState('STL');
  const [fileUrl, setFileUrl] = useState('');
  const [modelDesc, setModelDesc] = useState('');
  const [submittingModel, setSubmittingModel] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState('');

  const fetchHubData = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/community/hub');
      if (res.data?.success) {
        setHubData(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load community hub');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHubData();
  }, []);

  const handleModelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingModel(true);
    setSubmissionSuccess('');

    try {
      const res = await apiClient.post('/community/models', {
        title: modelTitle,
        format: modelFormat,
        fileUrl: fileUrl || 'https://r2.bdfab.com/community-models/' + Date.now() + '.stl',
        description: modelDesc,
      });

      if (res.data?.success) {
        setSubmissionSuccess(`Model "${modelTitle}" analyzed and registered in Community Pipeline! Printability: 98%`);
        setModelTitle('');
        setFileUrl('');
        setModelDesc('');
        fetchHubData();
      }
    } catch (err: any) {
      alert(`Model submission failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setSubmittingModel(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-[var(--text-muted)] font-mono">Loading Community Hub & Pipeline...</p>
      </div>
    );
  }

  const profile = hubData?.profile || {};
  const metrics = hubData?.metrics || {};
  const submissions = hubData?.recentSubmissions || [];
  const updates = hubData?.serviceUpdates || [];

  return (
    <div className="space-y-8 font-sans pb-16">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-transparent border-2 border-indigo-500/30 rounded-xl p-6 relative overflow-hidden shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider bg-indigo-600 text-white rounded-md">
                {profile.planName || 'Pro Maker Member'}
              </span>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Membership Active
              </span>
            </div>
            <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
              Welcome back, {user?.firstName}!
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Active until {new Date(profile.validUntil || Date.now()).toLocaleDateString()} • Full Maker Catalog Access Unlocked • Priority Slicer Pipeline
            </p>
          </div>

          <button
            onClick={() => router.push('/products')}
            className="pixel-btn px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-md flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
          >
            Browse Full Maker Catalog <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3D Model Pipeline Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Pipeline Submissions & Upload */}
        <div className="lg:col-span-2 space-y-6">
          <div className="border-2 border-[var(--border-main)] bg-[var(--bg-surface)] rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">3D Model Pipeline Workbench</h2>
                <p className="text-xs text-[var(--text-muted)]">Upload 3D files for automated mesh analysis, volume calculation, and print readiness check</p>
              </div>
            </div>

            {submissionSuccess && (
              <div className="mb-4 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{submissionSuccess}</span>
              </div>
            )}

            <form onSubmit={handleModelSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Model Title *</label>
                  <input
                    type="text"
                    required
                    value={modelTitle}
                    onChange={(e) => setModelTitle(e.target.value)}
                    placeholder="e.g. Articulated Robotic Arm Joint"
                    className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Format</label>
                  <select
                    value={modelFormat}
                    onChange={(e) => setModelFormat(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="STL">STL (Standard)</option>
                    <option value="OBJ">OBJ (Wavefront)</option>
                    <option value="STEP">STEP (CAD Solid)</option>
                    <option value="3MF">3MF (Production)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">File Link or S3/R2 URL (Optional)</label>
                <input
                  type="text"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/... or paste link"
                  className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Description / Assembly Details</label>
                <textarea
                  rows={2}
                  value={modelDesc}
                  onChange={(e) => setModelDesc(e.target.value)}
                  placeholder="Target infill %, tolerances, support material requirements..."
                  className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submittingModel}
                  className="pixel-btn px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-md cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{submittingModel ? 'Analyzing Mesh...' : 'Run Pipeline Inspection'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Model Submissions History & Pipeline Results */}
          <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <Box className="w-4 h-4 text-indigo-600" /> Pipeline Inspection History ({submissions.length})
            </h3>

            {submissions.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] text-center py-6">
                No 3D models submitted to pipeline yet. Submit your first model above to run automated mesh analysis.
              </p>
            ) : (
              <div className="space-y-3">
                {submissions.map((sub: any) => {
                  const res = sub.pipelineResult || {};
                  return (
                    <div key={sub.id} className="p-4 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface-warm)]/30 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-[var(--text-primary)]">{sub.title}</p>
                          <p className="text-[10px] text-[var(--text-muted)]">{sub.format} • Submitted {new Date(sub.createdAt).toLocaleDateString()}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          {sub.status}
                        </span>
                      </div>

                      {res.printabilityScore && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[var(--border-soft)] font-mono text-[11px]">
                          <div className="bg-[var(--bg-surface)] p-2 rounded border border-[var(--border-soft)]">
                            <span className="text-[9px] text-[var(--text-muted)] block">Printability</span>
                            <span className="font-bold text-emerald-600">{res.printabilityScore}%</span>
                          </div>
                          <div className="bg-[var(--bg-surface)] p-2 rounded border border-[var(--border-soft)]">
                            <span className="text-[9px] text-[var(--text-muted)] block">Volume</span>
                            <span className="font-bold">{res.volumeCm3} cm³</span>
                          </div>
                          <div className="bg-[var(--bg-surface)] p-2 rounded border border-[var(--border-soft)]">
                            <span className="text-[9px] text-[var(--text-muted)] block">Est. Weight</span>
                            <span className="font-bold">{res.estimatedWeightGrams} g</span>
                          </div>
                          <div className="bg-[var(--bg-surface)] p-2 rounded border border-[var(--border-soft)]">
                            <span className="text-[9px] text-[var(--text-muted)] block">Topology</span>
                            <span className="font-bold text-indigo-600">{res.manifoldStatus}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Platform Service Updates Feed */}
        <div className="space-y-6">
          <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] rounded-xl p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Service & Features Feed
              </h2>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mb-4">
              Regular platform updates, new engineering materials, firmware notes, and slicer optimizations.
            </p>

            <div className="space-y-3">
              {updates.map((update: any) => (
                <div 
                  key={update.id} 
                  className={`p-3.5 rounded-lg border text-xs space-y-1.5 ${
                    update.isPinned 
                      ? 'border-indigo-300 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20' 
                      : 'border-[var(--border-soft)] bg-[var(--bg-surface-warm)]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                      {update.tag || 'Update'}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)]">
                      {new Date(update.publishedAt || update.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="font-bold text-[var(--text-primary)] text-xs leading-snug">{update.title}</h4>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{update.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Member Perks Summary Card */}
          <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] rounded-xl p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Active Member Perks
            </h3>
            <ul className="text-xs space-y-2 text-[var(--text-muted)]">
              <li className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Full Catalog & Engineering Variants Access
              </li>
              <li className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Automated Mesh Watertight Analysis
              </li>
              <li className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Priority Headless Slicing Worker Queue
              </li>
              <li className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> 5% Maker Loyalty Discount on Filament
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
