'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Package, 
  Printer, 
  FileText, 
  Heart, 
  ArrowUpRight, 
  Clock, 
  MapPin, 
  Loader2,
  UploadCloud,
  ShoppingBag,
  Sparkles,
  ChevronRight,
  PlusCircle,
  FileCode
} from 'lucide-react';
import apiClient from '@/lib/api-client';

interface CustomerStats {
  totalOrders: number;
  activePrints: number;
  pendingQuotes: number;
  wishlistItems: number;
  totalUploads: number;
}

export default function CustomerDashboardPage() {
  const [stats, setStats] = useState<CustomerStats>({
    totalOrders: 0,
    activePrints: 0,
    pendingQuotes: 0,
    wishlistItems: 0,
    totalUploads: 0,
  });

  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentQuotes, setRecentQuotes] = useState<any[]>([]);
  const [recentUploads, setRecentUploads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCustomerDashboard() {
      setLoading(true);
      try {
        const [ordersRes, trackingRes, quotesRes, wishlistRes, uploadsRes] = await Promise.allSettled([
          apiClient.get('/orders'),
          apiClient.get('/print-tracking'),
          apiClient.get('/quotations'),
          apiClient.get('/wishlist'),
          apiClient.get('/uploads'),
        ]);

        let totalOrders = 0;
        if (ordersRes.status === 'fulfilled' && ordersRes.value.data?.success && Array.isArray(ordersRes.value.data.data)) {
          const ordersList = ordersRes.value.data.data;
          totalOrders = ordersRes.value.data.meta?.total || ordersList.length;
          setRecentOrders(ordersList.slice(0, 4).map((o: any) => ({
            id: o.orderNumber || o.id?.slice(0, 8) || 'ORD-1001',
            orderDate: o.createdAt || new Date().toISOString(),
            totalPrice: Number(o.totalAmount || o.total || 0),
            orderStatus: o.status || 'PENDING',
          })));
        } else {
          setRecentOrders([]);
        }

        let activePrints = 0;
        if (trackingRes.status === 'fulfilled' && trackingRes.value.data?.success && Array.isArray(trackingRes.value.data.data)) {
          const arr = trackingRes.value.data.data;
          activePrints = arr.filter((x: any) => x.status !== 'DELIVERED' && x.status !== 'CANCELLED').length;
        }

        let pendingQuotes = 0;
        if (quotesRes.status === 'fulfilled' && quotesRes.value.data?.success && Array.isArray(quotesRes.value.data.data)) {
          const arr = quotesRes.value.data.data;
          pendingQuotes = arr.filter((x: any) => x.status === 'PENDING' || x.status === 'PRICED').length;
          setRecentQuotes(arr.slice(0, 3).map((q: any) => ({
            id: q.quoteNumber || `QUO-${q.id?.slice(0, 6).toUpperCase()}`,
            rawId: q.id,
            fileName: q.upload?.originalName || q.upload?.fileName || q.fileName || 'custom_model.stl',
            material: q.material || 'PLA (Polylactic Acid)',
            status: q.status || 'PENDING',
            totalPrice: q.totalPrice ? Number(q.totalPrice) : null,
            createdAt: q.createdAt || new Date().toISOString(),
          })));
        } else {
          setRecentQuotes([]);
        }

        let wishlistItems = 0;
        if (wishlistRes.status === 'fulfilled' && wishlistRes.value.data?.success && Array.isArray(wishlistRes.value.data.data)) {
          wishlistItems = wishlistRes.value.data.meta?.total || wishlistRes.value.data.data.length;
        }

        let totalUploads = 0;
        if (uploadsRes.status === 'fulfilled' && uploadsRes.value.data?.success && Array.isArray(uploadsRes.value.data.data)) {
          const upList = uploadsRes.value.data.data;
          totalUploads = uploadsRes.value.data.meta?.total || upList.length;
          setRecentUploads(upList.slice(0, 3));
        }

        setStats({
          totalOrders,
          activePrints,
          pendingQuotes,
          wishlistItems,
          totalUploads,
        });

      } catch (err) {
        console.error('Error fetching customer dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchCustomerDashboard();
  }, []);

  const getStatusBadge = (rawStatus?: string) => {
    const status = (rawStatus || 'PENDING').toUpperCase();
    let style = '';
    switch (status) {
      case 'PENDING':
        style = 'bg-amber-50 text-amber-700 border-amber-200';
        break;
      case 'CONFIRMED':
        style = 'bg-blue-50 text-blue-700 border-blue-200';
        break;
      case 'PROCESSING':
      case 'SLICING':
        style = 'bg-purple-50 text-purple-700 border-purple-200';
        break;
      case 'PRINTING':
        style = 'bg-orange-50 text-orange-700 border-orange-200';
        break;
      case 'SHIPPED':
        style = 'bg-teal-50 text-teal-700 border-teal-200';
        break;
      case 'DELIVERED':
      case 'APPROVED':
        style = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      case 'CANCELLED':
      case 'REJECTED':
        style = 'bg-red-50 text-red-700 border-red-200';
        break;
      case 'PRICED':
        style = 'bg-indigo-50 text-indigo-700 border-indigo-200';
        break;
      default:
        style = 'bg-gray-50 text-gray-700 border-gray-200';
    }
    return (
      <span className={`text-[10px] font-extrabold uppercase border px-2.5 py-0.5 rounded-full tracking-wider ${style}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs">
        <div>
          <h1 className="font-poppins font-black text-2xl text-[#5C3B28] tracking-tight">Overview Dashboard</h1>
          <p className="text-xs text-gray-500 font-sans mt-0.5">Welcome to your manufacturing portal. Monitor CAD slicing, active 3D prints, and orders.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/custom-print/upload"
            className="px-5 py-2.5 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-xs font-bold rounded-xl hover:shadow-md transition-all inline-flex items-center gap-2"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload 3D CAD</span>
          </Link>
        </div>
      </div>

      {/* Grid of 4 Key Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Orders Card */}
        <Link href="/dashboard/orders" className="block group">
          <div className="bg-white border border-[#F5E6D3] group-hover:border-[#FF7A3D]/40 rounded-2xl p-5 flex items-center gap-4 transition-all shadow-xs">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-[#FFF7F0] text-[#FF7A3D] border border-[#F5E6D3]">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Total Orders</span>
              <span className="text-2xl font-black text-[#5C3B28] font-mono leading-none">{stats.totalOrders}</span>
            </div>
          </div>
        </Link>

        {/* Active Prints Card */}
        <Link href="/dashboard/quotes" className="block group">
          <div className="bg-white border border-[#F5E6D3] group-hover:border-[#FF7A3D]/40 rounded-2xl p-5 flex items-center gap-4 transition-all shadow-xs">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-600 border border-emerald-100">
              <Printer className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Active Prints</span>
              <span className="text-2xl font-black text-emerald-700 font-mono leading-none">{stats.activePrints}</span>
            </div>
          </div>
        </Link>

        {/* Pending Quotes Card */}
        <Link href="/dashboard/quotes" className="block group">
          <div className="bg-white border border-[#F5E6D3] group-hover:border-[#FF7A3D]/40 rounded-2xl p-5 flex items-center gap-4 transition-all shadow-xs">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-orange-50 text-orange-600 border border-orange-100">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Quotations</span>
              <span className="text-2xl font-black text-orange-600 font-mono leading-none">{stats.pendingQuotes}</span>
            </div>
          </div>
        </Link>

        {/* Wishlist Items Card */}
        <Link href="/dashboard/wishlist" className="block group">
          <div className="bg-white border border-[#F5E6D3] group-hover:border-[#FF7A3D]/40 rounded-2xl p-5 flex items-center gap-4 transition-all shadow-xs">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-rose-50 text-rose-600 border border-rose-100">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider font-sans block">Saved Items</span>
              <span className="text-2xl font-black text-rose-600 font-mono leading-none">{stats.wishlistItems}</span>
            </div>
          </div>
        </Link>

      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Recent Orders */}
        <div className="lg:col-span-7 bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-poppins font-bold text-base text-[#5C3B28] flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#FF7A3D]" /> Recent Purchases
                </h3>
                <p className="text-3xs text-gray-400 font-mono mt-0.5 uppercase">E-Commerce & Finished Parts</p>
              </div>
              <Link href="/dashboard/orders" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center">
                <Loader2 className="w-6 h-6 text-[#FF7A3D] animate-spin mx-auto mb-2" />
                <p className="text-xs text-gray-400 font-mono">Syncing order ledger...</p>
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="py-10 px-4 text-center border border-dashed border-[#F5E6D3] rounded-2xl space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#FFF7F0] text-[#FF7A3D] flex items-center justify-center mx-auto border border-[#F5E6D3]">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-poppins font-bold text-sm text-[#5C3B28]">No orders placed yet</h4>
                  <p className="text-gray-400 text-xs max-w-xs mx-auto">Explore high-precision filaments, resins, and CNC tooling components in our shop.</p>
                </div>
                <Link
                  href="/products"
                  className="inline-block px-5 py-2 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-xs font-bold rounded-xl hover:shadow-xs"
                >
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#F5E6D3] text-3xs font-extrabold uppercase text-gray-400 tracking-wider">
                      <th className="pb-3 text-left">Order #</th>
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
                        <td className="py-3 text-right font-black font-mono text-[#5C3B28]">৳{order.totalPrice.toFixed(0)}</td>
                        <td className="py-3 text-center">{getStatusBadge(order.orderStatus)}</td>
                        <td className="py-3 text-right">
                          <Link
                            href="/dashboard/orders"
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
            )}
          </div>
        </div>

        {/* Right Column: Recent Custom Print Quotes */}
        <div className="lg:col-span-5 bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-poppins font-bold text-base text-[#5C3B28] flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#FF7A3D]" /> Custom Print Quotes
                </h3>
                <p className="text-3xs text-gray-400 font-mono mt-0.5 uppercase">3D CAD Slicing Estimates</p>
              </div>
              <Link href="/dashboard/quotes" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center">
                <Loader2 className="w-6 h-6 text-[#FF7A3D] animate-spin mx-auto mb-2" />
                <p className="text-xs text-gray-400 font-mono">Loading quotations...</p>
              </div>
            ) : recentQuotes.length === 0 ? (
              <div className="py-10 px-4 text-center border border-dashed border-[#F5E6D3] rounded-2xl space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#FFF7F0] text-[#FF7A3D] flex items-center justify-center mx-auto border border-[#F5E6D3]">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-poppins font-bold text-sm text-[#5C3B28]">No quotes submitted</h4>
                  <p className="text-gray-400 text-xs max-w-xs mx-auto">Upload an STL or STEP model to receive an instant slicing and manufacturing quote.</p>
                </div>
                <Link
                  href="/custom-print/upload"
                  className="inline-block px-5 py-2 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-xs font-bold rounded-xl hover:shadow-xs"
                >
                  Upload 3D Model
                </Link>
              </div>
            ) : (
              <div className="space-y-3.5">
                {recentQuotes.map((quote) => (
                  <div key={quote.id} className="border border-[#F5E6D3] hover:border-[#FF7A3D]/40 bg-[#FFF7F0]/30 hover:bg-[#FFF7F0]/60 rounded-2xl p-4 transition-all flex flex-col justify-between gap-3">
                    <div className="flex justify-between items-start">
                      <span className="font-mono text-3xs font-bold text-[#8B5E3C]">{quote.id}</span>
                      {getStatusBadge(quote.status)}
                    </div>
                    <div>
                      <h4 className="font-poppins font-bold text-xs truncate text-[#5C3B28]" title={quote.fileName}>
                        {quote.fileName}
                      </h4>
                      <p className="text-3xs text-gray-400 font-sans mt-0.5">{quote.material}</p>
                    </div>

                    <div className="flex justify-between items-center pt-2.5 border-t border-[#F5E6D3]/60">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-gray-400 block tracking-wide">Quotation Price</span>
                        <span className="font-mono text-xs font-black text-[#FF7A3D]">
                          {quote.totalPrice ? `৳${quote.totalPrice.toFixed(0)} BDT` : 'Awaiting Lab Review'}
                        </span>
                      </div>

                      <Link
                        href={`/custom-print/quote/${quote.rawId || quote.id}`}
                        className="px-3.5 py-1.5 bg-[#8B5E3C] hover:bg-[#FF7A3D] transition-all font-bold text-3xs text-white rounded-xl tracking-wide uppercase inline-flex items-center gap-1"
                      >
                        <span>Inspect</span>
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
