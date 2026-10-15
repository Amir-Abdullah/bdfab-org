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
  Mail, 
  Boxes, 
  RefreshCw, 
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
    let badgeClass = 'pixel-badge';
    switch (status?.toUpperCase()) {
      case 'PENDING':
        badgeClass = 'pixel-badge pixel-badge-gold';
        break;
      case 'CONFIRMED':
      case 'PRICED':
        badgeClass = 'pixel-badge pixel-badge-cyan';
        break;
      case 'PROCESSING':
      case 'SLICING':
      case 'PRINTING':
        badgeClass = 'pixel-badge pixel-badge-orange';
        break;
      case 'DELIVERED':
      case 'APPROVED':
      case 'RESOLVED':
        badgeClass = 'pixel-badge pixel-badge-mint';
        break;
      case 'CANCELLED':
      case 'REJECTED':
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
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Header Banner with System Telemetry */}
      <div className="pixel-box p-6 bg-[#1C1410] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="pixel-badge pixel-badge-orange">LIVE CONSOLE</span>
            <span className="pixel-badge pixel-badge-mint">SYS OK</span>
          </div>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-white uppercase tracking-wide mt-2">
            Central Operations
          </h1>
          <p className="text-[10px] font-mono uppercase text-[#FF7A3D] mt-1 flex items-center gap-1.5 flex-wrap">
            <Flame className="w-3.5 h-3.5 text-[#FF7A3D] shrink-0 animate-pulse" /> Dhaka Production Cluster • Node: BD-DHK-01 • Database & R2 Storage: Synced
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={() => loadAdminDashboard()}
            className="pixel-btn text-xs inline-flex items-center gap-2 min-h-[44px] cursor-pointer"
            title="Refresh Live Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {/* Quick Action Navigation Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          href="/admin/quotations"
          className="pixel-box pixel-box-hover p-4 bg-[#1C1410] flex items-center gap-3 group"
        >
          <div className="w-10 h-10 bg-[#FF7A3D] text-white border-2 border-[#FF7A3D] flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-pixel font-bold text-white block uppercase">Price Quotes</span>
            <span className="text-[10px] text-gray-400 font-mono">{stats.pendingQuotations} Pending</span>
          </div>
        </Link>

        <Link
          href="/admin/products"
          className="pixel-box pixel-box-hover p-4 bg-[#1C1410] flex items-center gap-3 group"
        >
          <div className="w-10 h-10 bg-[#FFB84D] text-[#1C1410] border-2 border-[#FFB84D] flex items-center justify-center shrink-0">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-pixel font-bold text-white block uppercase">Inventory</span>
            <span className="text-[10px] text-gray-400 font-mono">{stats.totalProducts} SKUs</span>
          </div>
        </Link>

        <Link
          href="/admin/print-tracking"
          className="pixel-box pixel-box-hover p-4 bg-[#1C1410] flex items-center gap-3 group"
        >
          <div className="w-10 h-10 bg-[#2EE6A6] text-[#1C1410] border-2 border-[#2EE6A6] flex items-center justify-center shrink-0">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-pixel font-bold text-white block uppercase">Telemetry</span>
            <span className="text-[10px] text-gray-400 font-mono">{stats.activePrintJobs} Printing</span>
          </div>
        </Link>

        <Link
          href="/admin/contact"
          className="pixel-box pixel-box-hover p-4 bg-[#1C1410] flex items-center gap-3 group"
        >
          <div className="w-10 h-10 bg-[#38BDF8] text-[#1C1410] border-2 border-[#38BDF8] flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-pixel font-bold text-white block uppercase">Inquiries</span>
            <span className="text-[10px] text-gray-400 font-mono">{inquiries.length} Messages</span>
          </div>
        </Link>
      </div>

      {/* Grid of 6 Key Performance Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Total Revenue */}
        <div className="pixel-box p-5 bg-[#1C1410] flex items-center gap-4">
          <div className="w-12 h-12 bg-[#FFB84D] text-[#1C1410] border-2 border-[#FFB84D] flex items-center justify-center shrink-0">
            <BadgeDollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Total Revenue</span>
            <span className="text-xl font-pixel font-bold text-[#FFB84D] leading-tight">৳{stats.totalRevenue.toLocaleString()} <span className="text-[10px] text-gray-400 font-mono">BDT</span></span>
          </div>
        </div>

        {/* Orders Today */}
        <div className="pixel-box p-5 bg-[#1C1410] flex items-center gap-4">
          <div className="w-12 h-12 bg-[#FF7A3D] text-white border-2 border-[#FF7A3D] flex items-center justify-center shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Orders Today</span>
            <span className="text-xl font-pixel font-bold text-[#FF7A3D] leading-tight">{stats.ordersToday}</span>
          </div>
        </div>

        {/* Registered Customers */}
        <div className="pixel-box p-5 bg-[#1C1410] flex items-center gap-4">
          <div className="w-12 h-12 bg-[#38BDF8] text-[#1C1410] border-2 border-[#38BDF8] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Registered Customers</span>
            <span className="text-xl font-pixel font-bold text-[#38BDF8] leading-tight">{stats.totalUsers}</span>
          </div>
        </div>

        {/* Pending Quotations */}
        <div className="pixel-box p-5 bg-[#1C1410] flex items-center gap-4">
          <div className="w-12 h-12 bg-[#FF4D6D] text-white border-2 border-[#FF4D6D] flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Pending Quotations</span>
            <span className="text-xl font-pixel font-bold text-[#FF4D6D] leading-tight">{stats.pendingQuotations}</span>
          </div>
        </div>

        {/* Active Print Fleet */}
        <div className="pixel-box p-5 bg-[#1C1410] flex items-center gap-4">
          <div className="w-12 h-12 bg-[#2EE6A6] text-[#1C1410] border-2 border-[#2EE6A6] flex items-center justify-center shrink-0">
            <Printer className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Active Print Fleet</span>
            <span className="text-xl font-pixel font-bold text-[#2EE6A6] leading-tight">{stats.activePrintJobs}</span>
          </div>
        </div>

        {/* Pending Orders */}
        <div className="pixel-box p-5 bg-[#1C1410] flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-500 text-[#1C1410] border-2 border-amber-500 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Pending Orders</span>
            <span className="text-xl font-pixel font-bold text-amber-400 leading-tight">{stats.pendingOrders}</span>
          </div>
        </div>

      </div>

      {/* Primary Section: 2 Major Control Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        
        {/* Left Column: Recent Orders Stream (7 cols) */}
        <div className="lg:col-span-7 pixel-box p-6 bg-[#1C1410] flex flex-col justify-between space-y-6">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-pixel font-bold text-sm sm:text-base text-white flex items-center gap-2 uppercase">
                  <Package className="w-5 h-5 text-[#FF7A3D]" /> Customer Order Stream
                </h3>
                <p className="text-[10px] text-gray-400 font-mono mt-0.5 uppercase">Real-time checkout transactions</p>
              </div>
              <Link href="/admin/orders" className="text-xs font-pixel font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                <span>All Orders</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-[#FF7A3D]/30 space-y-2">
                <Package className="w-8 h-8 text-gray-500 mx-auto" />
                <p className="text-xs font-pixel font-bold text-gray-400 uppercase">No orders registered yet</p>
                <p className="text-[10px] text-gray-500 font-sans">Customer e-commerce purchases will appear here live.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#FF7A3D]/20 text-[10px] font-pixel uppercase text-gray-400">
                      <th className="pb-3 text-left">Order #</th>
                      <th className="pb-3 text-left">Customer</th>
                      <th className="pb-3 text-right">Amount</th>
                      <th className="pb-3 text-center">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono text-[11px]">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-white/5 transition-all">
                        <td className="py-3 text-left font-bold text-[#FF7A3D]">{o.id}</td>
                        <td className="py-3 text-left text-gray-300 font-sans truncate max-w-[140px]">{o.customer}</td>
                        <td className="py-3 text-right font-bold text-white">{o.total.toFixed(0)} BDT</td>
                        <td className="py-3 text-center">{getStatusBadge(o.status)}</td>
                        <td className="py-3 text-right">
                          <Link
                            href="/admin/orders"
                            className="pixel-btn text-[10px] py-1 px-2.5 inline-block"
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
        <div className="lg:col-span-5 pixel-box p-6 bg-[#1C1410] flex flex-col justify-between space-y-6">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-pixel font-bold text-sm sm:text-base text-white flex items-center gap-2 uppercase">
                  <FileText className="w-5 h-5 text-[#FF7A3D]" /> Pending Quotations
                </h3>
                <p className="text-[10px] text-gray-400 font-mono mt-0.5 uppercase">3D Slicing & Appraisal Queue</p>
              </div>
              <Link href="/admin/quotations" className="text-xs font-pixel font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                <span>Pricing Desk</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            {quotes.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-[#FF7A3D]/30 space-y-2">
                <FileText className="w-8 h-8 text-gray-500 mx-auto" />
                <p className="text-xs font-pixel font-bold text-gray-400 uppercase">No quotation requests pending</p>
                <p className="text-[10px] text-gray-500 font-sans">Custom print jobs submitted by customers will arrive here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {quotes.map((q) => (
                  <div key={q.id} className="bg-[#120D0A] border border-[var(--border-soft)] p-3.5 flex items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#FF7A3D]">{q.id}</span>
                        {getStatusBadge(q.status)}
                      </div>
                      <h4 className="font-mono font-bold text-xs text-white truncate max-w-[160px]" title={q.fileName}>
                        {q.fileName}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-sans truncate">{q.customer} • {q.material}</p>
                    </div>

                    <Link
                      href="/admin/quotations"
                      className="pixel-btn text-[10px] py-1 px-3 shrink-0"
                    >
                      {q.status === 'PENDING' ? 'Price' : 'View'}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Secondary Section: Live Print Fleet & Recent Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        
        {/* Active Print Tracking Workload (6 cols) */}
        <div className="lg:col-span-6 pixel-box p-6 bg-[#1C1410] space-y-5">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-pixel font-bold text-sm sm:text-base text-white flex items-center gap-2 uppercase">
                <Printer className="w-5 h-5 text-[#2EE6A6]" /> Print Fleet Telemetry
              </h3>
              <p className="text-[10px] text-gray-400 font-mono mt-0.5 uppercase">Nozzle & machine workload</p>
            </div>
            <Link href="/admin/print-tracking" className="text-xs font-pixel font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
              <span>Fleet Control</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {printJobs.length === 0 ? (
            <div className="p-8 text-center border-2 border-dashed border-[#FF7A3D]/30 space-y-1.5">
              <Printer className="w-7 h-7 text-gray-500 mx-auto" />
              <p className="text-xs font-pixel font-bold text-gray-400 uppercase">All print beds idle</p>
              <p className="text-[10px] text-gray-500 font-mono">Approved custom print quotations will initialize telemetry here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {printJobs.map((job) => (
                <div key={job.id} className="p-3 bg-[#120D0A] border border-[var(--border-soft)] space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono font-bold text-[#FF7A3D]">{job.id}</span>
                    <span className="text-[10px] font-mono text-gray-400">{job.printer}</span>
                    {getStatusBadge(job.status)}
                  </div>
                  <div className="w-full h-2 bg-[#2A1F1A] border border-[var(--border-soft)] overflow-hidden">
                    <div 
                      className="h-full bg-[#FF7A3D]" 
                      style={{ width: `${job.progress}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contact Messages Stream (6 cols) */}
        <div className="lg:col-span-6 pixel-box p-6 bg-[#1C1410] space-y-5">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-pixel font-bold text-sm sm:text-base text-white flex items-center gap-2 uppercase">
                <Mail className="w-5 h-5 text-[#38BDF8]" /> Recent Inquiries
              </h3>
              <p className="text-[10px] text-gray-400 font-mono mt-0.5 uppercase">Customer messages & leads</p>
            </div>
            <Link href="/admin/contact" className="text-xs font-pixel font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
              <span>View Desk</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {inquiries.length === 0 ? (
            <div className="p-8 text-center border-2 border-dashed border-[#FF7A3D]/30 space-y-1.5">
              <Mail className="w-7 h-7 text-gray-500 mx-auto" />
              <p className="text-xs font-pixel font-bold text-gray-400 uppercase">Inbox is empty</p>
              <p className="text-[10px] text-gray-500 font-mono">Customer contact submissions will stream here directly.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div key={inq.id} className="p-3 bg-[#120D0A] border border-[var(--border-soft)] flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-white truncate font-sans">{inq.subject}</span>
                      {getStatusBadge(inq.status)}
                    </div>
                    <p className="text-[10px] text-gray-400 font-mono">{inq.name} ({inq.email})</p>
                  </div>
                  <Link
                    href="/admin/contact"
                    className="pixel-btn text-[10px] py-1 px-3 shrink-0"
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
