'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShoppingCart, AlertCircle, CheckCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import apiClient from '@/lib/api-client';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';

interface Product {
  id: string;
  title: string;
  slug: string;
  basePrice: number;
  comparePrice?: number;
  material?: string;
  averageRating?: number;
  category?: {
    name: string;
  };
  primaryImage?: {
    imageUrl: string;
    altText?: string;
  };
}

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'fallback-1',
    title: 'Precision Mechanical Gear Model',
    slug: 'precision-mechanical-gear',
    basePrice: 450.00,
    comparePrice: 600.00,
    material: 'PLA',
    averageRating: 5.0,
    category: { name: 'Engineering Parts' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/gear/400/400' },
  },
  {
    id: 'fallback-2',
    title: 'Artisan Wood-Infused Desk Organizer',
    slug: 'artisan-wood-desk-organizer',
    basePrice: 1200.00,
    comparePrice: 1500.00,
    material: 'Wood PLA',
    averageRating: 4.9,
    category: { name: 'Home Decor' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/organizer/400/400' },
  },
  {
    id: 'fallback-3',
    title: 'Anatomical Heart STEM Model',
    slug: 'anatomical-heart-model',
    basePrice: 850.00,
    category: { name: 'Educational Models' },
    material: 'PETG / Resin',
    averageRating: 4.8,
    primaryImage: { imageUrl: 'https://picsum.photos/seed/heart/400/400' },
  },
  {
    id: 'fallback-4',
    title: 'Custom Industrial Tooling Jig',
    slug: 'custom-industrial-jig',
    basePrice: 3500.00,
    comparePrice: 4000.00,
    material: 'Nylon',
    averageRating: 5.0,
    category: { name: 'B2B Solutions' },
    primaryImage: { imageUrl: 'https://picsum.photos/seed/jig/400/400' },
  },
];

export default function FeaturedProducts() {
  const queryClient = useQueryClient();
  const sessionToken = useAuthStore((state) => state.sessionToken);
  const addToCartLocal = useCartStore((state) => state.addToCart);
  
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Clear toast automatically
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Fetch featured products from NestJS via TanStack Query
  const { data, isLoading, isError } = useQuery<Product[]>({
    queryKey: ['products', 'featured'],
    queryFn: async () => {
      const res = await apiClient.get('/products/featured');
      return res.data.data;
    },
    retry: false,
  });

  // Mutator to POST to API cart items
  const addToCartMutation = useMutation({
    mutationFn: async (productId: string) => {
      await apiClient.post('/cart/items', {
        productId,
        quantity: 1,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const handleAddToCart = async (product: Product) => {
    addToCartLocal({
      productId: product.id,
      name: product.title,
      price: Number(product.basePrice),
      quantity: 1,
      imageUrl: product.primaryImage?.imageUrl || 'https://picsum.photos/seed/product/400/400',
    });

    setToastMessage(`"${product.title}" added to cart!`);

    if (sessionToken) {
      try {
        await addToCartMutation.mutateAsync(product.id);
      } catch (err) {
        console.warn('Backend cart sync offline mode:', err);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-sans">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="pixel-box p-4 bg-[var(--bg-surface)] space-y-3 animate-pulse">
            <div className="bg-[var(--bg-surface-warm)] aspect-square w-full border-2 border-[var(--border-main)]" />
            <div className="h-4 bg-[var(--bg-surface-warm)] w-1/2" />
            <div className="h-6 bg-[var(--bg-surface-warm)] w-3/4" />
            <div className="flex justify-between items-center pt-2">
              <div className="h-5 bg-[var(--bg-surface-warm)] w-1/3" />
              <div className="h-8 bg-[var(--bg-surface-warm)] w-20" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const productsToRender = (!isError && data && data.length > 0) ? data : FALLBACK_PRODUCTS;

  return (
    <div className="space-y-6 font-sans" id="featured-products-catalog">
      
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center bg-[#FFB84D] text-[#1C1410] font-sans font-bold text-xs py-3 px-4 border-3 border-[var(--border-main)] shadow-[4px_4px_0px_var(--shadow-color)] animate-bounce gap-2">
          <CheckCircle className="w-4 h-4 text-[#1C1410] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {productsToRender.map((product) => {
          const rating = product.averageRating || 4.8;
          return (
            <div
              key={product.id}
              className="pixel-box pixel-box-hover p-4 bg-[var(--bg-surface)] flex flex-col justify-between"
              id={`product-card-${product.id}`}
            >
              <Link href={`/products/${product.slug}`} className="cursor-pointer block flex-grow">
                
                {/* 8-Bit Product Image Frame */}
                <div className="relative aspect-square border-3 border-[var(--border-main)] overflow-hidden bg-[var(--bg-surface-warm)] mb-3">
                  <Image
                    src={product.primaryImage?.imageUrl || 'https://picsum.photos/seed/placeholder/400/400'}
                    alt={product.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-200"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Pixel Material Tag */}
                  {product.material && (
                    <span className="pixel-badge pixel-badge-gold absolute top-2 left-2 font-sans font-extrabold text-[10px]">
                      {product.material}
                    </span>
                  )}
                </div>

                {/* Product Info - Ultra Legible Typography */}
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#FF7A3D] uppercase tracking-wider font-sans">
                    {product.category?.name || '3D PRINT STORE'}
                  </div>
                  <h3 className="font-poppins font-bold text-base text-[var(--text-primary)] line-clamp-2 leading-snug hover:text-[#FF7A3D] transition-colors">
                    {product.title}
                  </h3>

                  {/* Rating Stars */}
                  <div className="flex items-center space-x-1 py-1">
                    <div className="flex text-[#FFB84D] text-xs">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className={i < Math.floor(rating) ? 'text-[#FFB84D]' : 'text-gray-400'}>
                          ★
                        </span>
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-[var(--text-muted)] font-sans">{rating}</span>
                  </div>
                </div>
              </Link>

              {/* Pricing & Add Button */}
              <div className="flex items-center justify-between pt-3 mt-2 border-t-2 border-[var(--border-main)]">
                <div className="flex flex-col">
                  {product.comparePrice && (
                    <span className="text-xs text-gray-400 line-through font-sans">
                      ৳{product.comparePrice} BDT
                    </span>
                  )}
                  <span className="text-base font-extrabold text-[var(--text-primary)] font-sans">
                    ৳{product.basePrice} BDT
                  </span>
                </div>

                <button
                  onClick={() => handleAddToCart(product)}
                  className="pixel-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 font-sans"
                  aria-label="Add to cart"
                  id={`add-to-cart-btn-${product.id}`}
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>+ Add</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
