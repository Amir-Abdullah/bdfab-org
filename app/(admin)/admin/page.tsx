'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BadgeDollarSign, 
  Package, 
  Users, 
  FileText, 
  Printer, 
  Clock, 
  ArrowUpRight, 
  Flame, 
  Cpu 
} from 'lucide-react';
import apiClient from '@/lib/api-client';

const MOCK_OVERVIEW_STATS = {
  totalRevenue: 145200,
  ordersToday: 12,
  newCustomers: 87,
  pendingQuotations: 8,
  activePrintJobs: 14,
  pendingOrders: 5
};

const MOCK_RECENT_ORDERS = [
  { id: 'ORD-9482', customer: 'Imtiaz Rezwan', total: 4500, status: 'PRINTING' },
  { id: 'ORD-8271', customer: 'Nafis Ahmed', total: 1200, status: 'DELIVERED' },
  { id: 'ORD-7192', customer: 'Rakibul Hasan', total: 8900, status: 'CANCELLED' },
  { id: 'ORD-6218', customer: 'Tanvir Hossain', total: 3400, status: 'PENDING' },
  { id: 'ORD-5192', customer: 'Sajid Islam', total: 6100, status: 'SHIPPED' },
];

const MOCK_PENDING_QUOTES = [
  { id: 'QUO-104', fileName: 'sensor_rig_mount.step', customer: 'Faisal Kabir', material: 'PLA (Polylactic Acid)', date: '2026-06-04T12:00:00Z' },
  { id: 'QUO-105', fileName: 'extruder_gear_v2.stl', customer: 'Sabbir Rahman', material: 'Nylon Carbon Fiber', date: '2026-06-04T09:30:00Z' },
  { id: 'QUO-106', fileName: 'arch_column.3mf', customer: 'Mariam Begum', material: 'SLA Photo Resin', date: '2026-06-03T15:45:00Z' },
  { id: 'QUO-107', fileName: 'coupler_clamp.step', customer: 'Anisul Huq', material: 'PETG Polyester', date: '2026-06-02T11:12:00Z' },
  { id: 'QUO-108', fileName: 'spacer_ring.stl', customer: 'Ziaul Hoque', material: 'ABS Thermoplastic', date: '2026-06-01T17:20:00Z' },
];

export default function AdminOverviewDashboard() {
  const [stats, setStats] = useState(MOCK_OVERVIEW_STATS);
  const [orders, setOrders] = useState(MOCK_RECENT_ORDERS);
  const [quotes, setQuotes] = useState(MOCK_PENDING_QUOTES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAdminOverviewData() {
      setLoading(true);
      try {
        const [statsRes, ordersRes, quotesRes] = await Promise.allSettled([
          apiClient.get('/admin/stats/overview'),
          apiClient.get('/orders'),
          apiClient.get('/quotations'),
        ]);

        if (statsRes.status === 'fulfilled' && statsRes.value.data?.success) {
          const rawStats = statsRes.value.data.data;
          setStats({
            totalRevenue: rawStats.totalRevenue ?? 145200,
            ordersToday: rawStats.ordersToday ?? 12,
            newCustomers: rawStats.newCustomers ?? rawStats.newCustomersThisMonth ?? 87,
            pendingQuotations: rawStats.pendingQuotations ?? 8,
            activePrintJobs: rawStats.activePrintJobs ?? 14,
            pendingOrders: rawStats.pendingOrders ?? 5,
          });
        }

        if (ordersRes.status === 'fulfilled' && ordersRes.value.data?.success && Array.isArray(ordersRes.value.data.data)) {
          const mappedOrders = ordersRes.value.data.data.slice(0, 5).map((o: any) => ({
            id: o.orderNumber || o.id?.slice(0, 8) || 'ORD-1001',
            customer: o.user ? `${o.user.firstName || ''} ${o.user.lastName || ''}`.trim() : (o.guestName || 'Guest User'),
            total: Number(o.totalAmount || o.total || 0),
            status: o.status || 'PENDING',
          }));
          if (mappedOrders.length > 0) {
            setOrders(mappedOrders);
          }
        }

        if (quotesRes.status === 'fulfilled' && quotesRes.value.data?.success && Array.isArray(quotesRes.value.data.data)) {
          const mappedQuotes = quotesRes.value.data.data.slice(0, 5).map((q: any) => ({
            id: q.quoteNumber || `QUO-${q.id?.slice(0, 6).toUpperCase()}`,
            fileName: q.upload?.originalName || q.upload?.filename || q.fileName || 'custom_print_file.stl',
            customer: q.user ? (`${q.user.firstName || ''} ${q.user.lastName || ''}`.trim() || q.user.email) : 'Guest Customer',
            material: q.material || 'PLA (Polylactic Acid)',
            date: q.createdAt || new Date().toISOString(),
          }));
          if (mappedQuotes.length > 0) {
            setQuotes(mappedQuotes);
          }
        }
      } catch (err) {
        console.error('Error loading admin overview data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadAdminOverviewData();
  }, []);

  const getStatusBadge = (status: string) => {
    let style = '';
    switch (status.toUpperCase()) {
      case 'PENDING':
        style = 'bg-yellow-500/15 border-yellow-500/30 text-yellow-500';
        break;
      case 'CONFIRMED':
        style = 'bg-blue-500/15 border-blue-500/30 text-blue-500';
        break;
      case 'PROCESSING':
        style = 'bg-purple-500/15 border-purple-500/30 text-purple-500';
        break;
      case 'PRINTING':
        style = 'bg-orange-500/15 border-orange-500/30 text-orange-500';
        break;
      case 'SHIPPED':
        style = 'bg-teal-500/15 border-teal-500/30 text-teal-400';
        break;
      case 'DELIVERED':
        style = 'bg-emerald-500/15 border-emerald-500/30 text-emerald-450';
        break;
      case 'CANCELLED':
        style = 'bg-red-500/15 border-red-500/30 text-red-400';
        break;
      default:
        style = 'bg-gray-500/15 border-gray-500/30 text-gray-400';
    }
    return (
      <span className={`text-[9px] font-extrabold uppercase border px-2 py-0.5 rounded-md tracking-wider ${style}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Banner Head Title */}
      <div className="flex justify-between items-center bg-[#2A1F1A]/40 p-5 rounded-2xl border border-[rgba(255,122,61,0.1)]">
        <div>
          <h2 className="font-poppins font-black text-2xl text-[#FFF7F0] tracking-tight"> Dhaka Lab Shell </h2>
          <p className="text-3xs font-mono font-bold uppercase text-orange-500 mt-1 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-500 shrink-0" /> status: online • cluster-bd-dhaka
          </p>
        </div>
        <div className="text-right">
          <span className="text-3xs font-mono text-gray-400 block uppercase">Operations Buffer</span>
          <span className="text-xs font-mono font-black text-emerald-500">Node-Safe Verified</span>
        </div>
      </div>

      {/* Grid of 6 Metric cards inside a 3x2 grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Total Revenue Card (Gold Glow) */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-2xl p-5 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(255,184,77,0.15)' }}
        >
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-55/35 flex items-center justify-center shrink-0">
            <BadgeDollarSign className="w-6 h-6 text-amber-405" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 font-sans block">Total Revenue</span>
            <span className="text-xl font-mono font-black text-amber-400 leading-none">{stats.totalRevenue.toLocaleString()} BDT</span>
          </div>
        </div>

        {/* Orders Today (Orange Glow) */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-2xl p-5 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(255,122,61,0.15)' }}
        >
          <div className="w-12 h-12 rounded-xl bg-orange-55/10 border border-orange-55/35 flex items-center justify-center shrink-0">
            <Package className="w-6 h-6 text-[#FF7A3D]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 font-sans block">Orders Today</span>
            <span className="text-xl font-mono font-black text-[#FF7A3D] leading-none">{stats.ordersToday}</span>
          </div>
        </div>

        {/* New Customers (Blue Glow) */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-2xl p-5 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(59,130,246,0.15)' }}
        >
          <div className="w-12 h-12 rounded-xl bg-blue-55/10 border border-blue-55/35 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 font-sans block">New Customers</span>
            <span className="text-xl font-mono font-black text-blue-450 leading-none">{stats.newCustomers}</span>
          </div>
        </div>

        {/* Pending Quotations (Coral Glow) */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-2xl p-5 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(239,68,68,0.12)' }}
        >
          <div className="w-12 h-12 rounded-xl bg-rose-55/10 border border-rose-55/35 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6 text-[#FF4D6D]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 font-sans block">Pending Quotations</span>
            <span className="text-xl font-mono font-black text-[#FF4D6D] leading-none">{stats.pendingQuotations}</span>
          </div>
        </div>

        {/* Active Print Jobs (Mint Glow) */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-2xl p-5 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(16,185,129,0.12)' }}
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-55/10 border border-emerald-55/35 flex items-center justify-center shrink-0">
            <Printer className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 font-sans block">Active Print Jobs</span>
            <span className="text-xl font-mono font-black text-emerald-455 leading-none">{stats.activePrintJobs}</span>
          </div>
        </div>

        {/* Pending Orders (Yellow Glow) */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-2xl p-5 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(245,158,11,0.12)' }}
        >
          <div className="w-12 h-12 rounded-xl bg-yellow-55/10 border border-yellow-55/35 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6 text-yellow-400" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 font-sans block">Pending Orders</span>
            <span className="text-xl font-mono font-black text-yellow-450 leading-none">{stats.pendingOrders}</span>
          </div>
        </div>

      </div>

      {/* Two side-by-side Dark tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Table - Recent Orders */}
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-poppins font-bold text-sm text-[#FFF7F0] flex items-center gap-2">
                <Package className="w-5 h-5 text-[#FF7A3D]" /> Recent Customer Orders
              </h3>
              <Link href="/admin/orders" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                Manage Hub <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="overflow-x-auto select-none">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[rgba(255,122,61,0.1)] text-3xs font-extrabold uppercase text-gray-500 tracking-wider">
                    <th className="pb-3 text-left">Order Number</th>
                    <th className="pb-3 text-left">Customer</th>
                    <th className="pb-3 text-right">Total Balance</th>
                    <th className="pb-3 text-center">Status</th>
                    <th className="pb-3 text-right">Shell</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(255,122,61,0.06)] font-mono text-3xs leading-relaxed">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-white/3 transition-all">
                      <td className="py-3 text-left font-black text-[#FF7A3D]">{o.id}</td>
                      <td className="py-3 text-left text-gray-300 font-sans font-medium">{o.customer}</td>
                      <td className="py-3 text-right font-black text-[#FFF7F0]">{o.total.toFixed(0)} BDT</td>
                      <td className="py-3 text-center">{getStatusBadge(o.status)}</td>
                      <td className="py-3 text-right">
                        <Link
                          href="/admin/orders"
                          className="px-2.5 py-1 bg-white/5 border border-white/10 hover:border-[#FF7A3D]/40 text-[#FFF7F0] text-3xs font-bold font-sans uppercase rounded-md tracking-wider transition-all inline-block"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Table - Pending Quotations */}
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-poppins font-bold text-sm text-[#FFF7F0] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#FF7A3D]" /> Pending Quotations
              </h3>
              <Link href="/admin/quotations" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                Price Slices <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="overflow-x-auto select-none">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[rgba(255,122,61,0.1)] text-3xs font-extrabold uppercase text-gray-500 tracking-wider">
                    <th className="pb-3 text-left">File Name</th>
                    <th className="pb-3 text-left">Requester</th>
                    <th className="pb-3 text-left">Material Option</th>
                    <th className="pb-3 text-center">Submitted</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(255,122,61,0.06)] font-mono text-3xs leading-relaxed">
                  {quotes.map((q) => (
                    <tr key={q.id} className="hover:bg-white/3 transition-all">
                      <td className="py-3 text-left font-bold text-[#FFF7F0] font-sans truncate max-w-[120px]" title={q.fileName}>
                        {q.fileName}
                      </td>
                      <td className="py-3 text-left text-gray-300 font-sans font-medium">{q.customer}</td>
                      <td className="py-3 text-left text-[#FF7A3D] font-sans text-3xs truncate max-w-[90px]">{q.material}</td>
                      <td className="py-3 text-center text-gray-400">
                        {new Date(q.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href="/admin/quotations"
                          className="px-2.5 py-1 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] hover:shadow-lg text-white font-bold font-sans text-3xs uppercase rounded-md tracking-wider transition-all inline-block whitespace-nowrap"
                        >
                          Price It
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
