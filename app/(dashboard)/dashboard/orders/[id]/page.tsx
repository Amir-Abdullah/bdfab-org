'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Package, CreditCard, MapPin, Truck, ChevronRight, CheckCircle2, Circle } from 'lucide-react';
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
      } catch (e) {
        console.warn('Falling back to mock order detailed representation');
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

  if (loading) {
    return (
      <div className="bg-white border border-[#F5E6D3] rounded-3xl p-16 text-center max-w-lg mx-auto">
        <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-xs font-bold text-[#FF7A3D]">Indexing order particulars...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center p-12 bg-white rounded-3xl border border-[#F5E6D3]">
        <p className="text-sm font-bold text-gray-500">Could not resolve order registry details.</p>
        <Link href="/dashboard/orders" className="text-xs font-bold text-[#FF7A3D] underline mt-2 inline-block">Back to list</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Back button and page title */}
      <div>
        <Link 
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider hover:opacity-85 mb-3"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Orders
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h2 className="font-poppins font-black text-2xl text-[#5C3B28] tracking-tight">
            Order: <span className="font-mono text-[#FF7A3D]">{order.id}</span>
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-400 font-sans">Placed: {new Date(order.orderDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
            {getStatusBadge(order.orderStatus)}
          </div>
        </div>
      </div>

      {/* Grid Layout of Two Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column - Product list */}
        <div className="lg:col-span-7 bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs space-y-6">
          <h3 className="font-poppins font-bold text-sm text-[#5C3B28] pb-3 border-b border-[#FFF7F0] flex items-center gap-2">
            <Package className="w-5 h-5 text-[#FF7A3D]" /> Cart Items & Filament Parameters
          </h3>

          <div className="divide-y divide-[#FFF7F0]">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                <div className="relative w-16 h-16 rounded-xl bg-[#FFF7F0] overflow-hidden border border-[#F5E6D3] shrink-0">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-poppins font-bold text-xs text-[#5C3B28] truncate">{item.name}</h4>
                  <span className="block text-[10px] text-gray-400 font-sans font-medium mt-1 leading-relaxed bg-[#FFF7F0]/80 p-1.5 rounded border border-[#F5E6D3]/30">
                    {item.variantName}
                  </span>
                  <div className="flex justify-between items-center mt-3 text-3xs font-bold text-gray-400 uppercase tracking-wider">
                    <span>Qty: <span className="text-gray-700 font-mono font-black">{item.quantity}</span></span>
                    <span>Price per item: <span className="text-[#FF7A3D] font-mono font-black">{item.price.toFixed(1)} BDT</span></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column - Totals, Address, History Timeline */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Order pricing summary card */}
          <div className="bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="font-poppins font-bold text-sm text-[#5C3B28] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#FF7A3D]" /> Financial Statement
            </h3>

            <div className="space-y-3 pt-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Items Subtotal</span>
                <span className="text-[#5C3B28] font-bold font-mono">{(order.subtotal || 0).toFixed(1)} BDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Govt Regulatory Tax</span>
                <span className="text-[#5C3B28] font-bold font-mono">{(order.tax || 0).toFixed(1)} BDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Secure Freight Delivery</span>
                <span className="text-[#5C3B28] font-bold font-mono">{(order.shippingFee || 0).toFixed(1)} BDT</span>
              </div>
              <div className="pt-4 border-t border-[#FFF7F0] flex justify-between items-center">
                <span className="text-xs font-black uppercase text-[#5C3B28] tracking-widest">Aggregate Total</span>
                <span className="text-lg font-black text-[#FF7A3D] font-mono">{(order.totalPrice || 0).toFixed(2)} BDT</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#FFF7F0] flex items-center justify-between text-3xs font-extrabold uppercase tracking-wider text-gray-400">
              <div>Method: <span className="text-[#8B5E3C]">{order.paymentMethod}</span></div>
              <div className="flex items-center gap-1.5">
                <span>Gate:</span>
                <span className={`px-2 py-0.5 rounded ${order.paymentStatus === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Shipping Address block */}
          <div className="bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs space-y-3">
            <h3 className="font-poppins font-bold text-sm text-[#5C3B28] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#FF7A3D]" /> Delivery Destination
            </h3>
            <div className="text-xs space-y-1 text-gray-500 font-sans">
              <span className="font-bold text-[#5C3B28] block">{order.shippingAddress?.fullName}</span>
              <span className="block font-medium">Mob: {order.shippingAddress?.phone}</span>
              <p className="leading-relaxed mt-1.5">{order.shippingAddress?.addressLine1}{order.shippingAddress?.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}</p>
              <span className="block font-medium text-[#8B5E3C]">{order.shippingAddress?.city} • Postal {order.shippingAddress?.postalCode}</span>
            </div>
          </div>

          {/* Timeline Tracking logs block */}
          <div className="bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs space-y-4">
            <h3 className="font-poppins font-bold text-sm text-[#5C3B28] flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#FF7A3D]" /> Manufacturing Tracking History
            </h3>
            
            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-orange-100">
              {order.OrderStatusHistory?.map((step: any, sIdx: number) => {
                const isLast = sIdx === order.OrderStatusHistory.length - 1;
                return (
                  <div key={sIdx} className="relative select-none">
                    <span className="absolute -left-6 top-1 shrink-0 bg-white">
                      {isLast ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#FF7A3D] fill-white" />
                      )}
                    </span>
                    <div className="text-xs">
                      <div className="flex justify-between items-center font-bold">
                        <span className={isLast ? 'text-emerald-600 uppercase font-black tracking-wide' : 'text-[#8B5E3C] uppercase'}>
                          {step.status}
                        </span>
                        <span className="text-4xs font-mono text-gray-400 font-normal">
                          {new Date(step.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 font-sans leading-relaxed mt-0.5">{step.notes}</p>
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
