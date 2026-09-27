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
  Cpu,
  Mail,
  Boxes,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Layers,
  ChevronRight,
  TrendingUp,
  Activity,
  RefreshCw,
  Sliders,
  DollarSign
} from 'lucide-react';
import apiClient from '@/lib/api-client';

interface OverviewStats {
  totalRevenue: number;
  ordersToday: number;
  newCustomers: number;
  pendingQuotations: number;
  activePrintJobs: number;
  pendingOrders: number;
  totalProducts: number;
  totalUsers: number;
}

export default function AdminOverviewDashboard() {
  const [stats, setStats] = useState<OverviewStats>({
    totalRevenue: 0,
    ordersToday: 0,
    newCustomers: 0,
    pendingQuotations: 0,
    activePrintJobs: 0,
    pendingOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
  });

  const [orders, setOrders] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [printJobs, setPrintJobs] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAdminDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, ordersRes, quotesRes, trackingRes, contactRes] = await Promise.allSettled([
        apiClient.get('/admin/stats/overview'),
        apiClient.get('/orders'),
        apiClient.get('/quotations'),
        apiClient.get('/print-tracking'),
        apiClient.get('/contact'),
      ]);

      // 1. Process Overview Stats
      if (statsRes.status === 'fulfilled' && statsRes.value.data?.success) {
        const raw = statsRes.value.data.data;
        setStats({
          totalRevenue: Number(raw.totalRevenue || 0),
          ordersToday: Number(raw.ordersToday || 0),
          newCustomers: Number(raw.newCustomers || raw.newCustomersThisMonth || 0),
          pendingQuotations: Number(raw.pendingQuotations || 0),
          activePrintJobs: Number(raw.activePrintJobs || 0),
          pendingOrders: Number(raw.pendingOrders || 0),
          totalProducts: Number(raw.totalProducts || 0),
          totalUsers: Number(raw.totalUsers || 0),
        });
      }

      // 2. Process Recent Orders
      if (ordersRes.status === 'fulfilled' && ordersRes.value.data?.success && Array.isArray(ordersRes.value.data.data)) {
        const mappedOrders = ordersRes.value.data.data.slice(0, 5).map((o: any) => ({
          id: o.orderNumber || o.id?.slice(0, 8) || 'ORD-1001',
          customer: o.user ? `${o.user.firstName || ''} ${o.user.lastName || ''}`.trim() || o.user.email : (o.guestName || 'Guest User'),
          total: Number(o.totalAmount || o.total || 0),
          status: o.status || 'PENDING',
          date: o.createdAt || new Date().toISOString(),
          paymentStatus: o.paymentStatus || 'PENDING',
        }));
        setOrders(mappedOrders);
      } else {
        setOrders([]);
      }

      // 3. Process Pending Quotations
      if (quotesRes.status === 'fulfilled' && quotesRes.value.data?.success && Array.isArray(quotesRes.value.data.data)) {
        const mappedQuotes = quotesRes.value.data.data.slice(0, 5).map((q: any) => ({
          id: q.quoteNumber || `QUO-${q.id?.slice(0, 6).toUpperCase()}`,
          rawId: q.id,
          fileName: q.upload?.originalName || q.upload?.fileName || q.fileName || '3D_Model.stl',
          customer: q.user ? (`${q.user.firstName || ''} ${q.user.lastName || ''}`.trim() || q.user.email) : 'Customer',
          material: q.material || 'PLA (Polylactic Acid)',
          date: q.createdAt || new Date().toISOString(),
          status: q.status || 'PENDING',
          totalPrice: q.totalPrice ? Number(q.totalPrice) : null,
        }));
        setQuotes(mappedQuotes);
      } else {
        setQuotes([]);
      }

      // 4. Process Live Print Tracking Jobs
      if (trackingRes.status === 'fulfilled' && trackingRes.value.data?.success && Array.isArray(trackingRes.value.data.data)) {
        const mappedJobs = trackingRes.value.data.data.slice(0, 4).map((j: any) => ({
          id: j.trackingNumber || j.id?.slice(0, 8) || 'PRT-101',
          title: j.quotation?.upload?.originalName || 'Custom Print Job',
          status: j.status || 'QUEUED',
          operator: j.operatorName || 'Dhaka Lab 01',
          progress: j.progressPercentage || (j.status === 'PRINTING' ? 65 : j.status === 'SLICING' ? 30 : 10),
          printer: j.printerModel || 'Creality K1 Max #02',
        }));
        setPrintJobs(mappedJobs);
      } else {
        setPrintJobs([]);
      }

      // 5. Process Contact Inquiries
      if (contactRes.status === 'fulfilled' && contactRes.value.data?.success && Array.isArray(contactRes.value.data.data)) {
        const mappedInquiries = contactRes.value.data.data.slice(0, 4).map((c: any) => ({
          id: c.id,
          name: c.name,
          email: c.email,
          subject: c.subject,
          serviceType: c.serviceType,
          status: c.status,
          date: c.createdAt,
        }));
        setInquiries(mappedInquiries);
      } else {
        setInquiries([]);
      }

    } catch (err) {
      console.error('Error loading admin overview metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminDashboard();
  }, []);

  const getStatusBadge = (status: string) => {
    let style = '';
    switch (status?.toUpperCase()) {
      case 'PENDING':
        style = 'bg-yellow-500/15 border-yellow-500/30 text-yellow-500';
        break;
      case 'CONFIRMED':
        style = 'bg-blue-500/15 border-blue-500/30 text-blue-450';
        break;
      case 'PROCESSING':
      case 'SLICING':
        style = 'bg-purple-500/15 border-purple-500/30 text-purple-400';
        break;
      case 'PRINTING':
        style = 'bg-orange-500/15 border-orange-500/30 text-orange-400';
        break;
      case 'PRICED':
        style = 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400';
        break;
      case 'SHIPPED':
        style = 'bg-teal-500/15 border-teal-500/30 text-teal-400';
        break;
      case 'DELIVERED':
      case 'APPROVED':
      case 'RESOLVED':
        style = 'bg-emerald-500/15 border-emerald-500/30 text-emerald-450';
        break;
      case 'CANCELLED':
      case 'REJECTED':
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
      
      {/* Header Banner with System Telemetry */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#2A1F1A]/60 p-6 rounded-3xl border border-[rgba(255,122,61,0.15)] shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-poppins font-black text-2xl text-[#FFF7F0] tracking-tight">BDFAB Central Operations</h1>
            <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-md bg-orange-500/20 text-[#FF7A3D] border border-orange-500/30">
              Live Console
            </span>
          </div>
          <p className="text-3xs font-mono font-bold uppercase text-orange-400 mt-1 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-orange-500 shrink-0 animate-pulse" /> Dhaka Production Cluster • Node: BD-DHK-01 • Database & R2 Storage: Synced
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadAdminDashboard()}
            className="p-2.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl border border-white/10 transition-all cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold font-mono"
            title="Refresh Live Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#FF7A3D]' : ''}`} />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {/* Quick Action Navigation Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          href="/admin/quotations"
          className="p-4 bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] hover:border-[#FF7A3D]/40 rounded-2xl flex items-center gap-3 group transition-all"
        >
          <div className="p-2.5 bg-[#FF7A3D]/10 text-[#FF7A3D] rounded-xl group-hover:scale-110 transition-transform">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#FFF7F0] block leading-tight">Price Quotations</span>
            <span className="text-[10px] text-gray-400 font-mono">{stats.pendingQuotations} Pending Review</span>
          </div>
        </Link>

        <Link
          href="/admin/products"
          className="p-4 bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] hover:border-[#FF7A3D]/40 rounded-2xl flex items-center gap-3 group transition-all"
        >
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl group-hover:scale-110 transition-transform">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#FFF7F0] block leading-tight">Catalog Inventory</span>
            <span className="text-[10px] text-gray-400 font-mono">{stats.totalProducts} Active SKUs</span>
          </div>
        </Link>

        <Link
          href="/admin/print-tracking"
          className="p-4 bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] hover:border-[#FF7A3D]/40 rounded-2xl flex items-center gap-3 group transition-all"
        >
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl group-hover:scale-110 transition-transform">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#FFF7F0] block leading-tight">Print Telemetry</span>
            <span className="text-[10px] text-gray-400 font-mono">{stats.activePrintJobs} Running Jobs</span>
          </div>
        </Link>

        <Link
          href="/admin/contact"
          className="p-4 bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] hover:border-[#FF7A3D]/40 rounded-2xl flex items-center gap-3 group transition-all"
        >
          <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl group-hover:scale-110 transition-transform">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#FFF7F0] block leading-tight">Contact Inquiries</span>
            <span className="text-[10px] text-gray-400 font-mono">{inquiries.length} Messages Logged</span>
          </div>
        </Link>
      </div>

      {/* Grid of 6 Key Performance Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Total Revenue */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(255,184,77,0.12)' }}
        >
          <div className="w-13 h-13 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
            <BadgeDollarSign className="w-7 h-7 text-amber-400" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Total Revenue</span>
            <span className="text-2xl font-mono font-black text-amber-400 leading-tight">৳{stats.totalRevenue.toLocaleString()} <span className="text-3xs text-gray-400">BDT</span></span>
          </div>
        </div>

        {/* Orders Today */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(255,122,61,0.12)' }}
        >
          <div className="w-13 h-13 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
            <Package className="w-7 h-7 text-[#FF7A3D]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Orders Today</span>
            <span className="text-2xl font-mono font-black text-[#FF7A3D] leading-tight">{stats.ordersToday}</span>
          </div>
        </div>

        {/* Total Users / Customers */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(59,130,246,0.12)' }}
        >
          <div className="w-13 h-13 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
            <Users className="w-7 h-7 text-blue-400" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Registered Customers</span>
            <span className="text-2xl font-mono font-black text-blue-400 leading-tight">{stats.totalUsers}</span>
          </div>
        </div>

        {/* Pending Quotations */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(239,68,68,0.12)' }}
        >
          <div className="w-13 h-13 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0">
            <FileText className="w-7 h-7 text-[#FF4D6D]" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Pending Quotations</span>
            <span className="text-2xl font-mono font-black text-[#FF4D6D] leading-tight">{stats.pendingQuotations}</span>
          </div>
        </div>

        {/* Active Print Jobs */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(16,185,129,0.12)' }}
        >
          <div className="w-13 h-13 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Printer className="w-7 h-7 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Active Print Fleet</span>
            <span className="text-2xl font-mono font-black text-emerald-400 leading-tight">{stats.activePrintJobs}</span>
          </div>
        </div>

        {/* Pending Orders */}
        <div 
          className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 flex items-center gap-4 transition-all"
          style={{ boxShadow: '0 0 20px rgba(245,158,11,0.12)' }}
        >
          <div className="w-13 h-13 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center shrink-0">
            <Clock className="w-7 h-7 text-yellow-400" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Pending Orders</span>
            <span className="text-2xl font-mono font-black text-yellow-400 leading-tight">{stats.pendingOrders}</span>
          </div>
        </div>

      </div>

      {/* Primary Section: 2 Major Control Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Recent Orders Stream (7 cols) */}
        <div className="lg:col-span-7 bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-poppins font-bold text-base text-[#FFF7F0] flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#FF7A3D]" /> Customer Order Stream
                </h3>
                <p className="text-3xs text-gray-400 font-mono mt-0.5 uppercase">Real-time checkout transactions</p>
              </div>
              <Link href="/admin/orders" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                <span>View All Orders</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="p-12 text-center border border-dashed border-white/10 rounded-2xl space-y-2">
                <Package className="w-8 h-8 text-gray-500 mx-auto" />
                <p className="text-xs font-bold text-gray-400">No orders registered yet</p>
                <p className="text-3xs text-gray-500">Customer e-commerce purchases will appear here live.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[rgba(255,122,61,0.1)] text-3xs font-extrabold uppercase text-gray-500 tracking-wider">
                      <th className="pb-3 text-left">Order #</th>
                      <th className="pb-3 text-left">Customer</th>
                      <th className="pb-3 text-right">Amount</th>
                      <th className="pb-3 text-center">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(255,122,61,0.06)] font-mono text-3xs leading-relaxed">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-white/3 transition-all">
                        <td className="py-3.5 text-left font-black text-[#FF7A3D]">{o.id}</td>
                        <td className="py-3.5 text-left text-gray-300 font-sans font-medium truncate max-w-[140px]">{o.customer}</td>
                        <td className="py-3.5 text-right font-black text-[#FFF7F0]">{o.total.toFixed(0)} BDT</td>
                        <td className="py-3.5 text-center">{getStatusBadge(o.status)}</td>
                        <td className="py-3.5 text-right">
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
            )}
          </div>
        </div>

        {/* Right Column: Pending Quotations Queue (5 cols) */}
        <div className="lg:col-span-5 bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-poppins font-bold text-base text-[#FFF7F0] flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#FF7A3D]" /> Pending Quotations
                </h3>
                <p className="text-3xs text-gray-400 font-mono mt-0.5 uppercase">3D Slicing & Appraisal Queue</p>
              </div>
              <Link href="/admin/quotations" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                <span>Pricing Desk</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            {quotes.length === 0 ? (
              <div className="p-12 text-center border border-dashed border-white/10 rounded-2xl space-y-2">
                <FileText className="w-8 h-8 text-gray-500 mx-auto" />
                <p className="text-xs font-bold text-gray-400">No quotation requests pending</p>
                <p className="text-3xs text-gray-500">Custom print jobs submitted by customers will arrive here.</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {quotes.map((q) => (
                  <div key={q.id} className="bg-neutral-900/40 border border-white/5 hover:border-[#FF7A3D]/30 p-4 rounded-2xl transition-all flex items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-3xs font-bold text-[#FF7A3D]">{q.id}</span>
                        {getStatusBadge(q.status)}
                      </div>
                      <h4 className="font-mono font-bold text-xs text-[#FFF7F0] truncate max-w-[180px]" title={q.fileName}>
                        {q.fileName}
                      </h4>
                      <p className="text-3xs text-gray-400 font-sans truncate">{q.customer} • {q.material}</p>
                    </div>

                    <Link
                      href="/admin/quotations"
                      className="px-3.5 py-1.5 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-3xs font-bold uppercase rounded-lg hover:shadow-md transition-all shrink-0"
                    >
                      {q.status === 'PENDING' ? 'Price Now' : 'View'}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Secondary Section: Live Print Fleet & Recent Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Active Print Tracking Workload (6 cols) */}
        <div className="lg:col-span-6 bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-poppins font-bold text-base text-[#FFF7F0] flex items-center gap-2">
                <Printer className="w-5 h-5 text-emerald-400" /> Active Print Fleet Telemetry
              </h3>
              <p className="text-3xs text-gray-400 font-mono mt-0.5 uppercase">Direct nozzle & machine status</p>
            </div>
            <Link href="/admin/print-tracking" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
              <span>Fleet Control</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {printJobs.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-white/10 rounded-2xl space-y-1.5">
              <Printer className="w-7 h-7 text-gray-500 mx-auto" />
              <p className="text-xs font-bold text-gray-400">All print beds idle</p>
              <p className="text-3xs text-gray-500 font-mono">Approved custom print quotations will initialize telemetry here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {printJobs.map((job) => (
                <div key={job.id} className="p-3.5 bg-neutral-900/40 border border-white/5 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono font-bold text-[#FF7A3D]">{job.id}</span>
                    <span className="text-3xs font-mono text-gray-400">{job.printer}</span>
                    {getStatusBadge(job.status)}
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D]" 
                      style={{ width: `${job.progress}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contact Messages Stream (6 cols) */}
        <div className="lg:col-span-6 bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-poppins font-bold text-base text-[#FFF7F0] flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-400" /> Recent Contact Messages
              </h3>
              <p className="text-3xs text-gray-400 font-mono mt-0.5 uppercase">Customer inquiries & custom leads</p>
            </div>
            <Link href="/admin/contact" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
              <span>View Desk</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {inquiries.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-white/10 rounded-2xl space-y-1.5">
              <Mail className="w-7 h-7 text-gray-500 mx-auto" />
              <p className="text-xs font-bold text-gray-400">Inbox is empty</p>
              <p className="text-3xs text-gray-500 font-mono">Customer contact submissions will stream here directly.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div key={inq.id} className="p-3.5 bg-neutral-900/40 border border-white/5 rounded-2xl flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-[#FFF7F0] truncate">{inq.subject}</span>
                      {getStatusBadge(inq.status)}
                    </div>
                    <p className="text-3xs text-gray-400 font-mono">{inq.name} ({inq.email})</p>
                  </div>
                  <Link
                    href="/admin/contact"
                    className="px-3 py-1 bg-white/5 hover:bg-white/10 text-gray-300 text-3xs font-bold uppercase rounded-lg border border-white/10 transition-all shrink-0"
                  >
                    Review
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
