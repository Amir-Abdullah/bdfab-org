'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Heart, 
  ShoppingCart, 
  Trash2, 
  RefreshCw, 
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/store/cart-store';
import apiClient from '@/lib/api-client';

interface WishlistItem {
  id: string; // Wishlist item Row ID
  productId: string;
  title: string;
  slug: string;
  basePrice: number;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  primaryImage: {
    imageUrl: string;
    altText?: string;
  };
  variants?: Array<{
    id: string;
    variantName: string;
    price: number;
    stockQuantity: number;
    color: string;
  }>;
}

export default function ShopWishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const addToCartAction = useCartStore((state) => state.addToCart);

  const fetchWishlist = async () => {
    try {
      const res = await apiClient.get('/wishlist');
      if (res.data?.success && Array.isArray(res.data.data)) {
        // Handle polymorphic schema mapping for both direct product format and nested product format safely
        const mappedItems: WishlistItem[] = res.data.data.map((item: any) => {
          if (item.product) {
            return {
              id: item.id, // backend row ID for deletion
              productId: item.productId || item.product.id,
              title: item.product.title,
              slug: item.product.slug,
              basePrice: item.product.basePrice,
              category: item.product.category || { id: 'cat-1', name: 'Raw Material', slug: 'materials' },
              primaryImage: item.product.primaryImage || { imageUrl: 'https://picsum.photos/seed/placeholder/400/300' },
              variants: item.product.variants || []
            };
          }
          return {
            id: item.id || `wl-${item.productId || 'item'}`,
            productId: item.productId || item.id,
            title: item.title,
            slug: item.slug,
            basePrice: item.basePrice,
            category: item.category || { id: 'cat-1', name: 'Raw Material', slug: 'materials' },
            primaryImage: item.primaryImage || { imageUrl: 'https://picsum.photos/seed/placeholder/400/300' },
            variants: item.variants || []
          };
        });
        setItems(mappedItems);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.warn('Could not sync remote wishlist:', err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId: string, title: string) => {
    try {
      const res = await apiClient.delete(`/wishlist/${productId}`);
      if (res.data?.success) {
        setItems(prev => prev.filter(item => item.productId !== productId && item.id !== productId));
        setFeedback(`"${title}" was removed from your wishlist.`);
      } else {
        setItems(prev => prev.filter(item => item.productId !== productId && item.id !== productId));
        setFeedback(`"${title}" was removed.`);
      }
    } catch (err) {
      console.error('Failed to remove from wishlist:', err);
      setItems(prev => prev.filter(item => item.productId !== productId && item.id !== productId));
      setFeedback(`"${title}" was removed from the view.`);
    } finally {
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleMoveToCart = async (item: WishlistItem) => {
    const defaultVariant = item.variants && item.variants.length > 0 ? item.variants[0] : null;
    
    addToCartAction({
      productId: item.productId,
      variantId: defaultVariant?.id || 'base',
      name: `${item.title} ${defaultVariant ? `(${defaultVariant.variantName})` : ''}`,
      imageUrl: item.primaryImage.imageUrl,
      price: defaultVariant?.price || item.basePrice,
      quantity: 1
    });

    try {
      await fetch(`/api/v1/wishlist/${item.id}`, {
        method: 'DELETE'
      });
      setItems(prev => prev.filter(i => i.id !== item.id));
      setFeedback(`"${item.title}" successfully moved to your Shopping Cart!`);
    } catch (err) {
      console.error('Failed to sync backend removal after cart move:', err);
      setItems(prev => prev.filter(i => i.id !== item.id));
      setFeedback(`Moved "${item.title}" to cart!`);
    } finally {
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4" id="wishlist-loading-spinner">
        <RefreshCw className="w-8 h-8 text-[#FF7A3D] animate-spin" />
        <p className="text-gray-500 font-medium text-xs tracking-wider uppercase font-mono">Loading Saved Configurations...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" id="shop-wishlist-view">
      {/* Toast Alert */}
      <AnimatePresence>
        {feedback && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 bg-[#8B5E3C] text-white text-xs font-semibold py-3 px-5 rounded-xl shadow-lg border border-[#F5E6D3]/20 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#FFF7F0]" />
            <span>{feedback}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header section with back navigation */}
      <div className="space-y-4 mb-10">
        <div className="flex items-center gap-3">
          <Link href="/products" className="inline-flex items-center justify-center p-2 rounded-full border border-[#F5E6D3] bg-white hover:bg-[#FFF7F0] text-gray-500 hover:text-[#FF7A3D] transition-colors shadow-2xs">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <span className="text-xs text-gray-400 font-mono">COSMIC WORKSPACE</span>
        </div>
        <div>
          <h1 className="text-3xl font-poppins font-extrabold text-[#5C3B28] tracking-tight flex items-center gap-2.5">
            <Heart className="w-7 h-7 text-[#FF7A3D] fill-[#FF7A3D]" />
            <span>My Saved Wishlist</span>
          </h1>
          <p className="text-gray-500 text-xs text-[#8C7A6B] max-w-xl mt-1">
            Access, manage, and order your saved CAD modeling filaments, extrusion spools, and custom structural components.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#F5E6D3] rounded-[32px] p-16 text-center max-w-xl mx-auto space-y-6 shadow-xs animate-[fadeIn_0.3s_ease-out]">
          <div className="w-16 h-16 rounded-full bg-[#FFF7F0] text-[#FF7A3D] flex items-center justify-center mx-auto border border-[#F5E6D3]">
            <Heart className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-poppins font-extrabold text-lg text-[#5C3B28]">Your Wishlist is Empty</h3>
            <p className="text-gray-400 text-xs max-w-xs mx-auto leading-relaxed">
              You haven&apos;t added any items to your design file workspace or stock list yet.
            </p>
          </div>
          <Link 
            href="/products"
            className="inline-block px-8 py-3 text-xs font-black text-white bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] rounded-full hover:shadow-md transition-all uppercase tracking-widest font-mono"
          >
            Explore BDFAB Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="shop-wishlist-grid">
          {items.map((item) => (
            <div 
              key={item.id} 
              className="bg-white border border-[#F5E6D3] rounded-[24px] overflow-hidden hover:shadow-lg transition-all flex flex-col h-full group"
              id={`shop-wishlist-card-${item.id}`}
            >
              {/* Product Image Panel */}
              <div className="relative h-48 w-full bg-[#FCF8F5] overflow-hidden">
                <Image
                  src={item.primaryImage.imageUrl}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                
                {/* Category Badge */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-xs text-[10px] font-black text-[#8B5E3C] px-3 py-1 rounded-full border border-[#F5E6D3] shadow-2xs">
                  {item.category.name}
                </div>

                {/* Remove Quick Hover Trigger */}
                <button
                  onClick={() => handleRemove(item.id, item.title)}
                  className="absolute top-4 right-4 p-2 bg-white/95 hover:bg-rose-50 border border-gray-100 shadow-2xs text-gray-400 hover:text-rose-600 rounded-full transition-all duration-200"
                  title="Remove Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Card Body */}
              <div className="p-5 flex flex-col flex-grow justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="font-poppins font-bold text-sm text-[#1C1410] line-clamp-2 leading-tight group-hover:text-[#FF7A3D] transition-colors">
                    <Link href={`/products/${item.slug}`}>{item.title}</Link>
                  </h3>
                  
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-black text-[#8B5E3C] font-mono">
                      ৳{item.basePrice.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-mono font-bold">BDT</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#FFF7F0]">
                  <button
                    onClick={() => handleRemove(item.id, item.title)}
                    className="py-2.5 px-3 border border-gray-200 text-gray-500 hover:bg-gray-50 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1"
                    id={`shop-wishlist-remove-${item.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>

                  <button
                    onClick={() => handleMoveToCart(item)}
                    className="py-2.5 px-3 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-[10px] font-black uppercase tracking-wider rounded-xl hover:shadow-xs transition-all flex items-center justify-center gap-1"
                    id={`shop-wishlist-move-to-cart-${item.id}`}
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-white" />
                    <span>Move to Cart</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
