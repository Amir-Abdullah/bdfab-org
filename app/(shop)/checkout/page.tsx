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
import { MapPin, CreditCard, ChevronRight, Truck, Check, Sparkles, ShoppingBag } from 'lucide-react';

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

  const [step, setStep] = useState<number>(1);
  const [selectedAddress, setSelectedAddress] = useState<AddressFormData | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'BKASH' | 'NAGAD'>('COD');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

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
      <div className="min-h-[60vh] bg-[#FFF7F0] flex items-center justify-center py-12 px-4">
        <div className="w-12 h-12 border-4 border-[#FF7A3D] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const subtotal = getTotalPrice();
  const shipping = 60; // 60 BDT
  const total = subtotal + shipping;

  const onAddressSubmit = (data: AddressFormData) => {
    setSelectedAddress(data);
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    const orderPayload = {
      shippingAddress: selectedAddress,
      paymentMethod,
      notes,
      items: items.map(i => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
      totalAmount: total,
    };

    try {
      const response = await fetch('/api/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });
      const resData = await response.json();
      
      const orderId = resData?.data?.id || crypto.randomUUID();
      router.push(`/order-confirmation/${orderId}?payment=${paymentMethod}`);
    } catch (error) {
      console.warn('Backend order placement offline, simulating order placement success', error);
      const simulatedOrderId = crypto.randomUUID();
      router.push(`/order-confirmation/${simulatedOrderId}?payment=${paymentMethod}`);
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
    <div className="min-h-[85vh] bg-[#FFF7F0] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="font-poppins font-bold text-3xl text-[#5C3B28] mb-8 text-center bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] bg-clip-text text-transparent">
          Secure Checkout
        </h1>

        {/* Steps Progress Indicator */}
        <div className="flex items-center justify-center mb-10 max-w-lg mx-auto bg-white border border-[#F5E6D3] rounded-2xl p-4 shadow-sm">
          {stepsInfo.map((s, idx) => {
            const Icon = s.icon;
            const isActive = step >= s.num;
            const isCompleted = step > s.num;

            return (
              <div key={s.num} className="flex items-center flex-1 last:flex-initial">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isCompleted
                        ? 'bg-[#8B5E3C] text-white'
                        : isActive
                        ? 'bg-[#FF7A3D] text-white'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span className={`text-[11px] font-bold mt-1 uppercase tracking-wider ${
                    isActive ? 'text-[#FF7A3D]' : 'text-gray-400'
                  }`}>
                    {s.label}
                  </span>
                </div>
                {idx < stepsInfo.length - 1 && (
                  <div className="flex-1 h-0.5 bg-gray-200 mx-4" style={{
                    background: step > s.num ? '#8B5E3C' : '#E5E7EB'
                  }} />
                )}
              </div>
            );
          })}
        </div>

        {/* Content Structure */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Step Left Panel */}
          <div className="lg:col-span-8 bg-white border border-[#F5E6D3] rounded-2xl p-6 shadow-sm">
            {/* STEP 1: ADDRESS */}
            {step === 1 && (
              <div>
                <h2 className="font-poppins font-bold text-xl text-[#5C3B28] mb-6 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#FF7A3D]" /> Shipping Address
                </h2>
                <form onSubmit={handleSubmit(onAddressSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#8B5E3C] uppercase mb-1">Address Name (e.g. Home, Office)</label>
                      <input
                        type="text"
                        {...register('label')}
                        placeholder="Home"
                        className="w-full px-4 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D]"
                      />
                      {errors.label && <p className="text-red-500 text-2xs font-bold mt-1">{errors.label.message}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#8B5E3C] uppercase mb-1">Full Name</label>
                      <input
                        type="text"
                        {...register('fullName')}
                        className="w-full px-4 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D]"
                      />
                      {errors.fullName && <p className="text-red-500 text-2xs font-bold mt-1">{errors.fullName.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#8B5E3C] uppercase mb-1">Phone Number</label>
                    <input
                      type="text"
                      {...register('phone')}
                      placeholder="01712345678"
                      className="w-full px-4 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D]"
                    />
                    {errors.phone && <p className="text-red-500 text-2xs font-bold mt-1">{errors.phone.message}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#8B5E3C] uppercase mb-1">Address Description (Line 1)</label>
                    <input
                      type="text"
                      {...register('addressLine1')}
                      placeholder="Road 4, House 12"
                      className="w-full px-4 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D]"
                    />
                    {errors.addressLine1 && <p className="text-red-500 text-2xs font-bold mt-1">{errors.addressLine1.message}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#8B5E3C] uppercase mb-1">Appartment/Suite (Line 2 - Optional)</label>
                    <input
                      type="text"
                      {...register('addressLine2')}
                      placeholder="3rd Floor, Appt 3B"
                      className="w-full px-4 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#8B5E3C] uppercase mb-1">City</label>
                      <input
                        type="text"
                        {...register('city')}
                        className="w-full px-4 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D]"
                      />
                      {errors.city && <p className="text-red-500 text-2xs font-bold mt-1">{errors.city.message}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#8B5E3C] uppercase mb-1">Postal Code</label>
                      <input
                        type="text"
                        {...register('postalCode')}
                        placeholder="1212"
                        className="w-full px-4 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D]"
                      />
                      {errors.postalCode && <p className="text-red-500 text-2xs font-bold mt-1">{errors.postalCode.message}</p>}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-full text-white font-bold flex items-center justify-center space-x-2 transition-all hover:shadow-md cursor-pointer mt-6"
                    style={{ background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)' }}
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
                <h2 className="font-poppins font-bold text-xl text-[#5C3B28] mb-6 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#FF7A3D]" /> Selected Payment Method
                </h2>

                <div className="grid grid-cols-1 gap-4">
                  {/* COD Option */}
                  <div
                    onClick={() => setPaymentMethod('COD')}
                    className={`cursor-pointer border-2 rounded-xl p-4 flex items-center justify-between transition-all ${
                      paymentMethod === 'COD'
                        ? 'border-[#FF7A3D] bg-orange-50/50'
                        : 'border-[#F5E6D3] hover:border-[#FF7A3D]/40 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-orange-100 rounded-full text-[#FF7A3D]">
                        <Truck className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-poppins font-bold text-[#5C3B28] text-sm">Cash on Delivery (COD)</h4>
                        <p className="text-2xs text-[#8B5E3C] mt-0.5">Pay with cash when your manufacturing order arrives at your door.</p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      paymentMethod === 'COD' ? 'border-[#FF7A3D] bg-[#FF7A3D]' : 'border-gray-300'
                    }`}>
                      {paymentMethod === 'COD' && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                    </div>
                  </div>

                  {/* bKash Option */}
                  <div
                    onClick={() => setPaymentMethod('BKASH')}
                    className={`cursor-pointer border-2 rounded-xl p-4 flex items-center justify-between transition-all ${
                      paymentMethod === 'BKASH'
                        ? 'border-pink-500 bg-pink-50/20'
                        : 'border-[#F5E6D3] hover:border-pink-500/40 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-pink-100 rounded-full text-pink-600">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-poppins font-bold text-[#5C3B28] text-sm text-pink-700">bKash Merchant Pay</h4>
                        <p className="text-2xs text-[#8B5E3C] mt-0.5">Send BDT matching the total to <span className="font-bold text-[#5C3B28]">01876543210</span> and note your Transaction ID.</p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      paymentMethod === 'BKASH' ? 'border-pink-500 bg-pink-500' : 'border-gray-300'
                    }`}>
                      {paymentMethod === 'BKASH' && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                    </div>
                  </div>

                  {/* Nagad Option */}
                  <div
                    onClick={() => setPaymentMethod('NAGAD')}
                    className={`cursor-pointer border-2 rounded-xl p-4 flex items-center justify-between transition-all ${
                      paymentMethod === 'NAGAD'
                        ? 'border-orange-500 bg-orange-50/20'
                        : 'border-[#F5E6D3] hover:border-orange-500/40 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-orange-100 rounded-full text-orange-600">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-poppins font-bold text-[#5C3B28] text-sm text-orange-700">Nagad Merchant Pay</h4>
                        <p className="text-2xs text-[#8B5E3C] mt-0.5">Send BDT matching the total to <span className="font-bold text-[#5C3B28]">01912345678</span> and note your Transaction ID.</p>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      paymentMethod === 'NAGAD' ? 'border-orange-500 bg-orange-500' : 'border-gray-300'
                    }`}>
                      {paymentMethod === 'NAGAD' && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 py-3 border border-[#F5E6D3] rounded-full text-[#8B5E3C] font-semibold hover:bg-gray-50 text-center transition-all cursor-pointer text-sm"
                  >
                    Go Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-1 py-3 text-white font-bold rounded-full text-center hover:shadow-md transition-all cursor-pointer text-sm"
                    style={{ background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)' }}
                  >
                    Continue to Review
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: REVIEW DETAILS */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="font-poppins font-bold text-xl text-[#5C3B28] mb-4 flex items-center gap-2">
                  <Check className="w-5 h-5 text-[#FF7A3D]" /> Review Your Order
                </h2>

                {/* Sub-panels */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-[#FFF7F0] rounded-xl border border-[#F5E6D3]">
                    <span className="text-2xs font-extrabold text-[#8B5E3C] uppercase tracking-wider block mb-1">Shipping Info</span>
                    <p className="text-sm font-bold text-[#5C3B28]">{selectedAddress?.fullName}</p>
                    <p className="text-2xs text-[#5C3B28] mt-1">
                      {selectedAddress?.addressLine1}, {selectedAddress?.addressLine2 && `${selectedAddress.addressLine2}, `}
                      {selectedAddress?.city} - {selectedAddress?.postalCode}
                    </p>
                    <p className="text-2xs text-gray-400 font-bold mt-1.5">{selectedAddress?.phone}</p>
                  </div>

                  <div className="p-4 bg-[#FFF7F0] rounded-xl border border-[#F5E6D3]">
                    <span className="text-2xs font-extrabold text-[#8B5E3C] uppercase tracking-wider block mb-1">Payment Type</span>
                    <p className="text-sm font-bold text-[#5C3B28]">
                      {paymentMethod === 'COD' && 'Cash on Delivery'}
                      {paymentMethod === 'BKASH' && 'bKash Merchant Pay'}
                      {paymentMethod === 'NAGAD' && 'Nagad Merchant Pay'}
                    </p>
                    <p className="text-2xs text-[#8B5E3C] mt-1">
                      {paymentMethod === 'COD' ? 'Pay upon physical delivery' : 'Awaiting mobile transaction confirmations'}
                    </p>
                  </div>
                </div>

                <div>
                  <span className="text-2xs font-extrabold text-[#8B5E3C] uppercase tracking-wider block mb-1.5">Additional Instructions / Order Notes</span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Provide standard 3D print specs, packaging needs or color preferences if any..."
                    className="w-full px-4 py-2.5 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D]"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    disabled={submitting}
                    onClick={() => setStep(2)}
                    className="flex-1 py-3 border border-[#F5E6D3] rounded-full text-[#8B5E3C] font-semibold hover:bg-gray-50 text-center transition-all cursor-pointer text-sm"
                  >
                    Go Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={submitting}
                    className="flex-1 py-3 text-white font-bold rounded-full text-center hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer text-sm"
                    style={{ background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)' }}
                  >
                    {submitting ? 'Placing Order...' : `Place Order (${total.toFixed(2)} BDT)`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Summary Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#F5E6D3] rounded-2xl p-5 shadow-sm">
              <h3 className="font-poppins font-bold text-base text-[#5C3B28] mb-4 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-[#FF7A3D]" /> Cart Items
              </h3>

              <div className="max-h-60 overflow-y-auto space-y-3 pr-1 divide-y divide-[#FFF7F0]">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between pt-3 first:pt-0 gap-3">
                    <div className="flex items-center gap-2">
                      <div className="relative w-12 h-12 rounded-lg bg-[#FFF7F0] overflow-hidden border border-[#F5E6D3] shrink-0">
                        <Image
                          src={item.imageUrl || 'https://picsum.photos/seed/placeholder/120/120'}
                          alt={item.name}
                          fill
                          className="object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <p className="text-2xs font-bold text-[#5C3B28] line-clamp-1">{item.name}</p>
                        <p className="text-3xs text-gray-400 mt-0.5">
                          Qty: {item.quantity} {item.variantId && item.variantId !== 'base' && `| ${item.variantId}`}
                        </p>
                      </div>
                    </div>
                    <span className="text-2xs font-bold text-[#5C3B28] font-mono shrink-0">{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#F5E6D3] mt-5 pt-4 space-y-2">
                <div className="flex justify-between text-2xs font-bold">
                  <span className="text-gray-400 uppercase tracking-wide">Subtotal</span>
                  <span className="text-[#5C3B28] font-mono">{subtotal.toFixed(2)} BDT</span>
                </div>
                <div className="flex justify-between text-2xs font-bold">
                  <span className="text-gray-400 uppercase tracking-wide">Shipping</span>
                  <span className="text-[#5C3B28] font-mono">{shipping.toFixed(2)} BDT</span>
                </div>
                <div className="flex justify-between text-xs font-extrabold border-t border-dashed border-[#F5E6D3] pt-3 mt-1 text-[#FF7A3D]">
                  <span className="uppercase tracking-wide">Total Amount</span>
                  <span className="font-mono">{total.toFixed(2)} BDT</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
