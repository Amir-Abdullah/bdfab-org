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
        <RefreshCw className="w-8 h-8 text-[var(--border-main)] animate-spin" />
        <p className="text-[var(--text-muted)] font-bold text-xs tracking-wider uppercase font-pixel">Syncing Wishlist Database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]" id="my-wishlist-module">
      {/* Toast Alert */}
      <AnimatePresence>
        {feedback && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 pixel-box p-4 bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-bold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{feedback}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pixel-box p-6 bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">SAVED HARDWARE</span>
          <h1 className="text-2xl sm:text-3xl font-pixel font-bold text-[var(--text-primary)] uppercase tracking-wide">
            My Wishlist
          </h1>
          <p className="text-[var(--text-muted)] text-xs font-sans mt-0.5">
            Keep track of high-precision materials and tooling blocks that interest you.
          </p>
        </div>
        <Link 
          href="/products"
          className="pixel-btn text-xs inline-flex items-center gap-2 self-start sm:self-auto min-h-[44px]"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Browse Catalog</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="pixel-box p-16 text-center max-w-xl mx-auto bg-[var(--bg-surface)] space-y-4">
          <Heart className="w-12 h-12 text-rose-500 mx-auto" />
          <h3 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase">Your wishlist is empty</h3>
          <p className="text-[var(--text-muted)] text-xs font-sans max-w-xs mx-auto">
            No custom configurations or manufacturing filaments have been saved yet.
          </p>
          <Link 
            href="/products"
            className="pixel-btn text-xs inline-block min-h-[44px]"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="wishlist-grid">
          {items.map((item) => (
            <div 
              key={item.id} 
              className="pixel-box overflow-hidden bg-[var(--bg-surface)] flex flex-col h-full group"
              id={`wishlist-card-${item.id}`}
            >
              {/* Product Image Panel */}
              <div className="relative h-48 w-full bg-[var(--bg-primary)] overflow-hidden border-b-2 border-[var(--border-main)]">
                <Image
                  src={item.primaryImage?.imageUrl || 'https://picsum.photos/seed/placeholder/400/300'}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                
                {/* Category Badge */}
                <div className="absolute top-3 left-3 pixel-badge pixel-badge-gold">
                  {item.category?.name || 'Raw Material'}
                </div>

                {/* Remove Quick Trigger */}
                <button
                  onClick={() => handleRemove(item.productId, item.title)}
                  className="absolute top-3 right-3 p-2 bg-[var(--bg-surface)] border-2 border-[var(--border-main)] text-[var(--text-muted)] hover:text-rose-500 hover:border-rose-500 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
                  title="Remove Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Card Body */}
              <div className="p-5 flex flex-col flex-grow justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-pixel font-bold text-sm text-[var(--text-primary)] line-clamp-2 uppercase leading-snug group-hover:text-[var(--border-main)] transition-colors">
                    <Link href={`/products/${item.slug}`}>{item.title}</Link>
                  </h3>
                  
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-pixel font-bold text-[var(--border-main)]">
                      ৳{item.basePrice.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-mono">BDT</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border-soft)]">
                  <button
                    onClick={() => handleRemove(item.productId, item.title)}
                    className="p-2.5 bg-[var(--bg-primary)] border border-[var(--border-soft)] hover:border-red-500/40 text-[var(--text-muted)] hover:text-red-500 text-[10px] font-pixel uppercase tracking-wider transition-colors flex items-center justify-center gap-1 min-h-[44px] cursor-pointer"
                    id={`wishlist-remove-${item.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>

                  <button
                    onClick={() => handleMoveToCart(item)}
                    className="pixel-btn text-[10px] flex items-center justify-center gap-1 min-h-[44px] cursor-pointer"
                    id={`wishlist-move-to-cart-${item.id}`}
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>To Cart</span>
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
