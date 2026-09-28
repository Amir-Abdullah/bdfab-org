'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import { apiClient } from '@/lib/api-client';

export default function CartPage() {
  const [loading, setLoading] = useState(true);
  const items = useCartStore((state) => state.items);
  const addToCart = useCartStore((state) => state.addToCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);

  useEffect(() => {
    async function syncServerCart() {
      try {
        const res = await apiClient.get('/cart');
        if (res.data?.success && res.data.data?.items?.length > 0) {
          // If local store is empty, hydrate from server
          if (items.length === 0) {
            res.data.data.items.forEach((item: any) => {
              addToCart({
                productId: item.productId,
                variantId: item.variantId || undefined,
                name: item.product?.title || 'Product',
                imageUrl: item.product?.images?.[0]?.imageUrl || 'https://picsum.photos/seed/cart/200/200',
                price: item.variant ? Number(item.variant.price) : Number(item.product?.basePrice || 0),
                quantity: item.quantity,
              });
            });
          }
        }
      } catch (err) {
        console.warn('Backend cart sync fallback to client storage');
      } finally {
        setLoading(false);
      }
    }

    syncServerCart();
  }, []);

  const handleUpdateQty = async (itemId: string, currentQty: number, change: number) => {
    const newQty = Math.max(1, currentQty + change);
    updateQuantity(itemId, newQty);

    try {
      await apiClient.patch(`/cart/items/${itemId}`, { quantity: newQty });
    } catch (err) {
      console.warn('API update failed, local store updated');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    removeFromCart(itemId);

    try {
      await apiClient.delete(`/cart/items/${itemId}`);
    } catch (err) {
      console.warn('API deletion failed, local store updated');
    }
  };

  const subtotal = getTotalPrice();
  const shipping = 60; // 60 BDT flat shipping
  const total = subtotal > 0 ? subtotal + shipping : 0;

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-[#FFF7F0] flex items-center justify-center py-12 px-4">
        <div className="w-12 h-12 border-4 border-[#FF7A3D] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] bg-[#FFF7F0] flex flex-col items-center justify-center p-8 text-center">
        <div className="p-4 bg-[#F5E6D3] rounded-full mb-4">
          <ShoppingCart className="w-12 h-12 text-[#FF7A3D]" />
        </div>
        <h2 className="font-poppins font-bold text-2xl text-[#5C3B28] mb-2">Your cart is empty</h2>
        <p className="text-[#8B5E3C] max-w-md mb-8">
          Looks like you haven&apos;t added anything to your cart yet. Explore our high-quality custom 3D printing and manufacturing products!
        </p>
        <Link
          href="/products"
          className="px-8 py-3 rounded-full text-white font-semibold transition-all hover:shadow-md hover:-translate-y-0.5"
          style={{ background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)' }}
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-[#FFF7F0] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="font-poppins font-bold text-3xl text-[#5C3B28] mb-8 tracking-tight">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-8 bg-white border border-[#F5E6D3] rounded-2xl p-6 shadow-sm space-y-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-[#FFF7F0] last:border-0 last:pb-0 gap-4"
              >
                <div className="flex items-center space-x-4">
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-[#FFF7F0] border border-[#F5E6D3] shrink-0">
                    <Image
                      src={item.imageUrl || 'https://picsum.photos/seed/placeholder/200/200'}
                      alt={item.name}
                      fill
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-poppins font-bold text-[#5C3B28] text-base hover:text-[#FF7A3D] transition-colors">
                        {item.name}
                      </h3>
                      {item.isEstimated && (
                        <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                          Estimated Price
                        </span>
                      )}
                    </div>

                    {item.customPrintDetails ? (
                      <div className="mt-1.5 space-y-1">
                        <div className="flex flex-wrap gap-1.5 text-[11px] text-[#8B5E3C]">
                          {item.customPrintDetails.material && (
                            <span className="bg-[#FFF7F0] border border-[#E7D7C9] px-2 py-0.5 rounded-md font-semibold">
                              {item.customPrintDetails.material}
                            </span>
                          )}
                          {item.customPrintDetails.color && (
                            <span className="bg-[#FFF7F0] border border-[#E7D7C9] px-2 py-0.5 rounded-md">
                              {item.customPrintDetails.color}
                            </span>
                          )}
                          {item.customPrintDetails.infill !== undefined && (
                            <span className="bg-[#FFF7F0] border border-[#E7D7C9] px-2 py-0.5 rounded-md">
                              {item.customPrintDetails.infill}% Infill
                            </span>
                          )}
                          {item.customPrintDetails.estimatedWeightG && (
                            <span className="bg-[#FFF7F0] border border-[#E7D7C9] px-2 py-0.5 rounded-md font-mono">
                              ~{item.customPrintDetails.estimatedWeightG}g
                            </span>
                          )}
                        </div>
                        {item.customPrintDetails.disclaimer && (
                          <p className="text-[10px] text-amber-700 italic">
                            * {item.customPrintDetails.disclaimer}
                          </p>
                        )}
                      </div>
                    ) : (
                      item.variantId && item.variantId !== 'base' && (
                        <p className="text-xs font-semibold text-[#8B5E3C] mt-1 bg-[#FFF7F0] px-2.5 py-0.5 rounded-full inline-block">
                          Variant: {item.variantId}
                        </p>
                      )
                    )}

                    <p className="text-sm font-bold text-[#FF7A3D] mt-2 font-mono">
                      {item.price.toFixed(2)} BDT
                    </p>
                  </div>
                </div>

                {/* Operations */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border border-[#F5E6D3] rounded-full bg-[#FFF7F0] px-2 py-1">
                    <button
                      onClick={() => handleUpdateQty(item.id, item.quantity, -1)}
                      className="p-1 text-[#8B5E3C] hover:text-[#FF7A3D] transition-colors"
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-bold text-[#5C3B28] select-none text-center min-w-8">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleUpdateQty(item.id, item.quantity, 1)}
                      className="p-1 text-[#8B5E3C] hover:text-[#FF7A3D] transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Remove Operation */}
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    className="p-2 text-gray-400 hover:text-[#FF4D6D] rounded-full hover:bg-rose-50 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout / Order Summary Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#F5E6D3] rounded-2xl p-6 shadow-sm">
              <h2 className="font-poppins font-bold text-lg text-[#5C3B28] mb-4">Order Summary</h2>

              <div className="space-y-3 pb-4 border-b border-[#FFF7F0]">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 font-medium">Subtotal</span>
                  <span className="text-[#5C3B28] font-bold font-mono">{subtotal.toFixed(2)} BDT</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 font-medium">Expected Shipping</span>
                  <span className="text-[#5C3B28] font-bold font-mono">{shipping.toFixed(2)} BDT</span>
                </div>
              </div>

              <div className="flex justify-between items-center py-4 mb-6">
                <span className="text-base font-bold text-[#5C3B28]">Total Amount</span>
                <span className="text-xl font-extrabold text-[#FF7A3D] font-mono">{total.toFixed(2)} BDT</span>
              </div>

              <Link
                href="/checkout"
                className="w-full py-3.5 rounded-full text-white font-bold text-center flex items-center justify-center space-x-2 transition-all hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)' }}
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

            {/* Information panel */}
            <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl">
              <p className="text-2xs text-[#8B5E3C] leading-relaxed">
                * Flat rate shipping of 60 BDT is applicable across all locations in Bangladesh including Dhaka, Chittagong, Sylhet, and Rajshahi. Delivery estimates range between 3 to 5 business days.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
