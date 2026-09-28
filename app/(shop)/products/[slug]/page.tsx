'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Star, 
  ShoppingCart, 
  Heart, 
  Plus, 
  Minus, 
  ChevronRight, 
  Check, 
  Loader2, 
  MessageSquare, 
  Hammer, 
  ShieldCheck, 
  Truck,
  RefreshCw 
} from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import { Product, ProductVariant } from '@/lib/mock-data';
import { apiClient } from '@/lib/api-client';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const addToCartAction = useCartStore((state) => state.addToCart);

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interaction States
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description');
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [wishlistSuccess, setWishlistSuccess] = useState(false);

  // For review submission mock
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Fetch product data
  const loadProductData = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/v1/products/${encodeURIComponent(slug)}`);
      const resData = await response.json();
      
      if (resData.success && (resData.data || resData.product)) {
        const item = resData.data || resData.product;
        const prod: Product = {
          id: item.id,
          name: item.name || item.title,
          slug: item.slug,
          categoryId: item.categoryId || item.category?.id || '3d-printing',
          categoryName: item.categoryName || item.category?.name || '3D Printing',
          description: item.description || '',
          shortDescription: item.shortDescription || item.description || '',
          price: typeof item.price === 'number' ? item.price : Number(item.basePrice || 0),
          images: Array.isArray(item.images) && item.images.length > 0
            ? item.images.map((img: any) => typeof img === 'string' ? img : img.imageUrl)
            : [item.primaryImage?.imageUrl || 'https://picsum.photos/seed/bdfab/600/600'],
          materials: Array.isArray(item.materials) ? item.materials : (item.material ? [item.material] : ['PLA']),
          rating: typeof item.rating === 'number' ? item.rating : Number(item.averageRating || 5),
          specifications: item.specifications || {},
          variants: (item.variants || []).map((v: any) => ({
            id: v.id,
            name: v.name || v.variantName || 'Standard',
            priceDelta: typeof v.priceDelta === 'number' ? v.priceDelta : Math.max(0, Number(v.price || 0) - Number(item.basePrice || 0)),
            stock: v.stockQuantity || v.stock || 10,
          })),
          reviews: (item.reviews || []).map((r: any) => ({
            id: r.id,
            userName: r.user ? `${r.user.firstName || 'Verified Customer'}` : (r.userName || 'Verified Buyer'),
            rating: r.rating,
            comment: r.comment || r.title || '',
            date: new Date(r.createdAt || Date.now()).toLocaleDateString(),
          })),
          featured: Boolean(item.isFeatured || item.featured),
        };

        setProduct(prod);
        
        // Pick top variant as default
        if (prod.variants && prod.variants.length > 0) {
          setSelectedVariant(prod.variants[0]);
        } else {
          setSelectedVariant(null);
        }

        // Fetch related products of identical category
        const listingResponse = await fetch(`/api/v1/products?category=${encodeURIComponent(prod.categoryId)}`);
        const listingData = await listingResponse.json();
        
        if (listingData.success && (listingData.data || listingData.products)) {
          const rawRelated = listingData.data || listingData.products || [];
          const matching = rawRelated
            .filter((p: any) => p.id !== prod.id)
            .map((p: any) => ({
              id: p.id,
              name: p.name || p.title,
              slug: p.slug,
              categoryId: p.categoryId || p.category?.id || '3d-printing',
              categoryName: p.categoryName || p.category?.name || '3D Printing',
              description: p.description || '',
              shortDescription: p.shortDescription || p.description || '',
              price: typeof p.price === 'number' ? p.price : Number(p.basePrice || 0),
              images: Array.isArray(p.images) && p.images.length > 0
                ? p.images.map((img: any) => typeof img === 'string' ? img : img.imageUrl)
                : [p.primaryImage?.imageUrl || 'https://picsum.photos/seed/bdfab/600/600'],
              materials: Array.isArray(p.materials) ? p.materials : (p.material ? [p.material] : ['PLA']),
              rating: typeof p.rating === 'number' ? p.rating : Number(p.averageRating || 5),
              specifications: p.specifications || {},
              variants: p.variants || [],
              reviews: p.reviews || [],
              featured: Boolean(p.isFeatured || p.featured),
            }));
          setRelatedProducts(matching.slice(0, 4));
        }
      } else {
        setError(resData.error?.message || resData.error || 'The requested product page is unavailable');
      }
    } catch (err) {
      console.error('Error fetching details:', err);
      setError('Connection failure loading technical specifications');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProductData();
  }, [loadProductData]);

  // Adjust Quantity
  const handleQuantityChange = (type: 'inc' | 'dec') => {
    setQuantity(prev => {
      if (type === 'dec') return Math.max(1, prev - 1);
      
      // Keep within stock parameters
      const maxStock = selectedVariant ? selectedVariant.stock : 10;
      return Math.min(maxStock, prev + 1);
    });
  };

  // Add to digital cart
  const handleAddToCart = async () => {
    if (!product) return;

    // Direct synchronization call to mock server
    try {
      await fetch('/api/v1/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          variantId: selectedVariant?.id || 'base',
          quantity,
        }),
      });
    } catch (err) {
      console.warn('Backend offline, falling back directly to local client state syncing', err);
    }

    addToCartAction({
      productId: product.id,
      variantId: selectedVariant?.id || 'base',
      name: `${product.name} ${selectedVariant ? `(${selectedVariant.name})` : ''}`,
      imageUrl: product.images[activeImageIdx] || product.images[0],
      price: product.price + (selectedVariant?.priceDelta || 0),
      quantity,
    });

    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 3000);
  };

  // Add to Wishlist
  const handleAddToWishlist = async () => {
    if (!product) return;

    try {
      await fetch('/api/v1/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
        }),
      });
    } catch (err) {
      console.warn('Backend integration deferred.');
    }

    setWishlistSuccess(true);
    setTimeout(() => setWishlistSuccess(false), 3000);
  };

  // Submit Review to Backend with Optimistic Update
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !product) return;

    setSubmitLoading(true);
    const addedReview = {
      id: `rev-${Date.now()}`,
      rating: newRating,
      comment: newComment,
      userName: 'Verified Buyer',
      date: new Date().toISOString().split('T')[0],
    };

    try {
      await apiClient.post(`/products/${product.id}/reviews`, {
        rating: newRating,
        comment: newComment,
      });
    } catch (err) {
      console.warn('Backend review submission fallback, stored in active view');
    }

    setProduct(prev => {
      if (!prev) return null;
      return {
        ...prev,
        reviews: [addedReview, ...(prev.reviews || [])],
      };
    });

    setNewComment('');
    setNewRating(5);
    setSubmitLoading(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 bg-[#FCF8F5]" id="product-details-loader">
        <RefreshCw className="w-10 h-10 text-[#FF7A3D] animate-spin mb-4" />
        <h3 className="text-sm font-sans text-gray-500 font-bold uppercase tracking-wider">Syncing detailed technical logs...</h3>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4" id="product-details-error">
        <p className="text-[#FF4D6D] font-bold text-lg">{error || 'Product details requested are unreachable'}</p>
        <Link 
          href="/products" 
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8B5E3C] hover:bg-[#FF7A3D] text-white rounded-full text-xs font-bold transition-all"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  // Derived calculations
  const finalQuantityPrice = (product.price + (selectedVariant?.priceDelta || 0)) * quantity;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id={`product-detail-module-${product.id}`}>
      {/* Page Header Alerts */}
      {addedSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-[#156B4D] rounded-2xl text-xs font-bold flex items-center justify-between gap-2 animate-[fadeIn_0.2s_ease-out] shadow-xs" id="detail-alert-added">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-500" />
            <span>Success: {quantity} Spools/Units and configured parameters have been loaded to your cart!</span>
          </div>
          <Link href="/cart" className="text-xs font-extrabold text-[#FF7A3D] hover:underline uppercase tracking-wider">View Cart</Link>
        </div>
      )}

      {wishlistSuccess && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-100 text-[#9E1B32] rounded-2xl text-xs font-bold flex items-center gap-2 animate-[fadeIn_0.2s_ease-out]" id="detail-alert-wishlist">
          <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
          <span>Product design configurations successfully indexed in your private wishlist folder.</span>
        </div>
      )}

      {/* Primary Detail Structure Card */}
      <div className="bg-white border border-[#F2E5D5] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* LEFT COLUMN: Image Gallery Viewport & Thumbnails */}
        <div className="lg:col-span-5 space-y-4" id="detail-gallery">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-gray-50 border border-[#FFF7F0] shadow-2xs">
            <Image
              src={product.images[activeImageIdx] || product.images[0]}
              alt={product.name}
              fill
              className="object-cover"
              priority
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Thumbnails row */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto py-1" id="gallery-thumbnails">
              {product.images.map((img, index) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImageIdx(index)}
                  className={`relative w-16 h-16 rounded-xl overflow-hidden bg-gray-50 shrink-0 border-2 transition-all ${
                    activeImageIdx === index ? 'border-[#FF7A3D] shadow-xs scale-102' : 'border-[#F2E5D5] hover:border-gray-400'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} thumbnail ${index + 1}`}
                    fill
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Interactive Details & Options */}
        <div className="lg:col-span-7 flex flex-col justify-between" id="detail-purchase-options">
          <div className="space-y-5">
            {/* Tag & Rating */}
            <div className="flex items-center justify-between gap-4">
              <span className="px-3 py-1 bg-[#FFF7F0] border border-[#F2E5D5] rounded-full text-[10px] font-bold text-[#8B5E3C] uppercase tracking-widest font-mono">
                {product.categoryName}
              </span>
              <div className="flex items-center gap-1.5 bg-[#FFFDFB] px-2.5 py-1 rounded-lg border border-[#F2E5D5]">
                <Star className="w-4 h-4 fill-[#FBBC05] text-[#FBBC05]" />
                <span className="text-xs font-extrabold text-gray-700 font-mono">{product.rating}</span>
                <span className="text-[10px] text-gray-400 font-medium">({product.reviews.length} reviews)</span>
              </div>
            </div>

            {/* Product Title */}
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-poppins font-bold text-[#5C3B28] leading-tight">
                {product.name}
              </h1>
              <p className="text-xs text-gray-400 font-bold font-mono">ID CODE: BDFAB-{product.id.toUpperCase()}</p>
            </div>

            {/* Sub-Description */}
            <p className="text-xs sm:text-sm text-gray-500 font-sans leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Dynamic Variant Switcher Swatches */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2.5 pt-4 border-t border-[#FFF7F0]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider">Select Variant / Color</span>
                  {selectedVariant && (
                    <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md font-mono">
                      {selectedVariant.stock} left in Dhaka stock
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2.5" id="detail-variant-swatches">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariant(v);
                        setQuantity(1); // safety reset
                      }}
                      className={`px-4 py-2 text-xs font-bold rounded-full transition-all border ${
                        selectedVariant?.id === v.id
                          ? 'border-[#FF7A3D] bg-orange-50 text-[#FF7A3D] shadow-2xs'
                          : 'border-[#F2E5D5] bg-white text-gray-700 hover:border-gray-500'
                      }`}
                    >
                      <span className="block">{v.name}</span>
                      {v.priceDelta > 0 && (
                        <span className="text-[9px] text-[#8B5E3C] font-mono block mt-0.5">
                          (+ ৳{v.priceDelta} BDT)
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stepper & Pricing Section */}
            <div className="p-4 bg-[#FFFDFB] border border-[#F2E5D5] rounded-2xl flex flex-wrap items-center justify-between gap-4 mt-6">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Real-time configuration subtotal</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold font-mono text-[#5C3B28]">
                    ৳ {finalQuantityPrice.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-gray-500 font-sans">BDT</span>
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block text-center">Quantity spool(s)</span>
                <div className="flex items-center bg-white border border-[#F2E5D5] rounded-xl overflow-hidden max-w-[124px]">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange('dec')}
                    className="p-2 text-gray-500 hover:text-red-500 hover:bg-[#FFF7F0] transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="flex-1 w-10 text-center text-xs font-bold text-gray-800 font-mono">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange('inc')}
                    className="p-2 text-gray-500 hover:text-emerald-500 hover:bg-[#FFF7F0] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6 mt-6 border-t border-[#FFF7F0]">
            <button
              onClick={handleAddToCart}
              className="flex-grow py-3 px-6 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] hover:from-[#FF7A3D] hover:to-[#8B5E3C] text-white rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              id="detail-btn-add-to-cart"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Configure Purchase & Add</span>
            </button>
            
            <button
              onClick={handleAddToWishlist}
              className="px-5 py-3 border border-[#F2E5D5] text-gray-600 hover:text-[#FF7A3D] hover:bg-orange-50 rounded-full transition-all flex items-center justify-center gap-1.5"
              id="detail-btn-wishlist"
              title="Add design to private collections"
            >
              <Heart className="w-4 h-4" />
              <span className="sm:hidden lg:inline text-xs font-bold">Wishlist</span>
            </button>
          </div>

          {/* Small service guarantee highlights (UX confidence booster) */}
          <div className="grid grid-cols-3 gap-2 text-center pt-6 mt-6 border-t border-[#FFF7F0] text-[10px] text-gray-400 font-sans">
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-[#FF7A3D]" />
              <span className="font-bold text-gray-600">Pure Grade Quality</span>
              <span>100% Tolerance Checked</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Truck className="w-4 h-4 text-[#FF7A3D]" />
              <span className="font-bold text-gray-600">Dhaka & Nation Express</span>
              <span>24-48 Hours Hub Delivery</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Hammer className="w-4 h-4 text-[#FF7A3D]" />
              <span className="font-bold text-gray-600">Pro Fabricators</span>
              <span>Engineered in Bangladesh</span>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER SECTION: Interactive Specifications/Description/Reviews Tabs */}
      <div className="mt-10 bg-white border border-[#F2E5D5] rounded-3xl p-6 sm:p-8 shadow-xs" id="detail-specifications-tabs">
        {/* Tabs Control Row */}
        <div className="flex border-b border-gray-100 gap-6 mb-6">
          {(['description', 'specifications', 'reviews'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider relative transition-colors ${
                activeTab === tab ? 'text-[#FF7A3D]' : 'text-gray-400 hover:text-gray-600'
              }`}
              id={`tab-btn-${tab}`}
            >
              <span>{tab}</span>
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF7A3D] rounded-full animate-[fadeIn_0.15s_ease-out]"></div>
              )}
            </button>
          ))}
        </div>

        {/* Tab Viewport Contents */}
        <div className="min-h-[160px]">
          {activeTab === 'description' && (
            <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]" id="tab-content-description">
              <h3 className="font-poppins font-bold text-base text-[#5C3B28]">Comprehensive Product Overview</h3>
              <p className="text-xs sm:text-sm text-gray-500 font-sans leading-relaxed max-w-4xl">
                {product.description}
              </p>
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]" id="tab-content-specifications">
              <h3 className="font-poppins font-bold text-base text-[#5C3B28]">Digital Fabrication Limits & Parameters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="flex justify-between py-2 border-b border-[#FFF7F0] text-xs">
                    <span className="font-bold text-[#8B5E3C] uppercase tracking-wider">{key}</span>
                    <span className="text-gray-600 font-semibold font-mono">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-8 animate-[fadeIn_0.2s_ease-out]" id="tab-content-reviews">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Individual list of feedback elements */}
                <div className="lg:col-span-7 space-y-4">
                  <h3 className="font-poppins font-bold text-base text-[#5C3B28]">Customer Reviews ({product.reviews.length})</h3>
                  {product.reviews.length === 0 ? (
                    <p className="text-xs text-gray-400 font-sans italic">No formal reviews submitted yet. Be the first manufacturing partner to review!</p>
                  ) : (
                    <div className="space-y-4">
                      {product.reviews.map((rev) => (
                        <div key={rev.id} className="p-4 bg-[#FFFDFB] border border-[#F2E5D5] rounded-2xl space-y-2">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-xs font-bold text-gray-700">{rev.userName}</span>
                            <span className="text-[10px] text-gray-400 font-mono font-bold">{rev.date}</span>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star 
                                key={star} 
                                className={`w-3.5 h-3.5 ${star <= rev.rating ? 'fill-[#FBBC05] text-[#FBBC05]' : 'text-gray-200'}`} 
                              />
                            ))}
                          </div>

                          <p className="text-xs text-gray-500 font-sans leading-relaxed">
                            {rev.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Feedback panel */}
                <div className="lg:col-span-5 bg-[#FFF7F0]/40 border border-[#F2E5D5] p-5 rounded-3xl space-y-4">
                  <h4 className="font-poppins font-bold text-sm text-[#5C3B28]">Write a partner review</h4>
                  
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-[#8B5E3C] uppercase tracking-wider block">Your Rating</label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((stars) => (
                          <button
                            key={stars}
                            type="button"
                            onClick={() => setNewRating(stars)}
                            className="p-1 hover:scale-110 transition-transform"
                          >
                            <Star className={`w-5 h-5 ${stars <= newRating ? 'fill-[#FBBC05] text-[#FBBC05]' : 'text-gray-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-[#8B5E3C] uppercase tracking-wider block">Review Comments</label>
                      <textarea
                        required
                        rows={3}
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Detail layer adhesion, tolerance consistency, or packaging safety..."
                        className="w-full p-3 bg-white border border-[#F2E5D5] rounded-xl text-xs focus:outline-none focus:border-[#FF7A3D] text-gray-700 font-sans"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitLoading}
                      className="w-full py-2 bg-[#8B5E3C] hover:bg-[#FF7A3D] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                    >
                      {submitLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Filing feedback spool...</span>
                        </>
                      ) : (
                        <>
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Submit Partner Feedback</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>

              </div>
            </div>
          )}
        </div>
      </div>

      {/* RELATED PRODUCTS RECOMMENDATION LIST */}
      {relatedProducts.length > 0 && (
        <div className="mt-16 space-y-6" id="detail-related-accessories">
          <div className="border-b border-[#F2E5D5] pb-4 flex items-center justify-between">
            <h2 className="font-poppins font-bold text-xl text-[#5C3B28]">Related Products</h2>
            <Link 
              href="/products" 
              className="text-xs font-bold text-[#FF7A3D] hover:text-[#8B5E3C] transition-colors flex items-center gap-1"
            >
              <span>Explore all catalog</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <Link 
                key={p.id}
                href={`/products/${p.slug}`}
                className="group bg-white border border-[#F2E5D5] rounded-2xl overflow-hidden hover:shadow-md transition-all duration-200 block"
                id={`related-card-${p.id}`}
              >
                <div className="relative h-40 bg-gray-50 overflow-hidden">
                  <Image
                    src={p.images[0]}
                    alt={p.name}
                    fill
                    className="object-cover group-hover:scale-102 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <span className="text-[9px] font-bold text-[#8B5E3C] uppercase block">{p.categoryName}</span>
                  <h4 className="font-poppins font-bold text-xs text-gray-800 line-clamp-1 group-hover:text-[#FF7A3D] transition-colors">
                    {p.name}
                  </h4>
                  <p className="text-xs font-extrabold text-[#5C3B28] font-mono leading-none pt-1">
                    ৳ {p.price.toLocaleString()} BDT
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
