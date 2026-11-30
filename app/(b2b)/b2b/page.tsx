'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';
import { 
  Building2, 
  TrendingUp, 
  Package, 
  FileText, 
  Sparkles, 
  ArrowRight, 
  Repeat, 
  Truck, 
  Clock, 
  ShieldCheck, 
  ExternalLink,
  CheckCircle2,
  DollarSign,
  AlertCircle
} from 'lucide-react';

export default function B2bDashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reordering, setReordering] = useState<string | null>(null);
  const [reorderSuccess, setReorderSuccess] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/b2b/stats');
      if (res.data?.success) {
        setData(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load B2B dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handle1ClickReorder = async (order: any) => {
    try {
      setReordering(order.id);
      setReorderSuccess('');
      // Create new quotation RFQ based on previous order
      const res = await apiClient.post('/b2b/rfq', {
        title: `Reorder of #${order.orderNumber}`,
        notes: `Repeat batch run. Exact specs from previous order #${order.orderNumber}.`,
        quantity: order.items?.reduce((sum: number, i: any) => sum + (i.quantity || 1), 0) || 5,
        targetDeadline: 'Standard wholesale 7-day delivery',
      });
      if (res.data?.success) {
        setReorderSuccess(`Repeat fabrication request dispatched for order #${order.orderNumber}! Quotation ID: ${res.data.data.id}`);
        fetchStats();
      }
    } catch (err: any) {
      alert(`Reorder failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setReordering(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <div className="w-8 h-8 border-4 border-[#FF7A3D] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-[var(--text-muted)] font-mono">Loading B2B Wholesale Portal...</p>
      </div>
    );
  }

  const profile = data?.profile || {};
  const metrics = data?.metrics || {};
  const recentOrders = data?.recentOrders || [];
  const recentQuotations = data?.recentQuotations || [];

  return (
    <div className="space-y-8 font-sans pb-16">
      {/* Top Shop Banner */}
      <div className="bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-transparent border-2 border-orange-500/30 rounded-xl p-6 relative overflow-hidden shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider bg-[#FF7A3D] text-white rounded-md">
                B2B Commercial Account
              </span>
              <span className="text-xs text-[var(--text-muted)]">{profile.shopType || 'Commercial Fabrication'}</span>
            </div>
            <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
              {profile.shopName || `${user?.firstName}'s Wholesale Shop`}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Contact: <span className="font-bold text-[var(--text-primary)]">{profile.contactRole || 'Owner'}</span> • Phone: <span className="font-mono">{profile.phone || user?.phone || '017XXXXXXXX'}</span> • Address: <span className="font-medium">{profile.shopAddress || 'Dhaka, Bangladesh'}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => router.push('/b2b/rfq')}
              className="pixel-btn px-4 py-2 text-xs font-bold bg-[#FF7A3D] text-white rounded-md flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <FileText className="w-4 h-4" /> Request Bulk Quote (RFQ)
            </button>
            <button
              onClick={() => router.push('/products')}
              className="pixel-btn-outline px-4 py-2 text-xs font-bold rounded-md flex items-center gap-1.5 cursor-pointer"
            >
              Browse Full Catalog <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {reorderSuccess && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{reorderSuccess}</span>
        </div>
      )}

      {/* 4 Commercial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total B2B Spend</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-[var(--text-primary)] font-mono">
            ৳ {metrics.totalSpent?.toLocaleString() || '0'}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">Cumulative wholesale fabrication</p>
        </div>

        <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Wholesale Savings</span>
            <TrendingUp className="w-4 h-4 text-orange-600" />
          </div>
          <p className="text-2xl font-black text-[#FF7A3D] font-mono">
            ৳ {metrics.estimatedSavings?.toLocaleString() || '0'}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">Saved via {metrics.customDiscountPct || 15}% wholesale tier</p>
        </div>

        <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active In-Production</span>
            <Package className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-[var(--text-primary)] font-mono">
            {metrics.activeOrdersCount || 0}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">Orders currently printing / shipping</p>
        </div>

        <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 rounded-xl shadow-xs">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Pending RFQs</span>
            <Clock className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-[var(--text-primary)] font-mono">
            {metrics.pendingQuotesCount || 0}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">Quotations awaiting engineering review</p>
        </div>
      </div>

      {/* Recent Orders & Delivery Tracking */}
      <div className="border-2 border-[var(--border-main)] bg-[var(--bg-surface)] rounded-xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[var(--border-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#FF7A3D]" /> Shop Orders & Delivery Tracking
            </h2>
            <p className="text-xs text-[var(--text-muted)]">Track batch fabrication progress or 1-click reorder recurring items</p>
          </div>

          <button
            onClick={() => router.push('/dashboard/orders')}
            className="text-xs font-bold text-[#FF7A3D] hover:underline flex items-center gap-1 cursor-pointer"
          >
            View All Orders <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            <Package className="w-8 h-8 mx-auto text-gray-300 dark:text-gray-700 mb-2" />
            No commercial orders placed yet. Submit your first RFQ or order wholesale catalog items.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-surface-warm)]/60 text-[var(--text-muted)] border-b border-[var(--border-soft)] font-mono text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-bold">Order #</th>
                  <th className="py-3 px-4 font-bold">Date</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold">Tracking #</th>
                  <th className="py-3 px-4 font-bold">Total</th>
                  <th className="py-3 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {recentOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-[var(--bg-surface-warm)]/30 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-[var(--text-primary)] font-mono">
                      #{order.orderNumber}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--text-muted)]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                        order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' :
                        order.status === 'PRINTING' ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300' :
                        'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px]">
                      {order.trackingNumber ? (
                        <span className="text-[#FF7A3D] font-bold">{order.trackingNumber}</span>
                      ) : (
                        <span className="text-[var(--text-muted)]">Pending dispatch</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[var(--text-primary)]">
                      ৳ {Number(order.totalAmount).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handle1ClickReorder(order)}
                        disabled={reordering === order.id}
                        className="pixel-btn px-2.5 py-1 text-[11px] font-bold bg-[#FF7A3D] text-white rounded flex items-center gap-1 cursor-pointer disabled:opacity-50 ml-auto"
                      >
                        <Repeat className={`w-3 h-3 ${reordering === order.id ? 'animate-spin' : ''}`} />
                        <span>{reordering === order.id ? 'Reordering...' : '1-Click Reorder'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent RFQs / Bulk Quotation Requests */}
      <div className="border border-[var(--border-main)] bg-[var(--bg-surface)] rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#FF7A3D]" /> Active Bulk Quotations & RFQs
          </h2>
          <button
            onClick={() => router.push('/b2b/rfq')}
            className="text-xs font-bold text-[#FF7A3D] hover:underline flex items-center gap-1 cursor-pointer"
          >
            Create New RFQ <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentQuotations.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] text-center py-4">No pending RFQs right now.</p>
        ) : (
          <div className="space-y-2">
            {recentQuotations.map((q: any) => (
              <div key={q.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface-warm)]/30 gap-2">
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">{q.specialInstructions || 'Commercial Print Job'}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Material: <span className="font-semibold">{q.material}</span> • Qty: <span className="font-semibold">{q.quantity}</span> • Resolution: <span className="font-semibold">{q.resolution}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                    q.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {q.status}
                  </span>
                  {q.totalPrice && (
                    <span className="font-mono font-bold text-xs text-[#FF7A3D]">
                      ৳ {Number(q.totalPrice).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
