'use client';

import { useState, useEffect } from 'react';
import apiClient from '@/lib/api-client';
import { 
  Building2, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ShieldCheck, 
  Search, 
  ExternalLink,
  AlertCircle,
  FileText
} from 'lucide-react';

export default function AdminRoleApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (roleFilter) params.set('targetRole', roleFilter);

      const res = await apiClient.get(`/role-applications?${params.toString()}`);
      if (res.data?.success) {
        setApplications(res.data.data || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter, roleFilter]);

  const handleReview = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      setActionLoading(true);
      setActionSuccess('');
      const res = await apiClient.patch(`/role-applications/${id}`, {
        status,
        adminNotes: adminNotes || undefined,
      });

      if (res.data?.success) {
        setActionSuccess(`Application marked as ${status}! User role and profile updated.`);
        setReviewingId(null);
        setAdminNotes('');
        fetchApplications();
      }
    } catch (err: any) {
      alert(`Review failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-amber-500/10 text-amber-600 border border-amber-500/30 rounded">
              Administration
            </span>
          </div>
          <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
            Role Applications & Approvals
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Review B2B wholesale shop requests and paid community maker memberships
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending Only</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            <option value="">All Target Roles</option>
            <option value="B2B_CLIENT">B2B Wholesale Partner</option>
            <option value="COMMUNITY_MEMBER">Community Maker</option>
          </select>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-lg text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Applications List */}
      <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] rounded-xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-[var(--text-muted)]">Loading applications queue...</div>
        ) : applications.length === 0 ? (
          <div className="p-12 text-center text-xs text-[var(--text-muted)]">No applications found matching the selected filters.</div>
        ) : (
          <div className="divide-y divide-[var(--border-soft)]">
            {applications.map((app) => {
              const form = (app.formData as Record<string, any>) || {};
              const isB2B = app.targetRole === 'B2B_CLIENT';

              return (
                <div key={app.id} className="p-5 hover:bg-[var(--bg-surface-warm)]/30 transition-colors space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isB2B ? 'bg-orange-100 text-[#FF7A3D]' : 'bg-indigo-100 text-indigo-600'
                      }`}>
                        {isB2B ? <Building2 className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[var(--text-primary)]">
                            {isB2B ? (form.shopName || 'B2B Shop Application') : (app.user?.firstName + ' ' + app.user?.lastName)}
                          </span>
                          <span className={`px-2 py-0.2 rounded text-[10px] font-mono font-bold uppercase ${
                            app.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                            app.status === 'REJECTED' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300' :
                            'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          }`}>
                            {app.status}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                          Applicant: <span className="font-semibold text-[var(--text-primary)]">{app.user?.firstName} {app.user?.lastName}</span> ({app.user?.email}) • Submitted: {new Date(app.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {app.status === 'PENDING' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleReview(app.id, 'APPROVED')}
                          disabled={actionLoading}
                          className="pixel-btn px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve Role
                        </button>
                        <button
                          onClick={() => handleReview(app.id, 'REJECTED')}
                          disabled={actionLoading}
                          className="pixel-btn-outline px-3 py-1.5 text-xs font-bold text-rose-600 border-rose-300 hover:bg-rose-50 rounded flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Form Payload Details Preview */}
                  <div className="p-3.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface-warm)]/50 text-xs grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {isB2B ? (
                      <>
                        <div><span className="text-[var(--text-muted)]">Shop Type:</span> <strong className="text-[var(--text-primary)]">{form.shopType}</strong></div>
                        <div><span className="text-[var(--text-muted)]">Contact Role:</span> <strong className="text-[var(--text-primary)]">{form.contactRole}</strong></div>
                        <div><span className="text-[var(--text-muted)]">Phone:</span> <strong className="text-[var(--text-primary)]">{form.phone}</strong></div>
                        <div><span className="text-[var(--text-muted)]">Trade License / BIN:</span> <strong className="text-[var(--text-primary)]">{form.tradeLicenseNo || 'N/A'}</strong></div>
                        <div><span className="text-[var(--text-muted)]">Expected Volume:</span> <strong className="text-[var(--text-primary)]">{form.expectedMonthlyVolume || 'Standard'}</strong></div>
                        <div><span className="text-[var(--text-muted)]">Address:</span> <strong className="text-[var(--text-primary)] truncate">{form.shopAddress}</strong></div>
                      </>
                    ) : (
                      <>
                        <div><span className="text-[var(--text-muted)]">Plan:</span> <strong className="text-[var(--text-primary)]">{form.planName}</strong></div>
                        <div><span className="text-[var(--text-muted)]">Primary Tools:</span> <strong className="text-[var(--text-primary)]">{form.primaryTools}</strong></div>
                        <div><span className="text-[var(--text-muted)]">Payment TrxID:</span> <strong className="text-[var(--text-primary)] font-mono text-indigo-600">{form.paymentRef || 'Verified'}</strong></div>
                        <div className="sm:col-span-3"><span className="text-[var(--text-muted)]">Maker Bio:</span> <span className="text-[var(--text-primary)]">{form.makerBio || 'None'}</span></div>
                      </>
                    )}
                  </div>

                  {app.adminNotes && (
                    <p className="text-[11px] text-[var(--text-muted)] italic">
                      Admin Notes: "{app.adminNotes}" {app.reviewedAt && `(Reviewed on ${new Date(app.reviewedAt).toLocaleDateString()})`}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
