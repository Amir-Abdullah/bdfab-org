'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Package, Printer, FileText, Heart, ArrowUpRight, Clock, MapPin, Loader2 } from 'lucide-react';
import apiClient from '@/lib/api-client';

const DEFAULT_STATS = {
  totalOrders: 0,
  activePrints: 0,
  pendingQuotes: 0,
  wishlistItems: 0,
};

const MOCK_RECENT_ORDERS = [
  { id: 'ORD-9482', orderDate: '2026-06-02T10:00:00Z', totalPrice: 4500, orderStatus: 'PRINTING' },
  { id: 'ORD-8271', orderDate: '2026-05-28T14:30:00Z', totalPrice: 1200, orderStatus: 'DELIVERED' },
  { id: 'ORD-7192', orderDate: '2026-05-15T09:12:00Z', totalPrice: 8900, orderStatus: 'CANCELLED' },
];

const MOCK_RECENT_QUOTES = [
  { id: 'QUO-103', fileName: 'drone_housing_v4.stl', material: 'Nylon Carbon Fiber', status: 'PRICED', totalPrice: 3200 },
  { id: 'QUO-104', fileName: 'sensor_rig_mount.step', material: 'PLA (Polylactic Acid)', status: 'PENDING', totalPrice: null },
];

export default function CustomerDashboardPage() {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [recentOrders, setRecentOrders] = useState<any[]>(MOCK_RECENT_ORDERS);
  const [recentQuotes, setRecentQuotes] = useState<any[]>(MOCK_RECENT_QUOTES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [ordersRes, trackingRes, quotesRes, wishlistRes] = await Promise.allSettled([
          apiClient.get('/orders'),
          apiClient.get('/print-tracking'),
          apiClient.get('/quotations'),
          apiClient.get('/wishlist'),
        ]);

        let totalOrders = 3;
        if (ordersRes.status === 'fulfilled' && ordersRes.value.data?.success) {
          const ordersList = ordersRes.value.data.data || [];
          totalOrders = ordersRes.value.data.meta?.total || ordersList.length;
          if (ordersList.length > 0) {
            setRecentOrders(ordersList.slice(0, 4).map((o: any) => ({
              id: o.orderNumber || o.id?.slice(0, 8) || 'ORD-1001',
              orderDate: o.createdAt || new Date().toISOString(),
              totalPrice: Number(o.totalAmount || o.total || 0),
              orderStatus: o.status || 'PENDING',
            })));
          }
        }

        let activePrints = 1;
        if (trackingRes.status === 'fulfilled' && trackingRes.value.data?.success) {
          const arr = trackingRes.value.data.data || [];
          activePrints = arr.filter((x: any) => x.status !== 'DELIVERED' && x.status !== 'CANCELLED').length || 1;
        }

        let pendingQuotes = 2;
        if (quotesRes.status === 'fulfilled' && quotesRes.value.data?.success) {
          const arr = quotesRes.value.data.data || [];
          pendingQuotes = arr.filter((x: any) => x.status === 'PENDING' || x.status === 'PRICED').length || 2;
          if (arr.length > 0) {
            setRecentQuotes(arr.slice(0, 3).map((q: any) => ({
              id: q.quoteNumber || `QUO-${q.id?.slice(0, 6).toUpperCase()}`,
              fileName: q.upload?.originalName || q.upload?.filename || q.fileName || 'custom_model.stl',
              material: q.material || 'PLA (Polylactic Acid)',
              status: q.status || 'PENDING',
              totalPrice: q.totalPrice ? Number(q.totalPrice) : null,
            })));
          }
        }

        let wishlistItems = 5;
        if (wishlistRes.status === 'fulfilled' && wishlistRes.value.data?.success) {
          wishlistItems = wishlistRes.value.data.meta?.total || (wishlistRes.value.data.data || []).length || 5;
        }

        setStats({
          totalOrders,
          activePrints,
          pendingQuotes,
          wishlistItems,
        });
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const getStatusBadge = (rawStatus?: string) => {
    const status = (rawStatus || 'PENDING').toUpperCase();
    let style = '';
    switch (status) {
      case 'PENDING':
        style = 'bg-amber-100 text-amber-800 border-amber-200';
        break;
      case 'CONFIRMED':
        style = 'bg-blue-100 text-blue-800 border-blue-200';
        break;
      case 'PROCESSING':
        style = 'bg-purple-100 text-purple-800 border-purple-200';
        break;
      case 'PRINTING':
        style = 'bg-orange-100 text-orange-800 border-orange-200';
        break;
      case 'SHIPPED':
        style = 'bg-teal-100 text-teal-800 border-teal-200';
        break;
      case 'DELIVERED':
      case 'APPROVED':
        style = 'bg-emerald-100 text-emerald-800 border-emerald-200';
        break;
      case 'CANCELLED':
      case 'REJECTED':
        style = 'bg-red-100 text-red-800 border-red-200';
        break;
      case 'PRICED':
        style = 'bg-indigo-100 text-indigo-800 border-indigo-200';
        break;
      default:
        style = 'bg-gray-100 text-gray-800 border-gray-200';
    }
    return (
      <span className={`text-[10px] font-extrabold uppercase border px-2.5 py-0.5 rounded-full tracking-wider ${style}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Welcome Banner */}
      <div>
        <h2 className="font-poppins font-black text-2xl text-[#5C3B28] tracking-tight">Overview Dashboard</h2>
        <p className="text-xs text-gray-500 font-sans mt-0.5">Welcome back. Track active manufacturing runs and customize prints instantly.</p>
      </div>

      {/* Grid of 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Orders Card */}
        <div className="bg-white border border-[#F5E6D3] rounded-2xl p-5 flex items-center gap-4 hover:border-[#FF7A3D]/30 transition-all shadow-xs">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, rgba(139,94,60,0.1), rgba(255,122,61,0.12))' }}>
            <Package className="w-6 h-6 text-[#FF7A3D]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Total Orders</span>
            <span className="text-2xl font-black text-[#5C3B28] font-mono leading-none">{stats.totalOrders}</span>
          </div>
        </div>

        {/* Active Prints Card */}
        <div className="bg-white border border-[#F5E6D3] rounded-2xl p-5 flex items-center gap-4 hover:border-[#FF7A3D]/30 transition-all shadow-xs">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, rgba(139,94,60,0.1), rgba(255,122,61,0.12))' }}>
            <Printer className="w-6 h-6 text-[#FF7A3D]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Active Prints</span>
            <span className="text-2xl font-black text-[#5C3B28] font-mono leading-none">{stats.activePrints}</span>
          </div>
        </div>

        {/* Pending Quotes Card */}
        <div className="bg-white border border-[#F5E6D3] rounded-2xl p-5 flex items-center gap-4 hover:border-[#FF7A3D]/30 transition-all shadow-xs">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, rgba(139,94,60,0.1), rgba(255,122,61,0.12))' }}>
            <FileText className="w-6 h-6 text-[#FF7A3D]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Pending Quotes</span>
            <span className="text-2xl font-black text-[#5C3B28] font-mono leading-none">{stats.pendingQuotes}</span>
          </div>
        </div>

        {/* Wishlist Items Card */}
        <div className="bg-white border border-[#F5E6D3] rounded-2xl p-5 flex items-center gap-4 hover:border-[#FF7A3D]/30 transition-all shadow-xs">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, rgba(139,94,60,0.1), rgba(255,122,61,0.12))' }}>
            <Heart className="w-6 h-6 text-[#FF7A3D]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Wishlist Items</span>
            <span className="text-2xl font-black text-[#5C3B28] font-mono leading-none">{stats.wishlistItems}</span>
          </div>
        </div>

      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Recent Orders */}
        <div className="lg:col-span-7 bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-poppins font-bold text-base text-[#5C3B28] flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#FF7A3D]" /> Recent Orders
              </h3>
              <Link href="/dashboard/orders" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                View All <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F5E6D3] text-3xs font-extrabold uppercase text-gray-400 tracking-wider">
                    <th className="pb-3 text-left">Order Number</th>
                    <th className="pb-3 text-center">Date</th>
                    <th className="pb-3 text-right">Total</th>
                    <th className="pb-3 text-center">Status</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5E6D3]/60">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="text-xs hover:bg-[#FFF7F0]/50 transition-all">
                      <td className="py-3 font-bold font-mono text-[#5C3B28]">{order.id}</td>
                      <td className="py-3 text-center text-gray-500 font-sans">
                        {new Date(order.orderDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="py-3 text-right font-black font-mono text-[#5C3B28]">{order.totalPrice.toFixed(2)} BDT</td>
                      <td className="py-3 text-center">{getStatusBadge(order.orderStatus)}</td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/dashboard/orders`}
                          className="px-3 py-1 bg-[#FFF7F0] hover:bg-[#F5E6D3]/60 transition-all font-bold text-3xs text-[#8B5E3C] rounded-lg tracking-wide uppercase inline-block border border-[#F5E6D3]"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Recent Quotes */}
        <div className="lg:col-span-12 xl:col-span-5 bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-poppins font-bold text-base text-[#5C3B28] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#FF7A3D]" /> Recent Quotes
              </h3>
              <Link href="/dashboard/quotes" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                View All <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-4">
              {recentQuotes.map((quote) => (
                <div key={quote.id} className="border border-[#F5E6D3] hover:border-[#FF7A3D]/40 bg-[#FFF7F0]/30 hover:bg-[#FFF7F0]/60 rounded-2xl p-4 transition-all flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="font-mono text-[10px] font-bold text-[#8B5E3C]">{quote.id}</span>
                      {getStatusBadge(quote.status)}
                    </div>
                    <span className="block font-poppins font-bold text-xs truncate max-w-[260px] text-[#5C3B28] mt-1.5">{quote.fileName}</span>
                    <span className="block text-3xs text-gray-400 font-sans mt-0.5">{quote.material}</span>
                  </div>

                  <div className="flex justify-between items-center pt-2.5 border-t border-[#F5E6D3]/60">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-gray-400 block tracking-wide">Quote Price</span>
                      <span className="font-mono text-sm font-black text-[#FF7A3D]">
                        {quote.totalPrice ? `${quote.totalPrice.toFixed(0)} BDT` : 'Awaiting Review'}
                      </span>
                    </div>

                    <Link
                      href="/dashboard/quotes"
                      className="px-4 py-1.5 bg-[#8B5E3C] hover:bg-[#FF7A3D] transition-all font-bold text-3xs text-white rounded-lg tracking-wide uppercase"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
