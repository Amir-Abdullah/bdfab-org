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
      <div className="min-h-[60vh] bg-[var(--bg-surface-warm)] flex items-center justify-center py-12 px-4">
        <div className="w-12 h-12 border-4 border-[var(--accent-orange)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] bg-[var(--bg-surface-warm)] flex flex-col items-center justify-center p-8 text-center">
        <div className="p-4 bg-[var(--border-soft)] rounded-full mb-4">
          <ShoppingCart className="w-12 h-12 text-[var(--accent-orange)]" />
        </div>
        <h2 className="font-pixel text-2xl text-[var(--text-secondary)] mb-2">Your cart is empty</h2>
        <p className="text-[var(--text-muted)] max-w-md mb-8">
          Looks like you haven&apos;t added anything to your cart yet. Explore our high-quality custom 3D printing and manufacturing products!
        </p>
        <Link
          href="/products"
          className="pixel-btn px-8"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-[var(--bg-surface-warm)] py-8 sm:py-12 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="font-pixel text-2xl sm:text-3xl text-[var(--text-secondary)] mb-6 sm:mb-8 tracking-tight">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-8 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] rounded-none pixel-box p-4 sm:p-6 shadow-sm space-y-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-[var(--bg-surface-warm)] last:border-0 last:pb-0 gap-4 w-full"
              >
                <div className="flex items-start sm:items-center gap-3 sm:gap-4 w-full sm:w-auto min-w-0">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] shrink-0">
                    <Image
                      src={item.imageUrl || 'https://picsum.photos/seed/placeholder/200/200'}
                      alt={item.name}
                      fill
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-pixel text-[var(--text-secondary)] text-sm sm:text-base hover:text-[var(--accent-orange)] transition-colors break-words">
                        {item.name}
                      </h3>
                      {item.isEstimated && (
                        <span className="pixel-badge-orange">
                          Estimated Price
                        </span>
                      )}
                    </div>

                    {item.customPrintDetails ? (
                      <div className="mt-1.5 space-y-1.5">
                        <div className="flex flex-wrap gap-1.5 text-[11px] text-[var(--text-muted)]">
                          {item.customPrintDetails.isTokenDeposit && (
                            <span className="pixel-badge bg-emerald-500/20 text-emerald-600 font-bold border border-emerald-500/40">
                              ⚡ 25% Token Deposit (Priority)
                            </span>
                          )}
                          {item.customPrintDetails.material && (
                            <span className="pixel-badge">
                              {item.customPrintDetails.material}
                            </span>
                          )}
                          {item.customPrintDetails.color && (
                            <span className="pixel-badge">
                              {item.customPrintDetails.color}
                            </span>
                          )}
                          {item.customPrintDetails.infill !== undefined && (
                            <span className="pixel-badge">
                              {item.customPrintDetails.infill}% Infill
                            </span>
                          )}
                          {item.customPrintDetails.estimatedTotalBdt && (
                            <span className="pixel-badge font-mono text-[#FF7A3D]">
                              Full Est: ৳{item.customPrintDetails.estimatedTotalBdt}
                            </span>
                          )}
                        </div>
                        {item.customPrintDetails.disclaimer && (
                          <p className="text-[10px] text-emerald-600 font-sans">
                            * {item.customPrintDetails.disclaimer}
                          </p>
                        )}
                      </div>
                    ) : (
                      item.variantId && item.variantId !== 'base' && (
                        <p className="pixel-badge mt-1 inline-block">
                          Variant: {item.variantId}
                        </p>
                      )
                    )}

                    <p className="text-sm font-bold text-[var(--accent-orange)] mt-2 font-mono">
                      {item.price.toFixed(2)} BDT
                    </p>
                  </div>
                </div>

                {/* Operations */}
                <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t border-[var(--border-soft)] sm:border-t-0">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border-3 border-[var(--border-main)] rounded-none pixel-box-sm bg-[var(--bg-surface-warm)] px-2 py-1">
                    <button
                      onClick={() => handleUpdateQty(item.id, item.quantity, -1)}
                      className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-orange)] transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    <span className="px-3 sm:px-4 text-xs sm:text-sm font-bold text-[var(--text-secondary)] select-none text-center min-w-8">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleUpdateQty(item.id, item.quantity, 1)}
                      className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-orange)] transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>

                  {/* Remove Operation */}
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    className="p-2 text-[var(--text-muted)] hover:text-[#FF4D6D] rounded-none hover:bg-rose-50 transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                    title="Remove item"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout / Order Summary Column */}
          <div className="lg:col-span-4 space-y-6 sm:sticky sm:top-24">
            <div className="bg-[var(--bg-surface)] border-3 border-[var(--border-main)] rounded-none pixel-box p-4 sm:p-6 shadow-sm">
              <h2 className="font-pixel text-lg text-[var(--text-secondary)] mb-4">Order Summary</h2>

              <div className="space-y-3 pb-4 border-b-3 border-[var(--border-main)]">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 font-medium">Subtotal</span>
                  <span className="text-[var(--text-secondary)] font-bold font-mono">{subtotal.toFixed(2)} BDT</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 font-medium">Expected Shipping</span>
                  <span className="text-[var(--text-secondary)] font-bold font-mono">{shipping.toFixed(2)} BDT</span>
                </div>
              </div>

              <div className="flex justify-between items-center py-4 mb-6">
                <span className="text-base font-bold text-[var(--text-secondary)]">Total Amount</span>
                <span className="text-xl font-extrabold text-[var(--accent-orange)] font-mono">{total.toFixed(2)} BDT</span>
              </div>

              <Link
                href="/checkout"
                className="pixel-btn w-full py-4 text-center flex items-center justify-center space-x-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

            {/* Information panel */}
            <div className="p-4 bg-amber-50/50 border-3 border-amber-100/50 rounded-none pixel-box-sm">
              <p className="text-2xs text-[var(--text-muted)] leading-relaxed">
                * Flat rate shipping of 60 BDT is applicable across all locations in Bangladesh including Dhaka, Chittagong, Sylhet, and Rajshahi. Delivery estimates range between 3 to 5 business days.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
