'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Package, Filter, ShoppingBag } from 'lucide-react';
import apiClient from '@/lib/api-client';

const MOCK_ORDERS = [
  { id: 'ORD-9482', orderDate: '2026-06-02T10:00:00Z', itemsCount: 2, totalPrice: 4500, paymentMethod: 'Card (SSL)', orderStatus: 'PRINTING' },
  { id: 'ORD-8271', orderDate: '2026-05-28T14:30:00Z', itemsCount: 1, totalPrice: 1200, paymentMethod: 'bKash Mobile', orderStatus: 'DELIVERED' },
  { id: 'ORD-7192', orderDate: '2026-05-15T09:12:00Z', itemsCount: 4, totalPrice: 8900, paymentMethod: 'Cash on Delivery', orderStatus: 'CANCELLED' },
];

export default function MyOrdersPage() {
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const isMounted = useRef(false);

  const fetchOrders = async (status: string, isRefetch = false) => {
    if (isRefetch) {
      setLoading(true);
    }
    try {
      const qParam = status !== 'ALL' ? `?status=${status.toLowerCase()}` : '';
      const res = await apiClient.get(`/orders${qParam}`);
      if (res.data?.success && res.data.data) {
        setOrders(res.data.data);
      } else {
        if (status === 'ALL') {
          setOrders(MOCK_ORDERS);
        } else {
          setOrders(MOCK_ORDERS.filter(o => o.orderStatus === status));
        }
      }
    } catch {
      if (status === 'ALL') {
        setOrders(MOCK_ORDERS);
      } else {
        setOrders(MOCK_ORDERS.filter(o => o.orderStatus === status));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(statusFilter, isMounted.current);
    isMounted.current = true;
  }, [statusFilter]);

  const getStatusBadge = (status: string) => {
    let badgeClass = 'pixel-badge';
    switch (status.toUpperCase()) {
      case 'PENDING':
        badgeClass = 'pixel-badge pixel-badge-gold';
        break;
      case 'CONFIRMED':
      case 'PROCESSING':
        badgeClass = 'pixel-badge pixel-badge-cyan';
        break;
      case 'PRINTING':
        badgeClass = 'pixel-badge pixel-badge-orange';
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

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Head section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">FULFILLMENT LEDGER</span>
          <h2 className="font-pixel font-bold text-2xl sm:text-3xl text-[var(--text-primary)] uppercase tracking-wide">
            My Orders
          </h2>
          <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
            Visualize, filter, and review histories of checkout fulfillments.
          </p>
        </div>

        {/* Status Dropdown Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#FF7A3D] shrink-0" />
          <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider font-mono">Stage:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pixel-input text-xs font-bold py-1.5 px-3"
          >
            <option value="ALL">All States</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="PRINTING">Printing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Container */}
      {loading ? (
        <div className="pixel-box p-16 text-center bg-[var(--bg-surface)]">
          <div className="w-8 h-8 border-4 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs font-bold text-[#FF7A3D] font-mono">Indexing order tables...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="pixel-box p-12 sm:p-16 text-center max-w-xl mx-auto flex flex-col items-center bg-[var(--bg-surface)]">
          <div className="w-14 h-14 bg-[var(--bg-surface-warm)] text-[#FF7A3D] border-2 border-[var(--border-main)] flex items-center justify-center mb-4">
            <Package className="w-7 h-7" />
          </div>
          <h3 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase">No orders yet</h3>
          <p className="text-xs text-[var(--text-muted)] font-sans mt-1.5 mb-6 max-w-sm">
            It looks like there are no matching checkout logs for this profile. Browse our products for premium 3D designs or custom upload mechanical files.
          </p>
          <Link
            href="/products"
            className="pixel-btn text-xs inline-flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Shop Products Now</span>
          </Link>
        </div>
      ) : (
        <div className="pixel-box overflow-hidden bg-[var(--bg-surface)]">
          <div className="overflow-x-auto w-full">
            <table className="w-full min-w-[650px] text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[var(--border-soft)] text-[10px] font-extrabold uppercase text-[var(--text-muted)] tracking-wider">
                  <th className="p-4 sm:p-5 text-left">Order Number</th>
                  <th className="p-4 sm:p-5 text-center">Checkout Date</th>
                  <th className="p-4 sm:p-5 text-center">Items Count</th>
                  <th className="p-4 sm:p-5 text-right">Total BDT</th>
                  <th className="p-4 sm:p-5 text-center">Payment System</th>
                  <th className="p-4 sm:p-5 text-center">Fulfillment Status</th>
                  <th className="p-4 sm:p-5 text-right">View Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {orders.map((order) => (
                  <tr key={order.id} className="text-xs hover:bg-[var(--bg-surface-warm)] transition-colors font-sans">
                    <td className="p-4 sm:p-5 font-bold font-mono text-[var(--text-primary)]">{order.id}</td>
                    <td className="p-4 sm:p-5 text-center text-[var(--text-muted)]">
                      {new Date(order.orderDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="p-4 sm:p-5 text-center font-bold font-mono text-[var(--text-primary)]">{order.itemsCount}</td>
                    <td className="p-4 sm:p-5 font-bold text-right font-mono text-[var(--text-primary)]">{order.totalPrice.toFixed(2)} BDT</td>
                    <td className="p-4 sm:p-5 text-center font-bold text-[var(--text-muted)] text-[10px] uppercase tracking-wider">{order.paymentMethod}</td>
                    <td className="p-4 sm:p-5 text-center">{getStatusBadge(order.orderStatus)}</td>
                    <td className="p-4 sm:p-5 text-right">
                      <Link
                        href={`/dashboard/orders/${order.id}`}
                        className="pixel-btn-outline px-3 py-1.5 font-bold text-[10px] tracking-wide uppercase inline-block whitespace-nowrap"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
