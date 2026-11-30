'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import apiClient from '@/lib/api-client';
import { 
  Building2, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Store,
  Layers,
  FileCheck
} from 'lucide-react';

export default function RoleApplyPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get('target') === 'community' ? 'COMMUNITY_MEMBER' : 'B2B_CLIENT';

  const { user } = useAuthStore();
  const [targetRole, setTargetRole] = useState<'B2B_CLIENT' | 'COMMUNITY_MEMBER'>(initialRole);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [myApplications, setMyApplications] = useState<any[]>([]);
  const [loadingApps, setLoadingApps] = useState(true);

  // B2B Form State
  const [shopName, setShopName] = useState('');
  const [shopType, setShopType] = useState('Retail Store');
  const [contactRole, setContactRole] = useState('Owner');
  const [tradeLicenseNo, setTradeLicenseNo] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [shopAddress, setShopAddress] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [expectedMonthlyVolume, setExpectedMonthlyVolume] = useState('20 - 50 items');

  // Community Form State
  const [planName, setPlanName] = useState('Pro Maker Annual (৳ 4,999/yr)');
  const [makerBio, setMakerBio] = useState('');
  const [primaryTools, setPrimaryTools] = useState('Fusion 360 / Blender / PrusaSlicer');
  const [paymentRef, setPaymentRef] = useState('');

  const fetchMyApplications = async () => {
    try {
      setLoadingApps(true);
      const res = await apiClient.get('/role-applications/my-status');
      if (res.data?.success) {
        setMyApplications(res.data.data || []);
      }
    } catch (err: any) {
      console.warn('Could not fetch existing applications:', err.message);
    } finally {
      setLoadingApps(false);
    }
  };

  useEffect(() => {
    fetchMyApplications();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const formData = targetRole === 'B2B_CLIENT'
      ? {
          shopName,
          shopType,
          contactRole,
          tradeLicenseNo,
          phone,
          shopAddress,
          websiteUrl,
          expectedMonthlyVolume,
          wholesaleTier: 'Tier 1',
          customDiscountPct: 15.0,
        }
      : {
          planName,
          makerBio,
          primaryTools,
          paymentRef,
        };

    try {
      const res = await apiClient.post('/role-applications/apply', {
        targetRole,
        formData,
      });

      if (res.data?.success) {
        setSuccessMsg(res.data.message || 'Application submitted successfully!');
        fetchMyApplications();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.response?.data?.error?.message || err.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const isAlreadyB2B = user?.role === 'B2B_CLIENT';
  const isAlreadyCommunity = user?.role === 'COMMUNITY_MEMBER';
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  return (
    <div className="max-w-5xl mx-auto space-y-8 font-sans pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/5 border-2 border-amber-500/30 rounded-xl p-6 relative overflow-hidden shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider bg-[#FF7A3D] text-white rounded-md">
                Role Upgrade
              </span>
              <span className="text-xs text-[var(--text-muted)]">Verified Partner Program</span>
            </div>
            <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
              Apply for B2B Wholesale or Maker Community
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
              Unlock the full product catalog, bulk fabrication discounts, 1-click reorders, or full access to the 3D model sourcing and mesh analysis pipeline.
            </p>
          </div>

          {(isAlreadyB2B || isAlreadyCommunity || isAdmin) && (
            <div className="flex flex-col gap-2 shrink-0">
              {isAlreadyB2B && (
                <button
                  onClick={() => router.push('/b2b')}
                  className="pixel-btn px-4 py-2 text-xs flex items-center gap-2 bg-[#FF7A3D] text-white rounded-md font-bold"
                >
                  <Store className="w-4 h-4" /> Go to B2B Dashboard <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {isAlreadyCommunity && (
                <button
                  onClick={() => router.push('/community')}
                  className="pixel-btn px-4 py-2 text-xs flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-bold"
                >
                  <Sparkles className="w-4 h-4" /> Go to Community Hub <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Existing Applications Status */}
      {myApplications.length > 0 && (
        <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] rounded-xl p-5 shadow-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)] mb-3 flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-[#FF7A3D]" /> Your Submitted Applications
          </h2>
          <div className="space-y-3">
            {myApplications.map((app) => (
              <div 
                key={app.id} 
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface-warm)]/40 gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[var(--text-primary)]">
                      {app.targetRole === 'B2B_CLIENT' ? 'B2B Wholesale Shop Owner' : 'Community Maker Membership'}
                    </span>
                    <span className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-md ${
                      app.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                      app.status === 'REJECTED' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300' :
                      'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}>
                      {app.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">
                    Submitted on {new Date(app.createdAt).toLocaleDateString()} {app.adminNotes && `• Admin Note: "${app.adminNotes}"`}
                  </p>
                </div>

                {app.status === 'APPROVED' && (
                  <button
                    onClick={() => router.push(app.targetRole === 'B2B_CLIENT' ? '/b2b' : '/community')}
                    className="text-xs font-bold text-[#FF7A3D] hover:underline flex items-center gap-1"
                  >
                    Open Dashboard <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setTargetRole('B2B_CLIENT')}
          className={`p-5 rounded-xl border-2 text-left transition-all cursor-pointer ${
            targetRole === 'B2B_CLIENT'
              ? 'border-[#FF7A3D] bg-orange-50/50 dark:bg-orange-950/20 shadow-md ring-2 ring-[#FF7A3D]/20'
              : 'border-[var(--border-main)] bg-[var(--bg-surface)] hover:border-orange-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center text-[#FF7A3D]">
              <Building2 className="w-5 h-5" />
            </div>
            {targetRole === 'B2B_CLIENT' && (
              <span className="w-3 h-3 rounded-full bg-[#FF7A3D]" />
            )}
          </div>
          <h3 className="font-bold text-base text-[var(--text-primary)]">B2B Wholesale Shop</h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            For retail store owners, makerspaces, fablabs, and corporate teams. Includes wholesale tiered pricing, bulk RFQs, delivery tracking, and 1-click repeat orders.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="text-[10px] bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200 px-2 py-0.5 rounded font-mono font-semibold">15% Wholesale Tier</span>
            <span className="text-[10px] bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200 px-2 py-0.5 rounded font-mono font-semibold">Single Shop Manager</span>
            <span className="text-[10px] bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200 px-2 py-0.5 rounded font-mono font-semibold">B2B-Only Catalog SKUs</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTargetRole('COMMUNITY_MEMBER')}
          className={`p-5 rounded-xl border-2 text-left transition-all cursor-pointer ${
            targetRole === 'COMMUNITY_MEMBER'
              ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 shadow-md ring-2 ring-indigo-500/20'
              : 'border-[var(--border-main)] bg-[var(--bg-surface)] hover:border-indigo-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            {targetRole === 'COMMUNITY_MEMBER' && (
              <span className="w-3 h-3 rounded-full bg-indigo-600" />
            )}
          </div>
          <h3 className="font-bold text-base text-[var(--text-primary)]">Community Maker Member</h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Paid membership for 3D creators and engineers. Access model sourcing pipeline, automated mesh topology evaluation, full maker catalog, and platform feature feed.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-200 px-2 py-0.5 rounded font-mono font-semibold">Model Pipeline Slicing</span>
            <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-200 px-2 py-0.5 rounded font-mono font-semibold">Full Members Catalog</span>
            <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-200 px-2 py-0.5 rounded font-mono font-semibold">Feature Previews Feed</span>
          </div>
        </button>
      </div>

      {/* Application Form */}
      <div className="bg-[var(--bg-surface)] border-2 border-[var(--border-main)] rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-black text-[var(--text-primary)] mb-1">
          {targetRole === 'B2B_CLIENT' ? 'Wholesale Partner Application Form' : 'Community Maker Onboarding Form'}
        </h2>
        <p className="text-xs text-[var(--text-muted)] mb-6">
          {targetRole === 'B2B_CLIENT' 
            ? 'Applications are reviewed and approved by BDFAB administrators within 24 hours.' 
            : 'Paid community membership verifies your maker credentials and unlocks complete catalog access.'}
        </p>

        {errorMsg && (
          <div className="mb-4 p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-lg text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {targetRole === 'B2B_CLIENT' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Shop / Business Name *</label>
                  <input
                    type="text"
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. Apex Robotics & FabLab"
                    className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Shop Type *</label>
                  <select
                    value={shopType}
                    onChange={(e) => setShopType(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                  >
                    <option value="Retail Store">Retail Store</option>
                    <option value="Makerspace / FabLab">Makerspace / FabLab</option>
                    <option value="Engineering & Prototyping Workshop">Engineering & Prototyping Workshop</option>
                    <option value="Distributor / Reseller">Distributor / Reseller</option>
                    <option value="Corporate / Institution">Corporate / Institution</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Your Role in Shop *</label>
                  <select
                    value={contactRole}
                    onChange={(e) => setContactRole(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                  >
                    <option value="Owner">Owner / Proprietor</option>
                    <option value="Manager">General Manager</option>
                    <option value="Procurement Officer">Procurement Officer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Trade License / BIN (Optional)</label>
                  <input
                    type="text"
                    value={tradeLicenseNo}
                    onChange={(e) => setTradeLicenseNo(e.target.value)}
                    placeholder="e.g. TRAD/DNCC/123456/2026"
                    className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Contact Phone *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Expected Monthly Volume</label>
                  <select
                    value={expectedMonthlyVolume}
                    onChange={(e) => setExpectedMonthlyVolume(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                  >
                    <option value="10 - 25 items">10 - 25 items / month</option>
                    <option value="25 - 50 items">25 - 50 items / month</option>
                    <option value="50 - 200 items">50 - 200 items / month</option>
                    <option value="200+ bulk series">200+ bulk series</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Shop Address & City *</label>
                <textarea
                  required
                  rows={2}
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  placeholder="Plot/Shop #, Road #, Sector/Area, Dhaka, Bangladesh"
                  className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Website or Facebook Page (Optional)</label>
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://facebook.com/yourshop or https://yourshop.com"
                  className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Membership Plan</label>
                  <select
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Pro Maker Monthly (৳ 499/mo)">Pro Maker Monthly (৳ 499/mo)</option>
                    <option value="Pro Maker Annual (৳ 4,999/yr)">Pro Maker Annual (৳ 4,999/yr) - 2 Months Free</option>
                    <option value="Student / Academic Maker (৳ 299/mo)">Student / Academic Maker (৳ 299/mo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Primary 3D CAD & Slicer Software</label>
                  <input
                    type="text"
                    value={primaryTools}
                    onChange={(e) => setPrimaryTools(e.target.value)}
                    placeholder="e.g. Fusion 360, SolidWorks, PrusaSlicer"
                    className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Maker Bio / Project Focus</label>
                <textarea
                  rows={2}
                  value={makerBio}
                  onChange={(e) => setMakerBio(e.target.value)}
                  placeholder="Tell us what you build: robotics, cosplay props, architectural miniatures, drones..."
                  className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">bKash / Nagad / Bank Payment Reference *</label>
                <input
                  type="text"
                  required
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="e.g. TrxID: 9X8721BA9Q or Merchant Invoice No."
                  className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-[var(--text-muted)] mt-1">
                  Send payment to BDFAB Merchant Account (bKash: 017XXXXXXXX) and paste the transaction reference ID above.
                </p>
              </div>
            </>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className={`pixel-btn px-6 py-2.5 text-xs font-bold text-white rounded-md cursor-pointer disabled:opacity-50 ${
                targetRole === 'B2B_CLIENT' ? 'bg-[#FF7A3D]' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {loading ? 'Submitting Application...' : 'Submit Application for Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
