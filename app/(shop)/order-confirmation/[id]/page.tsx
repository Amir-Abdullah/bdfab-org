'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle, Truck, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';

interface OrderDetails {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
}

export default function OrderConfirmationPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderId = (params?.id as string) || '';
  const queryPayment = searchParams.get('payment') || 'Cash on Delivery (COD)';

  const clearCart = useCartStore((state) => state.clearCart);
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<OrderDetails | null>(null);

  // Clear cart immediately on mount
  useEffect(() => {
    clearCart();
  }, [clearCart]);

  // Fetch the order status
  useEffect(() => {
    if (!orderId) return;

    fetch(`/api/v1/orders/${orderId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Order lookup failed');
        return res.json();
      })
      .then((resData) => {
        if (resData.success && resData.data) {
          setOrder(resData.data);
        }
      })
      .catch((err) => {
        console.warn('API fetch fell back to client generic order card generation', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [orderId]);

  const paymentDisplay = order?.paymentMethod || queryPayment;

  return (
    <div className="min-h-[80vh] bg-[#FFF7F0] flex items-center justify-center py-16 px-4">
      <div className="max-w-md w-full bg-white border border-[#F5E6D3] rounded-3xl p-8 shadow-sm text-center">
        
        {/* Mint green checkmark scale intro */}
        <div className="flex justify-center mb-6">
          <motion.div
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 20,
              delay: 0.1,
            }}
            className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center border-4 border-emerald-100"
          >
            <CheckCircle className="w-10 h-10 stroke-[2.5]" />
          </motion.div>
        </div>

        {/* Text Headers */}
        <h1 className="font-poppins font-black text-2xl text-[#5C3B28] mb-2 tracking-tight">
          Order Placed Successfully!
        </h1>
        <p className="text-2xs text-[#8B5E3C] font-semibold mb-6">
          Thank you for choosing BDFAB. Your digital manufacturing request is being prioritized.
        </p>

        {/* Info Card */}
        <div className="bg-[#FFF7F0] border border-[#F5E6D3] rounded-2xl p-5 mb-8 text-left space-y-3">
          <div className="flex justify-between items-center text-2xs border-b border-[#F5E6D3]/60 pb-2">
            <span className="text-gray-400 font-bold uppercase tracking-wider">Order Reference ID</span>
            <span className="text-[#5C3B28] font-bold font-mono text-right truncate max-w-[180px]">
              {orderId.substring(0, 8)}...{orderId.substring(orderId.length - 8)}
            </span>
          </div>

          <div className="flex justify-between items-center text-2xs">
            <span className="text-gray-400 font-bold uppercase tracking-wider">Est. Delivery</span>
            <span className="text-[#5C3B28] font-bold flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-[#FF7A3D]" /> 3 to 5 business days
            </span>
          </div>

          <div className="flex justify-between items-center text-2xs">
            <span className="text-gray-400 font-bold uppercase tracking-wider">Payment Method</span>
            <span className="text-[#5C3B28] font-bold uppercase tracking-wide">
              {paymentDisplay}
            </span>
          </div>

          {order && (
            <div className="flex justify-between items-center text-2xs border-t border-[#F5E6D3]/60 pt-2 text-[#FF7A3D]">
              <span className="text-gray-400 font-bold uppercase tracking-wider">Amount Paid</span>
              <span className="font-extrabold font-mono">{order.totalAmount.toFixed(2)} BDT</span>
            </div>
          )}
        </div>

        {/* Buttons Navigations */}
        <div className="flex flex-col gap-3">
          <Link
            href="/products"
            className="w-full py-3 rounded-full text-white font-bold flex items-center justify-center space-x-2 transition-all hover:shadow-md cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)' }}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>

          <Link
            href="/dashboard"
            className="w-full py-3 bg-[#FFF7F0] border border-[#F5E6D3] text-[#8B5E3C] font-semibold rounded-full flex items-center justify-center space-x-1.5 hover:bg-gray-50 transition-all cursor-pointer text-sm"
          >
            <span>Track My Order</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
