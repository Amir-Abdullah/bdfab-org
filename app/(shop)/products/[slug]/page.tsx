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
        <div className="mb-6 p-4 bg-emerald-50 border-3 border-emerald-500 text-emerald-800 rounded-none pixel-box-sm text-xs font-bold flex items-center justify-between gap-2 animate-[fadeIn_0.2s_ease-out]" id="detail-alert-added">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Success: {quantity} Spools/Units and configured parameters have been loaded to your cart!</span>
          </div>
          <Link href="/cart" className="text-xs font-extrabold text-[#FF7A3D] hover:underline uppercase tracking-wider">View Cart</Link>
        </div>
      )}

      {wishlistSuccess && (
        <div className="mb-6 p-4 bg-rose-50 border-3 border-rose-500 text-[#9E1B32] rounded-none pixel-box-sm text-xs font-bold flex items-center gap-2 animate-[fadeIn_0.2s_ease-out]" id="detail-alert-wishlist">
          <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
          <span>Product design configurations successfully indexed in your private wishlist folder.</span>
        </div>
      )}

      {/* Primary Detail Structure Card */}
      <div className="pixel-box p-6 sm:p-8 lg:p-10 bg-[var(--bg-surface)] grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
        
        {/* LEFT COLUMN: Image Gallery Viewport & Thumbnails */}
        <div className="lg:col-span-5 space-y-4" id="detail-gallery">
          <div className="relative aspect-square w-full pixel-box-sm overflow-hidden bg-[var(--bg-surface-warm)]">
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
                  className={`relative w-16 h-16 shrink-0 border-3 transition-all ${
                    activeImageIdx === index
                      ? 'border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)] scale-105'
                      : 'border-[var(--border-soft)] opacity-70 hover:opacity-100'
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
              <span className="pixel-badge pixel-badge-gold">
                {product.categoryName}
              </span>
              <div className="flex items-center gap-1.5 pixel-box-sm px-2.5 py-1 bg-[var(--bg-surface-warm)]">
                <Star className="w-4 h-4 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />
                <span className="text-xs font-extrabold text-[var(--text-primary)] font-mono">{product.rating}</span>
                <span className="text-[10px] text-[var(--text-muted)] font-medium">({product.reviews.length} reviews)</span>
              </div>
            </div>

            {/* Product Title */}
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-pixel font-bold text-[var(--text-primary)] leading-tight uppercase">
                {product.name}
              </h1>
              <p className="text-xs text-[var(--text-muted)] font-bold font-mono">ID CODE: BDFAB-{product.id.toUpperCase()}</p>
            </div>

            {/* Sub-Description */}
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Dynamic Variant Switcher Swatches */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2.5 pt-4 border-t-2 border-[var(--border-soft)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Select Variant / Color</span>
                  {selectedVariant && (
                    <span className="pixel-badge pixel-badge-mint text-[10px] font-mono">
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
                      className={`px-4 py-2 text-xs font-bold transition-all ${
                        selectedVariant?.id === v.id
                          ? 'pixel-btn text-xs py-1.5 px-3'
                          : 'pixel-btn-outline text-xs py-1.5 px-3'
                      }`}
                    >
                      <span className="block">{v.name}</span>
                      {v.priceDelta > 0 && (
                        <span className="text-[9px] opacity-80 font-mono block mt-0.5">
                          (+ ৳{v.priceDelta} BDT)
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stepper & Pricing Section */}
            <div className="p-4 bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] flex flex-wrap items-center justify-between gap-4 mt-6">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">Configuration subtotal</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold font-mono text-[var(--text-primary)]">
                    ৳ {finalQuantityPrice.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-[var(--text-muted)] font-sans">BDT</span>
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block text-center">Quantity spool(s)</span>
                <div className="flex items-center bg-[var(--bg-surface)] border-2 border-[var(--border-main)] max-w-[124px]">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange('dec')}
                    className="p-2 text-[var(--text-primary)] hover:text-red-500 hover:bg-[var(--bg-surface-warm)] transition-colors min-h-[40px] min-w-[36px]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="flex-1 w-10 text-center text-xs font-bold text-[var(--text-primary)] font-mono">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange('inc')}
                    className="p-2 text-[var(--text-primary)] hover:text-emerald-500 hover:bg-[var(--bg-surface-warm)] transition-colors min-h-[40px] min-w-[36px]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6 mt-6 border-t-2 border-[var(--border-soft)]">
            <button
              onClick={handleAddToCart}
              className="pixel-btn flex-grow py-3 px-6 text-sm flex items-center justify-center gap-2"
              id="detail-btn-add-to-cart"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Configure Purchase & Add</span>
            </button>
            
            <button
              onClick={handleAddToWishlist}
              className="pixel-btn-outline px-5 py-3 text-xs flex items-center justify-center gap-1.5"
              id="detail-btn-wishlist"
              title="Add design to private collections"
            >
              <Heart className="w-4 h-4" />
              <span className="sm:hidden lg:inline text-xs font-bold">Wishlist</span>
            </button>
          </div>

          {/* Small service guarantee highlights */}
          <div className="grid grid-cols-3 gap-2 text-center pt-6 mt-6 border-t-2 border-[var(--border-soft)] text-[10px] text-[var(--text-muted)] font-sans">
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-[#FF7A3D]" />
              <span className="font-bold text-[var(--text-primary)]">Pure Grade Quality</span>
              <span>100% Tolerance Checked</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Truck className="w-4 h-4 text-[#FF7A3D]" />
              <span className="font-bold text-[var(--text-primary)]">Dhaka Express</span>
              <span>24-48 Hours Delivery</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Hammer className="w-4 h-4 text-[#FF7A3D]" />
              <span className="font-bold text-[var(--text-primary)]">Pro Fabricators</span>
              <span>Made in Bangladesh</span>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER SECTION: Interactive Specifications/Description/Reviews Tabs */}
      <div className="mt-10 pixel-box p-6 sm:p-8 bg-[var(--bg-surface)]" id="detail-specifications-tabs">
        {/* Tabs Control Row */}
        <div className="flex flex-wrap gap-2 sm:gap-3 mb-6 pb-4 border-b-2 border-[var(--border-soft)]">
          {(['description', 'specifications', 'reviews'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`text-xs sm:text-sm font-bold uppercase transition-all min-h-[38px] px-4 py-2 ${
                activeTab === tab
                  ? 'pixel-btn text-xs py-1.5'
                  : 'pixel-btn-outline text-xs py-1.5'
              }`}
              id={`tab-btn-${tab}`}
            >
              <span>{tab}</span>
            </button>
          ))}
        </div>

        {/* Tab Viewport Contents */}
        <div className="min-h-[160px]">
          {activeTab === 'description' && (
            <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]" id="tab-content-description">
              <h3 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase">Comprehensive Product Overview</h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans leading-relaxed max-w-4xl">
                {product.description}
              </p>
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]" id="tab-content-specifications">
              <h3 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase">Digital Fabrication Limits & Parameters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="flex justify-between p-2.5 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs">
                    <span className="font-bold text-[var(--text-muted)] uppercase tracking-wider">{key}</span>
                    <span className="text-[var(--text-primary)] font-semibold font-mono">{value}</span>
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
                  <h3 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase">Customer Reviews ({product.reviews.length})</h3>
                  {product.reviews.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] font-sans italic">No formal reviews submitted yet. Be the first manufacturing partner to review!</p>
                  ) : (
                    <div className="space-y-4">
                      {product.reviews.map((rev) => (
                        <div key={rev.id} className="p-4 pixel-box-sm bg-[var(--bg-surface-warm)] space-y-2">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-xs font-bold text-[var(--text-primary)]">{rev.userName}</span>
                            <span className="text-[10px] text-[var(--text-muted)] font-mono font-bold">{rev.date}</span>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star 
                                key={star} 
                                className={`w-3.5 h-3.5 ${star <= rev.rating ? 'fill-[var(--accent-gold)] text-[var(--accent-gold)]' : 'text-gray-300'}`} 
                              />
                            ))}
                          </div>

                          <p className="text-xs text-[var(--text-secondary)] font-sans leading-relaxed">
                            {rev.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Feedback panel */}
                <div className="lg:col-span-5 pixel-box p-5 bg-[var(--bg-surface-warm)] space-y-4">
                  <h4 className="font-pixel font-bold text-base text-[var(--text-primary)] uppercase">Write a partner review</h4>
                  
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">Your Rating</label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((stars) => (
                          <button
                            key={stars}
                            type="button"
                            onClick={() => setNewRating(stars)}
                            className="p-1 hover:scale-110 transition-transform"
                          >
                            <Star className={`w-5 h-5 ${stars <= newRating ? 'fill-[var(--accent-gold)] text-[var(--accent-gold)]' : 'text-gray-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block">Review Comments</label>
                      <textarea
                        required
                        rows={3}
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Detail layer adhesion, tolerance consistency, or packaging safety..."
                        className="pixel-input w-full text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitLoading}
                      className="pixel-btn text-xs w-full py-2.5 flex items-center justify-center gap-1.5"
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
