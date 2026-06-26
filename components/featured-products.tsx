'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShoppingCart, Star, AlertCircle, CheckCircle } from 'lucide-react';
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
    averageRating: 4.8,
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
    averageRating: 4.7,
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
    retry: false, // Don't block development with heavy retries if server is offline
  });

  // Mutator to POST to API cart items and then invalidate query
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
    // 1. Add to local checkout store instantly to ensure full-responsiveness
    addToCartLocal({
      productId: product.id,
      name: product.title,
      price: Number(product.basePrice),
      quantity: 1,
      imageUrl: product.primaryImage?.imageUrl || 'https://picsum.photos/seed/product/400/400',
    });

    setToastMessage(`"${product.title}" added to cart!`);

    // 2. Sync with Backend Cart if authenticated
    if (sessionToken) {
      try {
        await addToCartMutation.mutateAsync(product.id);
      } catch (err) {
        console.warn('Backend cart sync failed, operating in offline-first mode:', err);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="bg-white rounded-2xl p-4 border border-[#F5E6D3] space-y-4 animate-pulse">
            <div className="bg-[#F5E6D3]/50 aspect-square rounded-xl w-full" />
            <div className="h-4 bg-[#F5E6D3]/50 rounded w-1/3" />
            <div className="h-6 bg-[#F5E6D3]/50 rounded w-3/4" />
            <div className="flex justify-between items-center pt-2">
              <div className="h-5 bg-[#F5E6D3]/50 rounded w-1/4" />
              <div className="h-9 bg-[#F5E6D3]/50 rounded-full w-24" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Use API products if available and rich, otherwise gracefully show mock/fallbacks for robust workspace experience
  const productsToRender = (!isError && data && data.length > 0) ? data : FALLBACK_PRODUCTS;

  return (
    <div className="space-y-8" id="featured-products-catalog">
      {/* Dynamic Toast feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center bg-[#2EE6A6] text-white font-semibold text-sm py-3 px-5 rounded-xl shadow-lg border border-white/20 animate-bounce gap-2">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {isError && (
        <div className="bg-[#F5E6D3]/40 border border-[#8B5E3C]/20 rounded-2xl p-4 flex items-start gap-3 max-w-2xl mx-auto mb-6">
          <AlertCircle className="w-5 h-5 text-[#8B5E3C] shrink-0 mt-0.5" />
          <div className="text-xs text-[#5C3B28]">
            <span className="font-bold">Backend Offline Mode:</span> Local database API server (http://localhost:5000) was unreachable. Rendering local premium catalog placeholders. Cart operations are fully functional in local-first storage.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {productsToRender.map((product) => {
          const rating = product.averageRating || 4.5;
          return (
            <div
              key={product.id}
              className="group bg-white rounded-2xl p-4 border border-[#F5E6D3] flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-1.5"
              id={`product-card-${product.id}`}
            >
              <Link href={`/products/${product.slug}`} className="cursor-pointer block flex-grow">
                {/* Product Image Panel */}
                <div className="relative aspect-square rounded-xl overflow-hidden bg-[#FFF7F0] mb-4">
                  <Image
                    src={product.primaryImage?.imageUrl || 'https://picsum.photos/seed/placeholder/400/400'}
                    alt={product.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Material Tag overlay */}
                  {product.material && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#8B5E3C]/90 text-[#FFF7F0] tracking-wider uppercase backdrop-blur-xs">
                      {product.material}
                    </span>
                  )}
                </div>

                {/* Product Info */}
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#FF7A3D] uppercase tracking-wider">
                    {product.category?.name || '3D Print Store'}
                  </div>
                  <h3 className="font-poppins font-bold text-base text-[#5C3B28] line-clamp-2 leading-snug group-hover:text-[#FF7A3D] transition-colors">
                    {product.title}
                  </h3>

                  {/* Rating component */}
                  <div className="flex items-center space-x-1 py-1">
                    <div className="flex text-[#FFB84D]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 fill-current ${
                            star <= Math.round(rating) ? 'text-[#FFB84D]' : 'text-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-gray-500 font-semibold font-sans">{rating}</span>
                  </div>
                </div>
              </Link>

              {/* Pricing Line and Checkout Trigger */}
              <div className="flex items-center justify-between pt-4 mt-2 border-t border-[#FFF7F0]">
                <div className="flex flex-col">
                  {product.comparePrice && (
                    <span className="text-xs text-[#5C3B28]/40 line-through font-sans">
                      {product.comparePrice} BDT
                    </span>
                  )}
                  <span className="text-base font-extrabold text-[#8B5E3C] font-sans">
                    {product.basePrice} BDT
                  </span>
                </div>

                <button
                  onClick={() => handleAddToCart(product)}
                  className="relative p-2.5 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] hover:from-[#FF7A3D] hover:to-[#8B5E3C] text-white rounded-full transition-all duration-300 hover:shadow-md hover:scale-105 active:scale-95 group/btn focus:outline-none"
                  aria-label="Add to cart"
                  id={`add-to-cart-btn-${product.id}`}
                >
                  <ShoppingCart className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
