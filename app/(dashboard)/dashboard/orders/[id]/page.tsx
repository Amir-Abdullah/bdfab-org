'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Package, CreditCard, MapPin, Truck, CheckCircle2, Circle } from 'lucide-react';
import apiClient from '@/lib/api-client';
import Image from 'next/image';

const MOCK_SINGLE_ORDER = {
  id: 'ORD-9482',
  orderDate: '2026-06-02T10:00:00Z',
  items: [
    {
      id: 'item-1',
      name: 'Mfg Scribe: drone_housing_v4.stl',
      imageUrl: 'https://picsum.photos/seed/slicing/400/400',
      variantName: 'Nylon Carbon Fiber-Snowflake White-40% Density',
      quantity: 1,
      price: 3200
    },
    {
      id: 'item-2',
      name: 'Custom Print: sensor_rig_mount.step',
      imageUrl: 'https://picsum.photos/seed/slicing/200/200',
      variantName: 'PLA (Polylactic Acid)-Cosmic Black-20% Density',
      quantity: 1,
      price: 1300
    }
  ],
  subtotal: 4500,
  shippingFee: 150,
  tax: 100,
  totalPrice: 4750,
  paymentMethod: 'Card (SSL)',
  paymentStatus: 'COMPLETED',
  orderStatus: 'PRINTING',
  shippingAddress: {
    fullName: 'Imtiaz Rezwan',
    phone: '01712345678',
    addressLine1: 'Holding 42, Level 3',
    addressLine2: 'Panthapath, Dhaka 1215',
    city: 'Dhaka',
    postalCode: '1215',
    country: 'Bangladesh'
  },
  OrderStatusHistory: [
    { status: 'PENDING', createdAt: '2026-06-02T10:05:00Z', notes: 'Order submitted and registered in print buffer registry.' },
    { status: 'CONFIRMED', createdAt: '2026-06-02T10:30:00Z', notes: 'SSL secure payment completed. Material filament reserved.' },
    { status: 'PROCESSING', createdAt: '2026-06-02T14:15:00Z', notes: 'G-Code rendering resolved by Dhaka lab engineers.' },
    { status: 'PRINTING', createdAt: '2026-06-03T08:00:00Z', notes: 'Nozzle heat calibrated at 215C. Printing support rafters.' }
  ]
};

export default function OrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params?.id as string;

  const [order, setOrder] = useState<typeof MOCK_SINGLE_ORDER | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrderDetail() {
      setLoading(true);
      try {
        const res = await apiClient.get(`/orders/${orderId}`);
        if (res.data?.success && res.data.data) {
          const raw = res.data.data;
          const mappedItems = (raw.items || []).map((i: any) => ({
            id: i.id,
            name: i.product?.title || 'Manufactured Item',
            variantName: i.variant?.variantName || 'Standard Spec',
            quantity: i.quantity,
            price: Number(i.unitPrice || i.totalPrice / i.quantity || 0),
            imageUrl: i.product?.images?.[0]?.imageUrl || 'https://picsum.photos/seed/stl-item/200/200',
          }));

          const mappedHistory = (raw.statusHistory || []).map((h: any) => ({
            status: h.toStatus || h.status || 'PENDING',
            createdAt: h.createdAt || new Date().toISOString(),
            notes: h.note || h.notes || 'Status updated',
          }));

          setOrder({
            id: raw.orderNumber || raw.id,
            orderDate: raw.createdAt,
            orderStatus: raw.status || 'PENDING',
            totalPrice: Number(raw.totalAmount || raw.totalPrice || 0),
            subtotal: Number(raw.subtotal || 0),
            tax: Number(raw.taxAmount || 0),
            shippingFee: Number(raw.shippingCost || 0),
            paymentMethod: raw.paymentMethod || 'Cash On Delivery',
            paymentStatus: raw.paymentStatus || 'UNPAID',
            shippingAddress: raw.shippingAddress || MOCK_SINGLE_ORDER.shippingAddress,
            items: mappedItems.length > 0 ? mappedItems : MOCK_SINGLE_ORDER.items,
            OrderStatusHistory: mappedHistory.length > 0 ? mappedHistory : MOCK_SINGLE_ORDER.OrderStatusHistory,
          });
        } else {
          setOrder({ ...MOCK_SINGLE_ORDER, id: orderId });
        }
      } catch {
        setOrder({ ...MOCK_SINGLE_ORDER, id: orderId });
      } finally {
        setLoading(false);
      }
    }

    if (orderId) {
      fetchOrderDetail();
    }
  }, [orderId]);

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

  if (loading) {
    return (
      <div className="pixel-box p-16 text-center max-w-lg mx-auto bg-[var(--bg-surface)]">
        <div className="w-8 h-8 border-4 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-xs font-bold text-[#FF7A3D] font-mono">Indexing order particulars...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center p-12 pixel-box bg-[var(--bg-surface)]">
        <p className="text-sm font-bold text-[var(--text-muted)]">Could not resolve order registry details.</p>
        <Link href="/dashboard/orders" className="pixel-btn text-xs mt-4 inline-block">Back to list</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Back button and page title */}
      <div>
        <Link 
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider hover:text-[#FF7A3D] mb-3"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Orders
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h2 className="font-pixel font-bold text-2xl sm:text-3xl text-[var(--text-primary)] uppercase tracking-tight">
            Order: <span className="font-mono text-[#FF7A3D]">{order.id}</span>
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--text-muted)] font-sans">
              Placed: {new Date(order.orderDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
            {getStatusBadge(order.orderStatus)}
          </div>
        </div>
      </div>

      {/* Grid Layout of Two Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        
        {/* Left Column - Product list */}
        <div className="lg:col-span-7 pixel-box p-5 sm:p-6 bg-[var(--bg-surface)] space-y-6">
          <h3 className="font-pixel font-bold text-base sm:text-lg text-[var(--text-primary)] uppercase pb-3 border-b-2 border-[var(--border-soft)] flex items-center gap-2">
            <Package className="w-5 h-5 text-[#FF7A3D]" /> Cart Items & Fabrication Parameters
          </h3>

          <div className="divide-y divide-[var(--border-soft)]">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                <div className="relative w-16 h-16 border-2 border-[var(--border-main)] bg-[var(--bg-surface-warm)] shrink-0 overflow-hidden">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs sm:text-sm text-[var(--text-primary)] truncate">{item.name}</h4>
                  <span className="block text-[10px] text-[var(--text-muted)] font-mono mt-1 leading-relaxed bg-[var(--bg-surface-warm)] p-1.5 border border-[var(--border-soft)]">
                    {item.variantName}
                  </span>
                  <div className="flex justify-between items-center mt-3 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    <span>Qty: <span className="text-[var(--text-primary)] font-mono font-bold">{item.quantity}</span></span>
                    <span>Price: <span className="text-[#FF7A3D] font-mono font-bold">{item.price.toFixed(1)} BDT</span></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column - Totals, Address, History Timeline */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Order pricing summary card */}
          <div className="pixel-box p-5 sm:p-6 bg-[var(--bg-surface)] space-y-4">
            <h3 className="font-pixel font-bold text-base text-[var(--text-primary)] uppercase flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#FF7A3D]" /> Financial Statement
            </h3>

            <div className="space-y-3 pt-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Items Subtotal</span>
                <span className="text-[var(--text-primary)] font-bold font-mono">{(order.subtotal || 0).toFixed(1)} BDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Govt Regulatory Tax</span>
                <span className="text-[var(--text-primary)] font-bold font-mono">{(order.tax || 0).toFixed(1)} BDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Freight Delivery</span>
                <span className="text-[var(--text-primary)] font-bold font-mono">{(order.shippingFee || 0).toFixed(1)} BDT</span>
              </div>
              <div className="pt-3 border-t-2 border-[var(--border-soft)] flex justify-between items-center">
                <span className="text-xs font-bold uppercase text-[var(--text-primary)] tracking-wider">Aggregate Total</span>
                <span className="text-lg font-bold text-[#FF7A3D] font-mono">{(order.totalPrice || 0).toFixed(2)} BDT</span>
              </div>
            </div>

            <div className="pt-3 border-t-2 border-[var(--border-soft)] flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <div>Method: <span className="text-[var(--text-primary)]">{order.paymentMethod}</span></div>
              <div className="flex items-center gap-1.5">
                <span>Gate:</span>
                <span className={`px-2 py-0.5 border ${order.paymentStatus === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-red-100 text-red-800 border-red-300'}`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Shipping Address block */}
          <div className="pixel-box p-5 sm:p-6 bg-[var(--bg-surface)] space-y-3">
            <h3 className="font-pixel font-bold text-base text-[var(--text-primary)] uppercase flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FF7A3D]" /> Delivery Destination
            </h3>
            <div className="text-xs space-y-1 text-[var(--text-secondary)] font-sans">
              <span className="font-bold text-[var(--text-primary)] block">{order.shippingAddress?.fullName}</span>
              <span className="block font-medium">Mob: {order.shippingAddress?.phone}</span>
              <p className="leading-relaxed mt-1.5">{order.shippingAddress?.addressLine1}{order.shippingAddress?.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}</p>
              <span className="block font-medium text-[var(--text-muted)]">{order.shippingAddress?.city} • Postal {order.shippingAddress?.postalCode}</span>
            </div>
          </div>

          {/* Timeline Tracking logs block */}
          <div className="pixel-box p-5 sm:p-6 bg-[var(--bg-surface)] space-y-4">
            <h3 className="font-pixel font-bold text-base text-[var(--text-primary)] uppercase flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#FF7A3D]" /> Manufacturing Tracking History
            </h3>
            
            <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-[var(--border-main)]">
              {order.OrderStatusHistory?.map((step: any, sIdx: number) => {
                const isLast = sIdx === order.OrderStatusHistory.length - 1;
                return (
                  <div key={sIdx} className="relative select-none">
                    <span className="absolute -left-6 top-0.5 shrink-0 bg-[var(--bg-surface)]">
                      {isLast ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#FF7A3D] fill-[var(--bg-surface)]" />
                      )}
                    </span>
                    <div className="text-xs">
                      <div className="flex justify-between items-center font-bold">
                        <span className={isLast ? 'text-emerald-600 dark:text-emerald-400 uppercase font-bold tracking-wide' : 'text-[var(--text-primary)] uppercase'}>
                          {step.status}
                        </span>
                        <span className="text-[10px] font-mono text-[var(--text-muted)] font-normal">
                          {new Date(step.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] font-sans leading-relaxed mt-0.5">{step.notes}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
