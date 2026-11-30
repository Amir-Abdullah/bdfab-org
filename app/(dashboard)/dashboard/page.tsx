'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Package, 
  Printer, 
  FileText, 
  Heart, 
  ArrowUpRight, 
  Loader2,
  UploadCloud,
  ShoppingBag,
  ChevronRight,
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
          totalUploads = uploadsRes.value.data.meta?.total || uploadsRes.value.data.data.length;
        }

        setStats({
          totalOrders,
          activePrints,
          pendingQuotes,
          wishlistItems,
          totalUploads,
        });
      } catch (err) {
        console.warn('Dashboard fetch fallback', err);
      } finally {
        setLoading(false);
      }
    }

    fetchCustomerDashboard();
  }, []);

  const getStatusBadge = (rawStatus?: string) => {
    const status = (rawStatus || 'PENDING').toUpperCase();
    let badgeClass = 'pixel-badge';
    switch (status) {
      case 'PENDING':
        badgeClass = 'pixel-badge pixel-badge-gold';
        break;
      case 'CONFIRMED':
      case 'PROCESSING':
      case 'SLICING':
        badgeClass = 'pixel-badge pixel-badge-cyan';
        break;
      case 'PRINTING':
        badgeClass = 'pixel-badge pixel-badge-orange';
        break;
      case 'DELIVERED':
      case 'APPROVED':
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
      
      {/* Header Banner */}
      <div className="pixel-box p-6 bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">MEMBER CONSOLE</span>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-[var(--text-primary)] uppercase tracking-wide">
            Overview Dashboard
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
            Welcome to your manufacturing portal. Monitor CAD slicing, active 3D prints, and orders.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/custom-print/upload"
            className="pixel-btn text-xs inline-flex items-center gap-2"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload 3D CAD</span>
          </Link>
        </div>
      </div>

      {/* Grid of 4 Key Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Total Orders Card */}
        <Link href="/dashboard/orders" className="block group">
          <div className="pixel-box pixel-box-hover p-4 sm:p-5 bg-[var(--bg-surface)] flex items-center gap-4">
            <div className="w-12 h-12 bg-[#FF7A3D] text-white border-2 border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)] flex items-center justify-center shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider font-sans block">Total Orders</span>
              <span className="text-2xl font-pixel font-bold text-[var(--text-primary)] leading-none">{stats.totalOrders}</span>
            </div>
          </div>
        </Link>

        {/* Active Prints Card */}
        <Link href="/dashboard/quotes" className="block group">
          <div className="pixel-box pixel-box-hover p-4 sm:p-5 bg-[var(--bg-surface)] flex items-center gap-4">
            <div className="w-12 h-12 bg-[#2EE6A6] text-[#1C1410] border-2 border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)] flex items-center justify-center shrink-0">
              <Printer className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider font-sans block">Active Prints</span>
              <span className="text-2xl font-pixel font-bold text-emerald-600 dark:text-emerald-400 leading-none">{stats.activePrints}</span>
            </div>
          </div>
        </Link>

        {/* Pending Quotes Card */}
        <Link href="/dashboard/quotes" className="block group">
          <div className="pixel-box pixel-box-hover p-4 sm:p-5 bg-[var(--bg-surface)] flex items-center gap-4">
            <div className="w-12 h-12 bg-[#FFB84D] text-[#1C1410] border-2 border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)] flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider font-sans block">Quotations</span>
              <span className="text-2xl font-pixel font-bold text-[#FF7A3D] leading-none">{stats.pendingQuotes}</span>
            </div>
          </div>
        </Link>

        {/* Wishlist Items Card */}
        <Link href="/dashboard/wishlist" className="block group">
          <div className="pixel-box pixel-box-hover p-4 sm:p-5 bg-[var(--bg-surface)] flex items-center gap-4">
            <div className="w-12 h-12 bg-rose-500 text-white border-2 border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)] flex items-center justify-center shrink-0">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider font-sans block">Saved Items</span>
              <span className="text-2xl font-pixel font-bold text-rose-500 leading-none">{stats.wishlistItems}</span>
            </div>
          </div>
        </Link>

      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        
        {/* Left Column: Recent Orders */}
        <div className="lg:col-span-7 pixel-box p-5 sm:p-6 bg-[var(--bg-surface)] flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-5 pb-3 border-b-2 border-[var(--border-soft)]">
              <div>
                <h3 className="font-pixel font-bold text-base sm:text-lg text-[var(--text-primary)] uppercase flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#FF7A3D]" /> Recent Purchases
                </h3>
                <p className="text-[10px] text-[var(--text-muted)] font-mono mt-0.5 uppercase">E-Commerce & Finished Parts</p>
              </div>
              <Link href="/dashboard/orders" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center">
                <Loader2 className="w-6 h-6 text-[#FF7A3D] animate-spin mx-auto mb-2" />
                <p className="text-xs text-[var(--text-muted)] font-mono">Syncing order ledger...</p>
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="py-10 px-4 text-center pixel-box-sm bg-[var(--bg-surface-warm)] space-y-3">
                <div className="w-12 h-12 bg-[var(--bg-surface)] text-[#FF7A3D] border-2 border-[var(--border-main)] flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase">No orders placed yet</h4>
                  <p className="text-[var(--text-muted)] text-xs max-w-xs mx-auto">Explore high-precision filaments, resins, and CNC tooling components in our shop.</p>
                </div>
                <Link
                  href="/products"
                  className="pixel-btn text-xs inline-block"
                >
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[550px] text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[var(--border-soft)] text-[10px] font-extrabold uppercase text-[var(--text-muted)] tracking-wider">
                      <th className="pb-3 text-left">Order #</th>
                      <th className="pb-3 text-center">Date</th>
                      <th className="pb-3 text-right">Total</th>
                      <th className="pb-3 text-center">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)]">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="text-xs hover:bg-[var(--bg-surface-warm)] transition-colors">
                        <td className="py-3 font-bold font-mono text-[var(--text-primary)]">{order.id}</td>
                        <td className="py-3 text-center text-[var(--text-muted)] font-sans">
                          {new Date(order.orderDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="py-3 text-right font-bold font-mono text-[var(--text-primary)]">৳{order.totalPrice.toFixed(0)}</td>
                        <td className="py-3 text-center">{getStatusBadge(order.orderStatus)}</td>
                        <td className="py-3 text-right">
                          <Link
                            href="/dashboard/orders"
                            className="pixel-btn-outline px-2.5 py-1 text-[10px] font-bold"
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
        <div className="lg:col-span-5 pixel-box p-5 sm:p-6 bg-[var(--bg-surface)] flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-5 pb-3 border-b-2 border-[var(--border-soft)]">
              <div>
                <h3 className="font-pixel font-bold text-base sm:text-lg text-[var(--text-primary)] uppercase flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#FF7A3D]" /> Custom Print Quotes
                </h3>
                <p className="text-[10px] text-[var(--text-muted)] font-mono mt-0.5 uppercase">3D CAD Slicing Estimates</p>
              </div>
              <Link href="/dashboard/quotes" className="text-xs font-bold text-[#FF7A3D] inline-flex items-center gap-1 hover:underline">
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center">
                <Loader2 className="w-6 h-6 text-[#FF7A3D] animate-spin mx-auto mb-2" />
                <p className="text-xs text-[var(--text-muted)] font-mono">Loading quotations...</p>
              </div>
            ) : recentQuotes.length === 0 ? (
              <div className="py-10 px-4 text-center pixel-box-sm bg-[var(--bg-surface-warm)] space-y-3">
                <div className="w-12 h-12 bg-[var(--bg-surface)] text-[#FF7A3D] border-2 border-[var(--border-main)] flex items-center justify-center mx-auto">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase">No quotes submitted</h4>
                  <p className="text-[var(--text-muted)] text-xs max-w-xs mx-auto">Upload an STL or STEP model to receive an instant slicing and manufacturing quote.</p>
                </div>
                <Link
                  href="/custom-print/upload"
                  className="pixel-btn text-xs inline-block"
                >
                  Upload 3D Model
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentQuotes.map((quote) => (
                  <div key={quote.id} className="pixel-box-sm p-3.5 bg-[var(--bg-surface-warm)] flex flex-col justify-between gap-2.5">
                    <div className="flex justify-between items-start">
                      <span className="font-mono text-[10px] font-bold text-[var(--text-muted)]">{quote.id}</span>
                      {getStatusBadge(quote.status)}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs truncate text-[var(--text-primary)]" title={quote.fileName}>
                        {quote.fileName}
                      </h4>
                      <p className="text-[10px] text-[var(--text-muted)] font-sans mt-0.5">{quote.material}</p>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-[var(--border-soft)]">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] block">Quotation Price</span>
                        <span className="font-mono text-xs font-bold text-[#FF7A3D]">
                          {quote.totalPrice ? `৳${quote.totalPrice.toFixed(0)} BDT` : 'Awaiting Review'}
                        </span>
                      </div>

                      <Link
                        href={`/custom-print/quote/${quote.rawId || quote.id}`}
                        className="pixel-btn text-[10px] px-2.5 py-1 flex items-center gap-1"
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
