'use client';

import { useState, useEffect } from 'react';
import { Package, Edit3, X, CheckCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';

const MOCK_ADMIN_ORDERS = [
  { id: 'ORD-9482', customerName: 'Imtiaz Rezwan', date: '2026-06-02T10:00:00Z', items: 'Drone Housing (x1), sensor Mount (x1)', total: 4750, paymentMethod: 'Card (SSL)', paymentStatus: 'COMPLETED', orderStatus: 'PRINTING' },
  { id: 'ORD-8271', customerName: 'Nafis Ahmed', date: '2026-05-28T14:30:00Z', items: 'Clamping bracket (x1)', total: 1200, paymentMethod: 'bKash Mobile', paymentStatus: 'COMPLETED', orderStatus: 'DELIVERED' },
  { id: 'ORD-7192', customerName: 'Rakibul Hasan', date: '2026-05-15T09:12:00Z', items: 'Architectural column (x5)', total: 8900, paymentMethod: 'Cash on Delivery', paymentStatus: 'PENDING', orderStatus: 'CANCELLED' },
  { id: 'ORD-6218', customerName: 'Tanvir Hossain', date: '2026-05-10T11:15:00Z', items: 'Electronic Box Casing (x3)', total: 3400, paymentMethod: 'Card (SSL)', paymentStatus: 'COMPLETED', orderStatus: 'PENDING' },
  { id: 'ORD-5192', customerName: 'Sajid Islam', date: '2026-05-08T17:20:00Z', items: 'Gears assembly (x2)', total: 6100, paymentMethod: 'Nagad Mobile', paymentStatus: 'COMPLETED', orderStatus: 'SHIPPED' },
  { id: 'ORD-4190', customerName: 'Ziaul Hoque', date: '2026-05-05T08:00:00Z', items: 'Prototypes PLA skid (x1)', total: 800, paymentMethod: 'Cash on Delivery', paymentStatus: 'PENDING', orderStatus: 'CONFIRMED' },
  { id: 'ORD-3120', customerName: 'Farhana Chowdhury', date: '2026-05-02T13:40:00Z', items: 'Prosthetic hand assembly (x1)', total: 14500, paymentMethod: 'Card (SSL)', paymentStatus: 'COMPLETED', orderStatus: 'PROCESSING' },
  { id: 'ORD-2980', customerName: 'Mohammad Ali', date: '2026-04-28T16:12:00Z', items: 'Custom resin teeth (x15)', total: 18000, paymentMethod: 'Card (SSL)', paymentStatus: 'COMPLETED', orderStatus: 'PRINTING' }
];

const ORDER_STATUS_VALUES = [
  'ALL',
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'PRINTING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED'
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>(MOCK_ADMIN_ORDERS);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');

  // Modal Status Override state
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [statusOverride, setStatusOverride] = useState('PENDING');
  const [overrideNotes, setOverrideNotes] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchAdminOrders = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/orders');
      const items = res.data?.data || (Array.isArray(res.data) ? res.data : null);
      if (Array.isArray(items) && items.length > 0) {
        setOrders(items);
      } else {
        setOrders(MOCK_ADMIN_ORDERS);
      }
    } catch (e) {
      console.log('Admin orders GET fallback.');
      setOrders(MOCK_ADMIN_ORDERS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      fetchAdminOrders();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const handleOpenStatusModal = (ord: any) => {
    setUpdatingOrderId(ord.id);
    setStatusOverride(ord.orderStatus || ord.status || 'PENDING');
    setOverrideNotes('');
  };

  const handleCommitStatusOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updatingOrderId) return;

    // Optimistic immediate update so UI updates without requiring page reload
    setOrders((prev) =>
      prev.map((o) => (o.id === updatingOrderId ? { ...o, orderStatus: statusOverride, status: statusOverride } : o))
    );

    try {
      const res = await apiClient.patch(`/orders/${updatingOrderId}/status`, {
        status: statusOverride,
        notes: overrideNotes,
      });

      if (res.data?.success) {
        fetchAdminOrders();
      }
    } catch (err) {
      console.warn('API status patch failed, keeping optimistic state.');
    }

    setUpdatingOrderId(null);
    setToastMessage(`Order status modified for ${updatingOrderId}`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleVerifyPayment = async (orderId: string) => {
    try {
      await apiClient.patch(`/orders/${orderId}/status`, {
        paymentStatus: 'PAID',
        notes: 'Payment verified manually by Admin',
      });
      fetchAdminOrders();
      setToastMessage(`Payment marked as PAID for order ${orderId}`);
    } catch (err: any) {
      console.warn('Verify payment failed:', err);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: 'PAID' } : o))
      );
      setToastMessage(`Payment marked as PAID (local update)`);
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getStatusBadge = (rawStatus?: string) => {
    const status = (rawStatus || 'PENDING').toUpperCase();
    let badgeClass = 'pixel-badge';
    switch (status) {
      case 'PENDING':
        badgeClass = 'pixel-badge pixel-badge-gold';
        break;
      case 'CONFIRMED':
        badgeClass = 'pixel-badge pixel-badge-cyan';
        break;
      case 'PROCESSING':
      case 'PRINTING':
        badgeClass = 'pixel-badge pixel-badge-orange';
        break;
      case 'SHIPPED':
        badgeClass = 'pixel-badge pixel-badge-cyan';
        break;
      case 'DELIVERED':
        badgeClass = 'pixel-badge pixel-badge-mint';
        break;
      case 'CANCELLED':
        badgeClass = 'pixel-badge bg-rose-600 text-white';
        break;
      default:
        badgeClass = 'pixel-badge';
    }
    return (
      <span className={badgeClass}>
        {status}
      </span>
    );
  };

  const getPaymentBadge = (status: string) => {
    if ((status || '').toUpperCase() === 'COMPLETED' || (status || '').toUpperCase() === 'PAID') {
      return (
        <span className="pixel-badge pixel-badge-mint">
          PAID
        </span>
      );
    }
    return (
      <span className="pixel-badge pixel-badge-gold">
        UNPAID
      </span>
    );
  };

  // Filter list by chips
  const filteredOrders = activeTab === 'ALL'
    ? orders
    : orders.filter((o) => (o.orderStatus || o.status || '').toUpperCase() === activeTab);

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper head segment */}
      <div className="pixel-box p-6 bg-[#1C1410] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">FULFILLMENT DISPATCH</span>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-white uppercase tracking-wide">
            Order Routing Hub
          </h1>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            Dispatch, routing, & payment validations for e-commerce purchases.
          </p>
        </div>
      </div>

      {/* Success alerts toast */}
      {toastMessage && (
        <div className="pixel-box p-4 bg-[#1C1410] text-emerald-400 text-xs font-pixel uppercase flex items-center gap-2">
          <CheckCircle className="w-4.5 h-4.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Filter status Chips row */}
      <div className="flex flex-wrap gap-2 select-none">
        {ORDER_STATUS_VALUES.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-pixel uppercase tracking-wide transition-all border-2 cursor-pointer min-h-[40px] ${
              activeTab === tab
                ? 'bg-[#FF7A3D] text-white border-[#FF7A3D] shadow-[2px_2px_0px_#000]'
                : 'bg-[#1C1410] border-[var(--border-soft)] text-gray-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main orders visual tables */}
      {loading ? (
        <div className="pixel-box p-14 text-center bg-[#1C1410]">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-xs font-pixel text-white uppercase">Structuring operations flow index...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="pixel-box p-12 text-center bg-[#1C1410] max-w-xl mx-auto space-y-3">
          <Info className="w-10 h-10 text-[#FF7A3D] mx-auto" />
          <span className="block font-pixel font-bold text-sm text-white uppercase">No orders found</span>
          <p className="text-xs text-gray-400 font-sans">No matching records corresponding to chip selection.</p>
        </div>
      ) : (
        <div className="pixel-box overflow-hidden bg-[#1C1410]">
          <div className="overflow-x-auto w-full">
            <table className="w-full min-w-[700px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-soft)] text-[10px] font-pixel uppercase text-gray-400">
                  <th className="p-4 text-left">Order #</th>
                  <th className="p-4 text-left">Customer</th>
                  <th className="p-4 text-center">Filing Date</th>
                  <th className="p-4 text-left">Payment & Trx</th>
                  <th className="p-4 text-right">Total (BDT)</th>
                  <th className="p-4 text-center">Payment</th>
                  <th className="p-4 text-center">State</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono text-xs">
                {filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-white/5 transition-all">
                    <td className="p-4 font-bold text-[#FF7A3D]">{ord.id || ord.orderNumber}</td>
                    <td className="p-4 text-white font-bold font-sans">
                      {ord.customerName || (ord.user ? `${ord.user.firstName || ''} ${ord.user.lastName || ''}` : 'Guest')}
                    </td>
                    <td className="p-4 text-center text-gray-400 text-[10px]">
                      {new Date(ord.date || ord.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="p-4 text-gray-300 font-sans">
                      <span className="block font-bold text-xs">{ord.paymentMethod}</span>
                      {(ord.paymentReference || ord.transactions?.[0]?.paymentReference) && (
                        <span className="block font-mono text-[10px] text-[#FF7A3D] mt-0.5">
                          Trx: {ord.paymentReference || ord.transactions?.[0]?.paymentReference}
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-bold text-right font-mono text-white">
                      ৳{Number(ord.total || ord.totalAmount || 0).toLocaleString()}
                    </td>
                    <td className="p-4 text-center">
                      {getPaymentBadge(ord.paymentStatus)}
                    </td>
                    <td className="p-4 text-center">{getStatusBadge(ord.orderStatus || ord.status)}</td>
                    <td className="p-4 text-right">
                      <div className="flex gap-2 justify-end items-center flex-wrap">
                        {ord.paymentStatus !== 'PAID' && (
                          <button
                            onClick={() => handleVerifyPayment(ord.id)}
                            className="p-2 bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 text-emerald-400 text-[10px] font-pixel uppercase transition-all cursor-pointer min-h-[36px]"
                            title="Verify and mark as PAID"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenStatusModal(ord)}
                          className="pixel-btn text-[10px] py-1 px-3 inline-flex items-center gap-1.5 cursor-pointer min-h-[36px]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Override</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* OVERRIDE STATUS MODAL */}
      <AnimatePresence>
        {updatingOrderId && (
          <>
            <div className="fixed inset-0 bg-black/80 z-45" onClick={() => setUpdatingOrderId(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pixel-box p-4 sm:p-6 bg-[#1C1410] w-[calc(100vw-2rem)] max-w-sm z-50 shadow-2xl space-y-4"
            >
              
              {/* Header block */}
              <div className="flex justify-between items-center pb-2.5 border-b border-[var(--border-soft)]">
                <div>
                  <h4 className="font-pixel font-bold text-sm text-white uppercase">Fulfillment Override</h4>
                  <span className="font-mono text-xs text-[#FF7A3D]">{updatingOrderId}</span>
                </div>
                <button
                  onClick={() => setUpdatingOrderId(null)}
                  className="p-1 text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5 text-[#FF7A3D]" />
                </button>
              </div>

              {/* Form Override body */}
              <form onSubmit={handleCommitStatusOverride} className="space-y-4">
                
                <div>
                  <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Destination State</label>
                  <select
                    value={statusOverride}
                    onChange={(e) => setStatusOverride(e.target.value)}
                    className="pixel-input text-xs"
                  >
                    {ORDER_STATUS_VALUES.filter(s => s !== 'ALL').map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Tracking Note logs</label>
                  <textarea
                    rows={3}
                    value={overrideNotes}
                    onChange={(e) => setOverrideNotes(e.target.value)}
                    className="pixel-input text-xs resize-none"
                    placeholder="e.g. Bed calibrated at 220C, nozzle extrusion validated."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setUpdatingOrderId(null)}
                    className="p-2.5 bg-[#120D0A] border border-[var(--border-soft)] text-gray-400 text-xs font-pixel uppercase px-3 min-h-[44px] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="pixel-btn text-xs px-4 min-h-[44px] cursor-pointer"
                  >
                    Commit Status
                  </button>
                </div>

              </form>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
