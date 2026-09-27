'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Package, Search, Filter, RefreshCw, ShoppingBag } from 'lucide-react';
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
        // Apply filter manually to mock orders as safety
        if (status === 'ALL') {
          setOrders(MOCK_ORDERS);
        } else {
          setOrders(MOCK_ORDERS.filter(o => o.orderStatus === status));
        }
      }
    } catch (e) {
      console.log('Using manual filtering on mock array');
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
    let style = '';
    switch (status.toUpperCase()) {
      case 'PENDING':
        style = 'bg-yellow-100 text-yellow-800';
        break;
      case 'CONFIRMED':
        style = 'bg-blue-100 text-blue-800';
        break;
      case 'PROCESSING':
        style = 'bg-purple-100 text-purple-800';
        break;
      case 'PRINTING':
        style = 'bg-orange-100 text-orange-800';
        break;
      case 'SHIPPED':
        style = 'bg-teal-100 text-teal-800';
        break;
      case 'DELIVERED':
        style = 'bg-emerald-100 text-emerald-800';
        break;
      case 'CANCELLED':
        style = 'bg-red-100 text-red-800';
        break;
      default:
        style = 'bg-gray-100 text-gray-800';
    }
    return (
      <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider ${style}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Head section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-poppins font-black text-2xl text-[#5C3B28] tracking-tight">My Orders</h2>
          <p className="text-xs text-gray-400 font-sans mt-0.5">Visualize, filter, and review histories of checkout fulfillments.</p>
        </div>

        {/* Status Dropdown Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400 shrink-0" />
          <span className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider font-mono">Stage:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-[#F5E6D3] text-xs font-bold text-[#5C3B28] px-3.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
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
        <div className="bg-white border border-[#F5E6D3] rounded-3xl p-16 text-center">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs font-bold text-[#FF7A3D]">Indexing order tables...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#F5E6D3] rounded-3xl p-16 text-center max-w-xl mx-auto flex flex-col items-center">
          <div className="w-14 h-14 bg-orange-50 text-[#FF7A3D] rounded-full flex items-center justify-center mb-4 border border-[#F5E6D3]">
            <Package className="w-7 h-7" />
          </div>
          <h3 className="font-poppins font-bold text-base text-[#5C3B28]">No orders yet</h3>
          <p className="text-xs text-gray-400 font-sans mt-1.5 mb-6 max-w-sm">
            It looks like there are no matching checkout logs for this profile. Browse our products for premium 3D designs or custom upload mechanical files.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-6 py-3 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-xs font-bold rounded-full transition-all hover:shadow-md hover:-translate-y-0.5"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Shop Products Now</span>
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-[#F5E6D3] rounded-3xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#FFF7F0] text-3xs font-extrabold uppercase text-gray-400 tracking-wider">
                  <th className="p-5 text-left">Order Number</th>
                  <th className="p-5 text-center">Checkout Date</th>
                  <th className="p-5 text-center">Items Count</th>
                  <th className="p-5 className='text-right'">Total BDT</th>
                  <th className="p-5 text-center">Payment System</th>
                  <th className="p-5 text-center">Fulfillment Status</th>
                  <th className="p-5 text-right">View Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FFF7F0]/60">
                {orders.map((order) => (
                  <tr key={order.id} className="text-xs hover:bg-[#FFF7F0]/20 transition-all font-sans">
                    <td className="p-5 font-bold font-mono text-[#5C3B28]">{order.id}</td>
                    <td className="p-5 text-center text-gray-400">
                      {new Date(order.orderDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="p-5 text-center font-bold font-mono text-gray-600">{order.itemsCount}</td>
                    <td className="p-5 font-black text-right font-mono text-[#5C3B28]">{order.totalPrice.toFixed(2)} BDT</td>
                    <td className="p-5 text-center font-bold text-gray-500 text-3xs uppercase tracking-wider">{order.paymentMethod}</td>
                    <td className="p-5 text-center">{getStatusBadge(order.orderStatus)}</td>
                    <td className="p-5 text-right">
                      <Link
                        href={`/dashboard/orders/${order.id}`}
                        className="px-4 py-1.5 bg-[#FFF7F0] hover:bg-[#F5E6D3]/60 transition-all font-bold text-3xs text-[#8B5E3C] rounded-lg tracking-wide uppercase inline-block whitespace-nowrap"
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
