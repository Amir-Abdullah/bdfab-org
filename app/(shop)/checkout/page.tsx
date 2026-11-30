'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '@/store/auth-store';
import { useCartStore } from '@/store/cart-store';
import { apiClient } from '@/lib/api-client';
import { MapPin, CreditCard, ChevronRight, Truck, Check, Sparkles, ShoppingBag, Tag, Zap } from 'lucide-react';

const addressSchema = z.object({
  label: z.string().min(1, 'Label is required (e.g., Home, Work)'),
  fullName: z.string().min(2, 'Full Name is required'),
  phone: z.string().min(10, 'Phone must be at least 10 letters/digits'),
  addressLine1: z.string().min(5, 'Address description is too short'),
  addressLine2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  postalCode: z.string().min(4, 'Postal code must be at least 4 digits'),
});

type AddressFormData = z.infer<typeof addressSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const items = useCartStore((state) => state.items);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);
  const clearCart = useCartStore((state) => state.clearCart);

  const [step, setStep] = useState<number>(1);
  const [selectedAddress, setSelectedAddress] = useState<AddressFormData | null>(null);
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'BKASH' | 'NAGAD'>('COD');
  const [paymentReference, setPaymentReference] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  // Dynamic Shipping Configuration
  const [shippingRates, setShippingRates] = useState<{
    standard: number;
    express: number;
    freeThreshold: number | null;
  }>({
    standard: 60,
    express: 120,
    freeThreshold: 2000,
  });

  // Coupons
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  // Fetch Shipping Configuration
  useEffect(() => {
    const fetchShipping = async () => {
      try {
        const res = await apiClient.get('/shipping/config');
        if (res.data?.data) {
          setShippingRates({
            standard: res.data.data.standardCost,
            express: res.data.data.expressCost,
            freeThreshold: res.data.data.freeShippingThreshold,
          });
        }
      } catch {}
    };
    fetchShipping();
  }, []);

  // Auth Protection redirect
  useEffect(() => {
    if (!user) {
      router.push('/login?redirect=/checkout');
    }
  }, [user, router]);

  // Cart preservation - redirect if no item exists in cart
  useEffect(() => {
    if (items.length === 0 && !submitting) {
      router.push('/cart');
    }
  }, [items, router, submitting]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: 'Home',
      fullName: user ? `${user.firstName} ${user.lastName}`.trim() : '',
      phone: user?.phone || '',
      addressLine1: '',
      addressLine2: '',
      city: 'Dhaka',
      postalCode: '',
    },
  });

  if (!user || items.length === 0) {
    return (
      <div className="min-h-[60vh] bg-[var(--bg-surface-warm)] flex items-center justify-center py-12 px-4">
        <div className="w-12 h-12 border-4 border-[var(--accent-orange)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const subtotal = getTotalPrice();
  let shipping = shippingMethod === 'express' ? shippingRates.express : shippingRates.standard;
  if (shippingRates.freeThreshold && subtotal >= shippingRates.freeThreshold && shippingMethod !== 'express') {
    shipping = 0;
  }

  const discount = appliedCoupon?.discountAmount || 0;
  const total = Math.max(0, subtotal - discount + shipping);

  const customPrintItems = items.filter((i) => i.isCustomPrint);
  const hasCustomPrint = customPrintItems.length > 0;

  const customTotal = customPrintItems.reduce((acc, it) => {
    const full = it.customPrintDetails?.estimatedTotalBdt || (it.price * 4);
    return acc + (full * it.quantity);
  }, 0);

  const customDeposit = customPrintItems.reduce((acc, it) => {
    const dep = it.customPrintDetails?.tokenDepositBdt || it.price;
    return acc + (dep * it.quantity);
  }, 0);

  const customRemaining = Math.max(0, customTotal - customDeposit);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    setCouponError(null);

    try {
      const res = await apiClient.post('/coupons/validate', {
        code: couponInput.trim().toUpperCase(),
        orderAmount: subtotal,
      });

      if (res.data?.data) {
        setAppliedCoupon({
          code: res.data.data.code,
          discountAmount: res.data.data.discountAmount,
        });
        setCouponInput('');
      }
    } catch (err: any) {
      setCouponError(err?.response?.data?.error?.message || err?.response?.data?.message || 'Invalid promo code');
      setAppliedCoupon(null);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const onAddressSubmit = (data: AddressFormData) => {
    setSelectedAddress(data);
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setOrderError(null);

    if (items.length === 0) {
      setOrderError('Your cart is empty. Please add items or custom prints before checking out.');
      return;
    }
    if (!user || !selectedAddress) {
      setOrderError('Please sign in and complete your shipping address before placing an order.');
      return;
    }

    setSubmitting(true);
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    const orderPayload = {
      email: user.email,
      firstName: user.firstName || selectedAddress.fullName.split(' ')[0],
      lastName: user.lastName || selectedAddress.fullName.split(' ').slice(1).join(' ') || '-',
      phone: selectedAddress.phone,
      shippingAddress: {
        fullName: selectedAddress.fullName,
        phone: selectedAddress.phone,
        addressLine1: selectedAddress.addressLine1,
        addressLine2: selectedAddress.addressLine2 || undefined,
        city: selectedAddress.city,
        postalCode: selectedAddress.postalCode,
      },
      shippingMethod,
      paymentMethod,
      paymentReference: paymentReference.trim() || undefined,
      couponCode: appliedCoupon?.code || undefined,
      notes: notes || undefined,
      isCustomPrint: hasCustomPrint,
      depositAmount: hasCustomPrint ? customDeposit : undefined,
      remainingBalance: hasCustomPrint ? customRemaining : undefined,
      customPrintDetails: hasCustomPrint ? customPrintItems[0]?.customPrintDetails : undefined,
      items: items.map((i) => ({
        productId: UUID_RE.test(i.productId) ? i.productId : (i.isCustomPrint ? 'custom-3d-print' : i.productId),
        variantId: i.variantId || undefined,
        quantity: i.quantity,
        isCustomPrint: Boolean(i.isCustomPrint),
        price: i.price,
        name: i.name,
        customPrintDetails: i.customPrintDetails,
      })),
    };

    try {
      const res = await apiClient.post('/orders/guest', orderPayload);
      const orderId = res.data?.data?.id;
      if (!orderId) {
        throw new Error('The server did not return an order id.');
      }
      clearCart();
      router.push(`/order-confirmation/${orderId}?payment=${paymentMethod}`);
    } catch (error: any) {
      const message =
        error?.response?.data?.error?.message ||
        error?.message ||
        'We could not place your order. Please try again.';
      setOrderError(typeof message === 'string' ? message : 'We could not place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };
  const stepsInfo = [
    { num: 1, label: 'Address', icon: MapPin },
    { num: 2, label: 'Payment', icon: CreditCard },
    { num: 3, label: 'Review', icon: Check },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-surface-warm)] py-6 sm:py-10 px-3 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-pixel text-2xl sm:text-3xl text-[var(--text-secondary)] mb-6 sm:mb-8 text-center sm:text-left">
          Secure Checkout
        </h1>

        {/* Steps Breadcrumb */}
        <div className="flex items-center justify-center sm:justify-start gap-2 sm:gap-4 mb-6 sm:mb-8 flex-wrap sm:flex-nowrap">
          {stepsInfo.map((s, idx) => {
            const Icon = s.icon;
            const active = step >= s.num;
            return (
              <div key={s.num} className="flex items-center gap-1.5 sm:gap-2">
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    active ? 'bg-[var(--accent-orange)] text-[var(--bg-surface)] shadow-sm' : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <span className={`text-xs font-bold ${active ? 'text-[var(--text-secondary)]' : 'text-gray-400'}`}>
                  {s.label}
                </span>
                {idx < stepsInfo.length - 1 && <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-300" />}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {/* Main Form Left Column */}
          <div className="lg:col-span-8 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] rounded-none pixel-box p-4 sm:p-6 lg:p-8 shadow-sm">
            {/* STEP 1: ADDRESS */}
            {step === 1 && (
              <div>
                <h2 className="font-pixel text-xl text-[var(--text-secondary)] mb-6 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[var(--accent-orange)]" /> Shipping Destination
                </h2>

                <form onSubmit={handleSubmit(onAddressSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-1">Address Label</label>
                      <input
                        type="text"
                        {...register('label')}
                        placeholder="Home / Office"
                        className="pixel-input"
                      />
                      {errors.label && <p className="text-red-500 text-2xs font-bold mt-1">{errors.label.message}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-1">Recipient Full Name</label>
                      <input
                        type="text"
                        {...register('fullName')}
                        placeholder="Rafiqul Islam"
                        className="pixel-input"
                      />
                      {errors.fullName && <p className="text-red-500 text-2xs font-bold mt-1">{errors.fullName.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-1">Contact Phone Number</label>
                    <input
                      type="text"
                      {...register('phone')}
                      placeholder="01712345678"
                      className="pixel-input"
                    />
                    {errors.phone && <p className="text-red-500 text-2xs font-bold mt-1">{errors.phone.message}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-1">Address Description (Line 1)</label>
                    <input
                      type="text"
                      {...register('addressLine1')}
                      placeholder="Road 4, House 12"
                      className="pixel-input"
                    />
                    {errors.addressLine1 && <p className="text-red-500 text-2xs font-bold mt-1">{errors.addressLine1.message}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-1">Apartment / Suite (Line 2 - Optional)</label>
                    <input
                      type="text"
                      {...register('addressLine2')}
                      placeholder="3rd Floor, Appt 3B"
                      className="pixel-input"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-1">City</label>
                      <input
                        type="text"
                        {...register('city')}
                        className="pixel-input"
                      />
                      {errors.city && <p className="text-red-500 text-2xs font-bold mt-1">{errors.city.message}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-1">Postal Code</label>
                      <input
                        type="text"
                        {...register('postalCode')}
                        placeholder="1212"
                        className="pixel-input"
                      />
                      {errors.postalCode && <p className="text-red-500 text-2xs font-bold mt-1">{errors.postalCode.message}</p>}
                    </div>
                  </div>

                  {/* Shipping Speed Selection */}
                  <div className="pt-4 border-t-3 border-[var(--border-main)]">
                    <label className="block text-xs font-bold text-[var(--text-muted)] uppercase mb-2">Delivery Method</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div
                        onClick={() => setShippingMethod('standard')}
                        className={`p-3 rounded-xl border-2 cursor-pointer flex items-center justify-between ${
                          shippingMethod === 'standard' ? 'border-[var(--accent-orange)] bg-orange-50/50' : 'border-[var(--border-soft)]'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-[var(--text-secondary)]">Standard Delivery (2-3 Days)</p>
                          <p className="text-3xs text-gray-400">Regular insured courier</p>
                        </div>
                        <span className="text-xs font-bold text-[var(--text-secondary)] font-mono">৳{shippingRates.standard}</span>
                      </div>

                      <div
                        onClick={() => setShippingMethod('express')}
                        className={`p-3 rounded-xl border-2 cursor-pointer flex items-center justify-between ${
                          shippingMethod === 'express' ? 'border-[var(--accent-orange)] bg-orange-50/50' : 'border-[var(--border-soft)]'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-[var(--text-secondary)]">Express Priority (Next Day)</p>
                          <p className="text-3xs text-gray-400">Fast-track dispatch</p>
                        </div>
                        <span className="text-xs font-bold text-[var(--text-secondary)] font-mono">৳{shippingRates.express}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="pixel-btn w-full mt-6"
                  >
                    <span>Continue to Payment</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </form>
              </div>
            )}

            {/* STEP 2: PAYMENT METHOD */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="font-pixel text-xl text-[var(--text-secondary)] mb-6 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[var(--accent-orange)]" /> Select Payment Method
                </h2>

                <div className="grid grid-cols-1 gap-4">
                  {/* COD Option */}
                  <div
                    onClick={() => setPaymentMethod('COD')}
                    className={`cursor-pointer border-2 rounded-xl p-3.5 sm:p-4 flex items-center justify-between transition-all ${
                      paymentMethod === 'COD'
                        ? 'border-[var(--accent-orange)] bg-orange-50/50'
                        : 'border-[var(--border-soft)] hover:border-[var(--accent-orange)]/40 bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1 mr-2">
                      <div className="p-2.5 sm:p-3 bg-orange-100 rounded-full text-[var(--accent-orange)] shrink-0">
                        <Truck className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-poppins font-bold text-[var(--text-secondary)] text-xs sm:text-sm">Cash on Delivery (COD)</h4>
                        <p className="text-2xs text-[var(--text-muted)] mt-0.5 break-words">Pay with cash when your manufacturing order arrives at your door.</p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      paymentMethod === 'COD' ? 'border-[var(--accent-orange)] bg-[var(--accent-orange)]' : 'border-gray-300'
                    }`}>
                      {paymentMethod === 'COD' && <div className="w-2.5 h-2.5 bg-[var(--bg-surface)] rounded-full" />}
                    </div>
                  </div>

                  {/* bKash Option */}
                  <div
                    onClick={() => setPaymentMethod('BKASH')}
                    className={`cursor-pointer border-2 rounded-xl p-3.5 sm:p-4 flex items-center justify-between transition-all ${
                      paymentMethod === 'BKASH'
                        ? 'border-pink-500 bg-pink-50/20'
                        : 'border-[var(--border-soft)] hover:border-pink-500/40 bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1 mr-2">
                      <div className="p-2.5 sm:p-3 bg-pink-100 rounded-full text-pink-600 shrink-0">
                        <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-poppins font-bold text-[var(--text-secondary)] text-xs sm:text-sm text-pink-700">bKash Merchant Pay</h4>
                        <p className="text-2xs text-[var(--text-muted)] mt-0.5 break-words">Send BDT matching the total to <span className="font-bold text-[var(--text-secondary)]">01876543210</span> and enter your TrxID below.</p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      paymentMethod === 'BKASH' ? 'border-pink-500 bg-pink-500' : 'border-gray-300'
                    }`}>
                      {paymentMethod === 'BKASH' && <div className="w-2.5 h-2.5 bg-[var(--bg-surface)] rounded-full" />}
                    </div>
                  </div>

                  {/* Nagad Option */}
                  <div
                    onClick={() => setPaymentMethod('NAGAD')}
                    className={`cursor-pointer border-2 rounded-xl p-3.5 sm:p-4 flex items-center justify-between transition-all ${
                      paymentMethod === 'NAGAD'
                        ? 'border-orange-500 bg-orange-50/20'
                        : 'border-[var(--border-soft)] hover:border-orange-500/40 bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1 mr-2">
                      <div className="p-2.5 sm:p-3 bg-orange-100 rounded-full text-orange-600 shrink-0">
                        <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-poppins font-bold text-[var(--text-secondary)] text-xs sm:text-sm text-orange-700">Nagad Merchant Pay</h4>
                        <p className="text-2xs text-[var(--text-muted)] mt-0.5 break-words">Send BDT matching the total to <span className="font-bold text-[var(--text-secondary)]">01912345678</span> and enter your TrxID below.</p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      paymentMethod === 'NAGAD' ? 'border-orange-500 bg-orange-500' : 'border-gray-300'
                    }`}>
                      {paymentMethod === 'NAGAD' && <div className="w-2.5 h-2.5 bg-[var(--bg-surface)] rounded-full" />}
                    </div>
                  </div>
                </div>

                {/* Transaction ID Input for bKash & Nagad (Option A) */}
                {(paymentMethod === 'BKASH' || paymentMethod === 'NAGAD') && (
                  <div className="p-4 bg-orange-50/70 border border-orange-200 rounded-xl space-y-2">
                    <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase">
                      Enter {paymentMethod === 'BKASH' ? 'bKash' : 'Nagad'} Transaction ID (TrxID)
                    </label>
                    <input
                      type="text"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="e.g. 9J4K2L8M1N"
                      className="pixel-input font-mono uppercase w-full"
                    />
                    <p className="text-2xs text-[var(--text-muted)]">
                      Please complete your payment before placing the order. The admin will verify this TrxID and confirm your order.
                    </p>
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 pixel-btn-secondary text-sm"
                  >
                    Go Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-1 pixel-btn text-sm"
                  >
                    Continue to Review
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: REVIEW DETAILS */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="font-pixel text-xl text-[var(--text-secondary)] mb-4 flex items-center gap-2">
                  <Check className="w-5 h-5 text-[var(--accent-orange)]" /> Review Your Order
                </h2>

                {/* Sub-panels */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-[var(--bg-surface-warm)] border-3 border-[var(--border-main)] rounded-none pixel-box-sm">
                    <span className="text-2xs font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">Shipping Info</span>
                    <p className="text-sm font-bold text-[var(--text-secondary)]">{selectedAddress?.fullName}</p>
                    <p className="text-2xs text-[var(--text-secondary)] mt-1">
                      {selectedAddress?.addressLine1}, {selectedAddress?.addressLine2 && `${selectedAddress.addressLine2}, `}
                      {selectedAddress?.city} - {selectedAddress?.postalCode}
                    </p>
                    <p className="text-2xs text-gray-400 font-bold mt-1.5">{selectedAddress?.phone}</p>
                    <p className="text-2xs font-bold text-[var(--accent-orange)] mt-1 uppercase">
                      Method: {shippingMethod === 'express' ? 'Express Priority' : 'Standard Delivery'}
                    </p>
                  </div>

                  <div className="p-4 bg-[var(--bg-surface-warm)] border-3 border-[var(--border-main)] rounded-none pixel-box-sm">
                    <span className="text-2xs font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1">Payment Type</span>
                    <p className="text-sm font-bold text-[var(--text-secondary)]">
                      {paymentMethod === 'COD' && 'Cash on Delivery'}
                      {paymentMethod === 'BKASH' && 'bKash Merchant Pay'}
                      {paymentMethod === 'NAGAD' && 'Nagad Merchant Pay'}
                    </p>
                    {paymentReference && (
                      <p className="text-2xs font-mono font-bold text-[var(--accent-orange)] mt-1">
                        TrxID: {paymentReference}
                      </p>
                    )}
                    <p className="text-2xs text-[var(--text-muted)] mt-1">
                      {paymentMethod === 'COD' ? 'Pay upon physical delivery' : 'Manual verification upon order placement'}
                    </p>
                  </div>
                </div>

                {/* 25% Token Deposit Breakdown & Engineering Review State */}
                {hasCustomPrint && (
                  <div className="p-4 bg-emerald-500/10 border-2 border-emerald-500/40 rounded-none pixel-box space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-emerald-500/30 pb-2">
                      <span className="font-pixel text-xs text-emerald-700 dark:text-emerald-400 font-bold uppercase flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-emerald-600" /> 25% Token Money Deposit Workflow
                      </span>
                      <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-none border border-emerald-500/40">
                        FINAL QUOTATION REVIEW PENDING
                      </span>
                    </div>

                    <p className="text-2xs text-[var(--text-muted)] font-sans leading-relaxed">
                      You are explicitly paying only the <strong>25% confirmation token deposit</strong> today. Your custom 3D model geometry, layer resolution, and slicing parameters will be inspected by our engineering laboratory technicians. Once confirmed, you will settle the remaining 75% balance to trigger print queueing.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-2xs font-mono">
                      <div className="p-2 bg-[var(--bg-surface)] border border-[var(--border-soft)]">
                        <span className="text-[10px] text-gray-400 block uppercase font-bold">Total Estimated Value</span>
                        <span className="text-sm font-bold text-[var(--text-secondary)]">৳{customTotal.toFixed(2)}</span>
                      </div>
                      <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-700">
                        <span className="text-[10px] text-emerald-600 block uppercase font-bold">25% Deposit Billed Now</span>
                        <span className="text-sm font-bold text-emerald-600">৳{customDeposit.toFixed(2)}</span>
                      </div>
                      <div className="p-2 bg-[var(--bg-surface)] border border-[var(--border-soft)]">
                        <span className="text-[10px] text-gray-400 block uppercase font-bold">75% Remaining Balance</span>
                        <span className="text-sm font-bold text-[var(--text-secondary)]">৳{customRemaining.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <span className="text-2xs font-extrabold text-[var(--text-muted)] uppercase tracking-wider block mb-1.5">Additional Instructions / Order Notes</span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Provide standard 3D print specs, packaging needs or color preferences if any..."
                    className="pixel-input w-full"
                  />
                </div>

                {orderError && (
                  <p role="alert" className="text-red-600 text-sm font-bold">{orderError}</p>
                )}

                <div className="flex gap-4 pt-4">
                  <button
                    disabled={submitting}
                    onClick={() => setStep(2)}
                    className="flex-1 pixel-btn-secondary text-sm disabled:opacity-50"
                  >
                    Go Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={submitting}
                    className="flex-1 pixel-btn text-sm disabled:opacity-50"
                  >
                    {submitting ? 'Placing Order...' : `Place Order (৳${total.toFixed(2)})`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Summary Column */}
          <div className="lg:col-span-4 space-y-6 sm:sticky sm:top-24">
            <div className="bg-[var(--bg-surface)] border-3 border-[var(--border-main)] rounded-none pixel-box p-4 sm:p-5 shadow-sm">
              <h3 className="font-pixel text-base text-[var(--text-secondary)] mb-4 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-[var(--accent-orange)]" /> Cart Items
              </h3>

              <div className="max-h-60 overflow-y-auto space-y-3 pr-1 divide-y-3 divide-[var(--border-main)]">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between pt-3 first:pt-0 gap-3">
                    <div className="flex items-center gap-2">
                      <div className="relative w-12 h-12 bg-[var(--bg-surface-warm)] overflow-hidden border border-[var(--border-soft)] shrink-0">
                        <Image
                          src={item.imageUrl || 'https://picsum.photos/seed/placeholder/120/120'}
                          alt={item.name}
                          fill
                          className="object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <p className="text-2xs font-bold text-[var(--text-secondary)] line-clamp-1">{item.name}</p>
                        {item.customPrintDetails?.isTokenDeposit ? (
                          <span className="inline-block px-1 py-0.2 bg-emerald-500/20 text-emerald-600 font-mono text-[9px] font-bold mt-0.5">
                            25% Token Deposit (Priority)
                          </span>
                        ) : null}
                        <p className="text-3xs text-[var(--text-muted)] mt-0.5">
                          Qty: {item.quantity} {item.variantId && item.variantId !== 'base' && `| ${item.variantId}`}
                        </p>
                      </div>
                    </div>
                    <span className="text-2xs font-bold text-[var(--text-secondary)] font-mono shrink-0">৳{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Coupon Code Engine (Option A) */}
              <div className="border-t-3 border-[var(--border-main)] mt-4 pt-4 space-y-2">
                <label className="block text-2xs font-extrabold text-[var(--text-muted)] uppercase flex items-center gap-1">
                  <Tag className="w-5 h-5 text-[var(--accent-orange)]" /> Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="e.g. SAVE10"
                    className="pixel-input flex-1 text-xs font-mono uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={validatingCoupon || !couponInput.trim()}
                    className="pixel-btn text-xs disabled:opacity-50"
                  >
                    {validatingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
                {couponError && (
                  <p className="text-3xs text-red-500 font-bold">{couponError}</p>
                )}
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-emerald-600 bg-emerald-50 p-2 rounded-none border-2 border-emerald-200 text-2xs font-bold">
                    <span>Code applied: {appliedCoupon.code}</span>
                    <span>-৳{appliedCoupon.discountAmount.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Order Cost Breakdown */}
              <div className="border-t-3 border-[var(--border-main)] mt-4 pt-4 space-y-2">
                <div className="flex justify-between text-2xs font-bold">
                  <span className="text-gray-400 uppercase tracking-wide">Subtotal</span>
                  <span className="text-[var(--text-secondary)] font-mono">৳{subtotal.toFixed(2)}</span>
                </div>
                {hasCustomPrint && (
                  <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 text-3xs font-mono space-y-1">
                    <div className="flex justify-between font-bold text-emerald-700 dark:text-emerald-300">
                      <span>CUSTOM PRINT 25% TOKEN DEPOSIT</span>
                      <span>৳{customDeposit.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>Remaining Balance (75%):</span>
                      <span>৳{customRemaining.toFixed(2)}</span>
                    </div>
                  </div>
                )}
                {discount > 0 && (
                  <div className="flex justify-between text-2xs font-bold text-emerald-600">
                    <span className="uppercase tracking-wide">Discount</span>
                    <span className="font-mono">-৳{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-2xs font-bold">
                  <span className="text-gray-400 uppercase tracking-wide">Shipping</span>
                  <span className="text-[var(--text-secondary)] font-mono">{shipping === 0 ? 'FREE' : `৳${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-xs font-extrabold border-t-3 border-dashed border-[var(--border-main)] pt-3 mt-1 text-[var(--accent-orange)]">
                  <span className="uppercase tracking-wide">{hasCustomPrint ? 'Billed Today (Deposit)' : 'Total Amount'}</span>
                  <span className="font-mono">৳{total.toFixed(2)}</span>
                </div>
                {hasCustomPrint && (
                  <p className="text-[10px] text-emerald-600 font-mono font-bold text-right">
                    ⚡ 25% token confirmation money charged today.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
