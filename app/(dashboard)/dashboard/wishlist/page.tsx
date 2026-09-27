'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Heart, 
  ShoppingCart, 
  Trash2, 
  RefreshCw, 
  ChevronRight, 
  ShoppingBag,
  CheckCircle2,
  BookmarkCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/store/cart-store';
import apiClient from '@/lib/api-client';

interface WishlistItem {
  id: string;
  productId: string;
  title: string;
  slug: string;
  basePrice: number;
  category: {
    id?: string;
    name?: string;
    slug?: string;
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

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const addToCartAction = useCartStore((state) => state.addToCart);

  const fetchWishlist = async () => {
    try {
      const res = await apiClient.get('/wishlist');
      if (res.data?.success && Array.isArray(res.data.data)) {
        const mappedItems: WishlistItem[] = res.data.data.map((item: any) => {
          const prod = item.product || item;
          const rawImg = prod.primaryImage?.imageUrl || prod.images?.[0]?.imageUrl || prod.imageUrl || 'https://picsum.photos/seed/placeholder/400/300';
          return {
            id: item.id || prod.id,
            productId: item.productId || prod.id,
            title: prod.title || 'BDFAB Precision Item',
            slug: prod.slug || '',
            basePrice: Number(prod.basePrice || 0),
            category: prod.category || { id: 'cat-1', name: 'Raw Material', slug: 'materials' },
            primaryImage: { imageUrl: rawImg, altText: prod.title },
            variants: prod.variants || []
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
      }
    } catch (err) {
      console.error('Failed to remove from wishlist:', err);
      setItems(prev => prev.filter(item => item.productId !== productId && item.id !== productId));
      setFeedback(`"${title}" removed.`);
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
      imageUrl: item.primaryImage?.imageUrl || 'https://picsum.photos/seed/placeholder/400/300',
      price: defaultVariant?.price || item.basePrice,
      quantity: 1
    });

    try {
      await apiClient.delete(`/wishlist/${item.productId}`);
      setItems(prev => prev.filter(i => i.id !== item.id && i.productId !== item.productId));
      setFeedback(`"${item.title}" was moved directly to your Shopping Cart!`);
    } catch (err) {
      setItems(prev => prev.filter(i => i.id !== item.id && i.productId !== item.productId));
      setFeedback(`Moved "${item.title}" to cart!`);
    } finally {
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-8 h-8 text-[#FF7A3D] animate-spin" />
        <p className="text-gray-500 font-medium text-xs tracking-wider uppercase font-mono">Syncing Wishlist Database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8" id="my-wishlist-module">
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

      <div>
        <h1 className="text-2xl font-poppins font-extrabold text-[#5C3B28] tracking-tight">My Wishlist</h1>
        <p className="text-gray-500 text-xs text-[#8C7A6B]">Keep track of high-precision materials and tooling blocks that interest you.</p>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#F5E6D3] rounded-3xl p-16 text-center max-w-xl mx-auto space-y-5 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto border border-rose-100">
            <Heart className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-poppins font-bold text-base text-[#5C3B28]">Your wishlist is empty</h3>
            <p className="text-gray-400 text-xs max-w-xs mx-auto">No custom configurations or manufacturing filaments have been saved yet.</p>
          </div>
          <Link 
            href="/products"
            className="inline-block px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] rounded-full hover:shadow-md transition-all uppercase tracking-wider font-mono"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="wishlist-grid">
          {items.map((item) => (
            <div 
              key={item.id} 
              className="bg-white border border-[#F5E6D3] rounded-3xl overflow-hidden hover:shadow-md transition-all flex flex-col h-full group"
              id={`wishlist-card-${item.id}`}
            >
              {/* Product Image Panel */}
              <div className="relative h-48 w-full bg-[#FCF8F5] overflow-hidden">
                <Image
                  src={item.primaryImage?.imageUrl || 'https://picsum.photos/seed/placeholder/400/300'}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                
                {/* Category Badge */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-xs text-[10px] font-black text-[#8B5E3C] px-3 py-1 rounded-full border border-[#F5E6D3] shadow-2xs">
                  {item.category?.name || 'Raw Material'}
                </div>

                {/* Remove Quick Hover Trigger */}
                <button
                  onClick={() => handleRemove(item.productId, item.title)}
                  className="absolute top-4 right-4 p-2 bg-white/90 hover:bg-rose-50 border border-gray-100 shadow-2xs text-gray-400 hover:text-rose-600 rounded-full transition-all duration-200"
                  title="Remove Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Card Body */}
              <div className="p-5 flex flex-col flex-grow justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-poppins font-extrabold text-sm text-[#1C1410] line-clamp-2 leading-tight group-hover:text-[#FF7A3D] transition-colors">
                    <Link href={`/products/${item.slug}`}>{item.title}</Link>
                  </h3>
                  
                  <div className="flex items-baseline gap-2">
                    <span className="text-base font-black text-[#8B5E3C] font-mono">
                      ৳{item.basePrice.toLocaleString()}
                    </span>
                    <span className="text-3xs text-gray-400 uppercase tracking-widest font-mono">BDT</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#FFF7F0]">
                  <button
                    onClick={() => handleRemove(item.productId, item.title)}
                    className="py-2 px-3 border border-gray-200 text-gray-500 hover:bg-gray-50 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1"
                    id={`wishlist-remove-${item.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>

                  <button
                    onClick={() => handleMoveToCart(item)}
                    className="py-2 px-3 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-[10px] font-black uppercase tracking-wider rounded-xl hover:shadow-xs transition-all flex items-center justify-center gap-1"
                    id={`wishlist-move-to-cart-${item.id}`}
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
