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
  RefreshCw,
  ExternalLink,
  User,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Scale,
  FileText,
  Award
} from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import { Product, ProductVariant } from '@/lib/mock-data';
import { apiClient } from '@/lib/api-client';

export interface EnrichedLicenseAndAttribution {
  sourceProvider: 'MAKERWORLD' | 'PRINTABLES' | 'CUSTOM' | string;
  sourceModelId: string;
  sourceUrl: string;
  sourceAuthor: {
    name: string;
    handle?: string;
    profileUrl?: string;
    avatarUrl?: string;
  };
  license: {
    spdxId: string;
    shortName: string;
    fullName: string;
    legalDeedUrl: string;
    commercialPermission: 'ALLOWED' | 'RESTRICTED_NC' | 'SUBSCRIPTION_REQUIRED' | 'PROHIBITED';
    remixAllowed: boolean;
    attributionRequired: boolean;
    shareAlikeRequired: boolean;
  };
  badgeColor?: string;
  plainEnglishSummary?: string;
  authorNotes?: string;
  commercialTerms?: {
    subscriptionRequired: boolean;
    platform?: 'PATREON' | 'PRINTABLES_CLUB' | 'MAKERWORLD_MEMBERSHIP' | 'OTHER' | string;
    licenseUrl?: string;
    monthlyFeeUsd?: number;
    monthlyFeeBdt?: number;
    commercialTierName?: string;
  };
  commercialTiers?: Array<{
    platform: string;
    tierName: string;
    monthlyFeeUsd?: number;
    monthlyFeeBdt?: number;
    membershipUrl: string;
    termsSummary: string;
  }>;
  bdfabComplianceStatement?: {
    status: string;
    headline: string;
    bodyText: string;
    requiresWatermarkOrTag: boolean;
    attributionTagText: string;
  };
}

export interface ExtendedProduct extends Product {
  sourceProvider?: string;
  sourceModelId?: string;
  sourceUrl?: string;
  sourceAuthor?: string;
  sourceLicense?: string;
  sourceStats?: any;
  isModelPipeline?: boolean;
}

function getResolvedLicensing(product: ExtendedProduct): EnrichedLicenseAndAttribution {
  if (product.sourceStats?.licensing) {
    const raw = product.sourceStats.licensing;
    return {
      sourceProvider: raw.sourceProvider || product.sourceProvider || 'CUSTOM',
      sourceModelId: String(raw.sourceModelId || product.sourceModelId || product.id),
      sourceUrl: raw.sourceUrl || product.sourceUrl || '',
      sourceAuthor: {
        name: raw.sourceAuthor?.name || product.sourceAuthor || 'Creator',
        handle: raw.sourceAuthor?.handle || '',
        profileUrl: raw.sourceAuthor?.profileUrl || product.sourceUrl || '',
        avatarUrl: raw.sourceAuthor?.avatarUrl || '',
      },
      license: {
        spdxId: raw.license?.spdxId || 'CC-BY-4.0',
        shortName: raw.license?.shortName || product.sourceLicense || 'CC BY 4.0',
        fullName: raw.license?.fullName || 'Creative Commons Attribution 4.0 International',
        legalDeedUrl: raw.license?.legalDeedUrl || 'https://creativecommons.org/licenses/by/4.0/',
        commercialPermission: raw.license?.commercialPermission || 'ALLOWED',
        remixAllowed: raw.license?.remixAllowed ?? true,
        attributionRequired: raw.license?.attributionRequired ?? true,
        shareAlikeRequired: raw.license?.shareAlikeRequired ?? false,
      },
      badgeColor: raw.badgeColor || 'emerald',
      plainEnglishSummary: raw.plainEnglishSummary || 'Standard license terms apply.',
      authorNotes: raw.authorNotes || product.sourceStats?.authorNotes || '',
      commercialTerms: raw.commercialTerms || {
        subscriptionRequired: raw.license?.commercialPermission === 'SUBSCRIPTION_REQUIRED',
        platform: raw.commercialTerms?.platform,
        licenseUrl: raw.commercialTerms?.licenseUrl || product.sourceUrl,
      },
      commercialTiers: raw.commercialTiers || [],
      bdfabComplianceStatement: raw.bdfabComplianceStatement || {
        status: 'ON_DEMAND_SERVICE_ONLY',
        headline: 'Personal On-Demand Additive Manufacturing',
        bodyText: 'This model is fabricated on-demand for the purchasing client as an additive manufacturing service. BDFAB honors designer copyright and attribution.',
        requiresWatermarkOrTag: true,
        attributionTagText: `Designed by ${product.sourceAuthor || 'Creator'}. Fabricated by BDFAB.`,
      }
    };
  }

  const rawLic = product.sourceLicense || 'CC BY-NC 4.0';
  const licUpper = rawLic.toUpperCase();
  const provider = (product.sourceProvider || 'MAKERWORLD').toUpperCase();
  const authorName = product.sourceAuthor || 'Verified 3D Designer';
  const sourceUrl = product.sourceUrl || (provider === 'MAKERWORLD' ? `https://makerworld.com/en/models/${product.sourceModelId || '700000'}` : `https://www.printables.com/model/${product.sourceModelId || '941161'}`);

  let spdxId = 'CC-BY-NC-4.0';
  let shortName = 'CC BY-NC 4.0';
  let fullName = 'Creative Commons Attribution-NonCommercial 4.0 International';
  let deedUrl = 'https://creativecommons.org/licenses/by-nc/4.0/';
  let commPerm: 'ALLOWED' | 'RESTRICTED_NC' | 'SUBSCRIPTION_REQUIRED' | 'PROHIBITED' = 'RESTRICTED_NC';
  let remixAllowed = true;
  let attrRequired = true;
  let saRequired = false;
  let badgeColor = 'amber';
  let summary = 'Personal fabrication permitted. Direct retail resale prohibited unless creator commercial subscription active.';

  if (licUpper.includes('CC0') || licUpper.includes('PUBLIC DOMAIN')) {
    spdxId = 'CC0-1.0';
    shortName = 'CC0 1.0';
    fullName = 'Creative Commons Zero v1.0 Universal';
    deedUrl = 'https://creativecommons.org/publicdomain/zero/1.0/';
    commPerm = 'ALLOWED';
    remixAllowed = true;
    attrRequired = false;
    badgeColor = 'emerald';
    summary = 'Dedicated to the public domain. Free for commercial sales and remixing with no restrictions.';
  } else if (licUpper.includes('NC-SA') || (licUpper.includes('NC') && licUpper.includes('SA'))) {
    spdxId = 'CC-BY-NC-SA-4.0';
    shortName = 'CC BY-NC-SA 4.0';
    fullName = 'Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International';
    deedUrl = 'https://creativecommons.org/licenses/by-nc-sa/4.0/';
    commPerm = 'RESTRICTED_NC';
    remixAllowed = true;
    attrRequired = true;
    saRequired = true;
    badgeColor = 'amber';
    summary = 'Personal fabrication permitted. Direct retail resale prohibited unless commercial subscription active.';
  } else if (licUpper.includes('NC-ND') || (licUpper.includes('NC') && licUpper.includes('ND'))) {
    spdxId = 'CC-BY-NC-ND-4.0';
    shortName = 'CC BY-NC-ND 4.0';
    fullName = 'Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International';
    deedUrl = 'https://creativecommons.org/licenses/by-nc-nd/4.0/';
    commPerm = 'RESTRICTED_NC';
    remixAllowed = false;
    attrRequired = true;
    badgeColor = 'rose';
    summary = 'Strictly non-commercial and unmodified. Manufactured solely upon custom personal order request.';
  } else if (licUpper.includes('SA') || licUpper.includes('SHAREALIKE')) {
    spdxId = 'CC-BY-SA-4.0';
    shortName = 'CC BY-SA 4.0';
    fullName = 'Creative Commons Attribution-ShareAlike 4.0 International';
    deedUrl = 'https://creativecommons.org/licenses/by-sa/4.0/';
    commPerm = 'ALLOWED';
    remixAllowed = true;
    attrRequired = true;
    saRequired = true;
    badgeColor = 'emerald';
    summary = 'Commercial physical sales permitted with attribution. Modifications must be shared under identical license.';
  } else if (licUpper.includes('CC BY') || licUpper.includes('CC-BY') || licUpper.includes('ATTRIBUTION')) {
    spdxId = 'CC-BY-4.0';
    shortName = 'CC BY 4.0';
    fullName = 'Creative Commons Attribution 4.0 International';
    deedUrl = 'https://creativecommons.org/licenses/by/4.0/';
    commPerm = 'ALLOWED';
    remixAllowed = true;
    attrRequired = true;
    badgeColor = 'emerald';
    summary = 'Commercial physical sales permitted. Designer credit must be provided on product listing and packaging.';
  } else if (provider === 'MAKERWORLD' || licUpper.includes('STANDARD DIGITAL')) {
    spdxId = 'LicenseRef-MakerWorld-Standard';
    shortName = 'MW Standard';
    fullName = 'MakerWorld Standard Digital File License';
    deedUrl = 'https://makerworld.com/en/legal/terms-of-service';
    commPerm = 'PROHIBITED';
    remixAllowed = false;
    attrRequired = true;
    badgeColor = 'rose';
    summary = 'Proprietary MakerWorld digital license. Unauthorized commercial retail reproduction strictly prohibited.';
  } else if (provider === 'PRINTABLES') {
    spdxId = 'LicenseRef-Printables-Standard';
    shortName = 'Printables Standard';
    fullName = 'Printables Standard Digital File License';
    deedUrl = 'https://www.printables.com/terms-of-use';
    commPerm = 'PROHIBITED';
    remixAllowed = false;
    attrRequired = true;
    badgeColor = 'rose';
    summary = 'Proprietary Printables creator license. All commercial distribution requires explicit author agreement.';
  }

  return {
    sourceProvider: provider,
    sourceModelId: product.sourceModelId || product.id,
    sourceUrl,
    sourceAuthor: {
      name: authorName,
      handle: authorName.toLowerCase().replace(/[^a-z0-9_]/g, ''),
      profileUrl: sourceUrl,
    },
    license: {
      spdxId,
      shortName,
      fullName,
      legalDeedUrl: deedUrl,
      commercialPermission: commPerm,
      remixAllowed,
      attributionRequired: attrRequired,
      shareAlikeRequired: saRequired,
    },
    badgeColor,
    plainEnglishSummary: summary,
    authorNotes: 'Personal fabrication permitted. To sell physical 3D prints legally, join creator commercial subscription tier.',
    commercialTerms: {
      subscriptionRequired: commPerm !== 'ALLOWED',
      platform: provider === 'MAKERWORLD' ? 'MAKERWORLD_MEMBERSHIP' : 'PRINTABLES_CLUB',
      licenseUrl: sourceUrl,
      monthlyFeeUsd: 10.0,
      monthlyFeeBdt: 1200,
      commercialTierName: 'Commercial Print Tier',
    },
    commercialTiers: [
      {
        platform: provider === 'MAKERWORLD' ? 'MakerWorld Membership' : 'Printables Club',
        tierName: 'Commercial Fabricator Tier',
        monthlyFeeUsd: 10.0,
        monthlyFeeBdt: 1200,
        membershipUrl: sourceUrl,
        termsSummary: 'Permits sale of physical 3D prints on local markets while active member.',
      }
    ],
    bdfabComplianceStatement: {
      status: commPerm === 'ALLOWED' ? 'AUTHORIZED_STORE_PRODUCT' : 'ON_DEMAND_SERVICE_ONLY',
      headline: commPerm === 'ALLOWED' ? 'Commercial Physical Product Authorization' : 'Personal On-Demand Additive Manufacturing',
      bodyText: commPerm === 'ALLOWED'
        ? 'Full commercial physical reproduction and store catalog distribution authorized under creator license.'
        : 'This model is fabricated on-demand specifically for the purchasing client as an additive manufacturing service. BDFAB honors designer intellectual property and ensures creator attribution is preserved.',
      requiresWatermarkOrTag: true,
      attributionTagText: `Designed by ${authorName} via ${provider} (${shortName}). Fabricated with precision by BDFAB.`,
    }
  };
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const addToCartAction = useCartStore((state) => state.addToCart);

  const [product, setProduct] = useState<ExtendedProduct | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interaction States
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews' | 'license'>('description');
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
        const prod: ExtendedProduct = {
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
          sourceProvider: item.sourceProvider || item.sourceStats?.licensing?.sourceProvider || 'MAKERWORLD',
          sourceModelId: item.sourceModelId || item.sourceStats?.licensing?.sourceModelId,
          sourceUrl: item.sourceUrl || item.sourceStats?.licensing?.sourceUrl,
          sourceAuthor: item.sourceAuthor || item.sourceStats?.licensing?.sourceAuthor?.name,
          sourceLicense: item.sourceLicense || item.sourceStats?.licensing?.license?.shortName,
          sourceStats: item.sourceStats,
          isModelPipeline: Boolean(item.isModelPipeline),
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
              <span>bdfab Certified</span>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER SECTION: Interactive Specifications/Description/Reviews Tabs */}
      <div className="mt-10 pixel-box p-6 sm:p-8 bg-[var(--bg-surface)]" id="detail-specifications-tabs">
        {/* Tabs Control Row */}
        <div className="flex flex-wrap gap-2 sm:gap-3 mb-6 pb-4 border-b-2 border-[var(--border-soft)]">
          {(['description', 'specifications', 'reviews', 'license'] as const).map((tab) => (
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
              {tab === 'license' ? (
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2EE6A6]" />
                  <span>License & Attribution</span>
                </span>
              ) : (
                <span>{tab}</span>
              )}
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

          {activeTab === 'license' && product && (() => {
            const licensing = getResolvedLicensing(product);
            const isAllowed = licensing.license.commercialPermission === 'ALLOWED';
            const isSub = licensing.license.commercialPermission === 'SUBSCRIPTION_REQUIRED';
            const isNC = licensing.license.commercialPermission === 'RESTRICTED_NC';

            const badgeBorderColor = isAllowed 
              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' 
              : isSub 
              ? 'border-purple-500 bg-purple-500/10 text-purple-400'
              : isNC
              ? 'border-amber-500 bg-amber-500/10 text-amber-400'
              : 'border-rose-500 bg-rose-500/10 text-rose-400';

            const badgeText = isAllowed
              ? 'Commercial Physical Sales Permitted'
              : isSub
              ? 'Commercial Subscription Required'
              : isNC
              ? 'Personal Fabrication Only (Non-Commercial)'
              : 'Strictly Personal Use - Resale Prohibited';

            return (
              <div className="space-y-6 animate-[fadeIn_0.2s_ease-out]" id="tab-content-license">
                {/* 1. Header & SPDX Deed Card */}
                <div className="p-5 pixel-box bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 text-[11px] font-pixel uppercase font-bold border-2 rounded ${badgeBorderColor}`}>
                        {badgeText}
                      </span>
                      <span className="text-xs font-mono text-[var(--text-muted)]">
                        SPDX: <strong className="text-[var(--text-primary)]">{licensing.license.spdxId}</strong>
                      </span>
                    </div>

                    <a 
                      href={licensing.license.legalDeedUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="pixel-btn-outline text-[11px] py-1 px-3 flex items-center gap-1.5 text-[#FF7A3D]"
                      id="license-deed-link"
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>Legal License Deed</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div>
                    <h3 className="font-pixel font-bold text-base text-[var(--text-primary)] uppercase">
                      {licensing.license.fullName} ({licensing.license.shortName})
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] font-sans mt-1 leading-relaxed">
                      {licensing.plainEnglishSummary}
                    </p>
                  </div>
                </div>

                {/* 2. Designer & Repository Attribution Card */}
                <div className="p-5 pixel-box bg-[var(--bg-surface)] border-2 border-[var(--border-main)] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[var(--border-soft)]">
                    <div className="flex items-center gap-3">
                      {licensing.sourceAuthor.avatarUrl ? (
                        <div className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-[var(--border-main)]">
                          <Image 
                            src={licensing.sourceAuthor.avatarUrl} 
                            alt={licensing.sourceAuthor.name}
                            fill
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] flex items-center justify-center">
                          <User className="w-5 h-5 text-[var(--text-muted)]" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase">
                            {licensing.sourceAuthor.name}
                          </h4>
                          <span className="pixel-badge pixel-badge-mint text-[9px] uppercase font-mono">
                            VERIFIED DESIGNER
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] font-mono">
                          Source Platform: <strong className="text-[#FF7A3D]">{licensing.sourceProvider}</strong> {licensing.sourceModelId ? `• Model #${licensing.sourceModelId}` : ''}
                        </p>
                      </div>
                    </div>

                    {licensing.sourceUrl && (
                      <a 
                        href={licensing.sourceUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="pixel-btn text-xs py-2 px-4 flex items-center justify-center gap-2 text-center"
                        id="license-source-model-btn"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Inspect Original on {licensing.sourceProvider}</span>
                      </a>
                    )}
                  </div>

                  {/* 3. 4-Cell Permission Matrix */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono block">
                      Additive Manufacturing Rights Matrix:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {/* Commercial Sales */}
                      <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] space-y-1">
                        <div className="flex items-center gap-1.5">
                          {isAllowed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <XCircle className="w-4 h-4 text-amber-400" />
                          )}
                          <span className="text-[11px] font-bold uppercase font-pixel text-[var(--text-primary)]">
                            Commercial Sales
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--text-secondary)]">
                          {isAllowed 
                            ? 'Permitted for retail physical reproduction and distribution.' 
                            : isSub 
                            ? 'Permitted with active creator commercial membership.'
                            : 'Personal fabrication service only. No unauthorized retail resale.'}
                        </p>
                      </div>

                      {/* Remixing */}
                      <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] space-y-1">
                        <div className="flex items-center gap-1.5">
                          {licensing.license.remixAllowed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-400" />
                          )}
                          <span className="text-[11px] font-bold uppercase font-pixel text-[var(--text-primary)]">
                            Mesh Remixing
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--text-secondary)]">
                          {licensing.license.remixAllowed 
                            ? 'Remixes, adaptations, and custom mount modifications permitted.' 
                            : 'Unmodified geometry only. Derivative adaptations strictly prohibited.'}
                        </p>
                      </div>

                      {/* Designer Attribution */}
                      <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] space-y-1">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span className="text-[11px] font-bold uppercase font-pixel text-[var(--text-primary)]">
                            Attribution
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--text-secondary)]">
                          {licensing.license.attributionRequired 
                            ? `Mandatory credit to ${licensing.sourceAuthor.name} on product presentation and certification.` 
                            : 'Optional attribution under public domain dedication.'}
                        </p>
                      </div>

                      {/* ShareAlike */}
                      <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] space-y-1">
                        <div className="flex items-center gap-1.5">
                          {licensing.license.shareAlikeRequired ? (
                            <AlertTriangle className="w-4 h-4 text-amber-400" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          )}
                          <span className="text-[11px] font-bold uppercase font-pixel text-[var(--text-primary)]">
                            ShareAlike
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--text-secondary)]">
                          {licensing.license.shareAlikeRequired 
                            ? 'Any derivative works must be distributed under identical CC license.' 
                            : 'No ShareAlike viral licensing obligation.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Author Custom Notes & Remarks */}
                {licensing.authorNotes && (
                  <div className="p-4 bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] space-y-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#FF7A3D]" />
                      <strong className="text-xs font-pixel uppercase text-[var(--text-primary)]">
                        Author Custom Licensing Notes & Remarks
                      </strong>
                    </div>
                    <blockquote className="border-l-3 border-[#FF7A3D] pl-3 py-1 text-xs text-[var(--text-secondary)] italic font-sans leading-relaxed">
                      &quot;{licensing.authorNotes}&quot;
                    </blockquote>
                  </div>
                )}

                {/* 5. Creator Commercial Subscription Tiers (Patreon / Printables Club / MakerWorld) */}
                {(licensing.commercialTerms?.subscriptionRequired || (licensing.commercialTiers && licensing.commercialTiers.length > 0)) && (
                  <div className="p-5 pixel-box bg-[var(--bg-surface-warm)] border-2 border-purple-500/50 space-y-3">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-purple-400" />
                      <h4 className="font-pixel font-bold text-xs uppercase text-[var(--text-primary)]">
                        Creator Commercial Licensing Program
                      </h4>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      The original designer offers an authorized commercial tier for physical reproduction and retail distribution:
                    </p>

                    <div className="space-y-3 pt-1">
                      {(licensing.commercialTiers && licensing.commercialTiers.length > 0 ? licensing.commercialTiers : [
                        {
                          platform: licensing.commercialTerms?.platform || 'Creator Membership',
                          tierName: licensing.commercialTerms?.commercialTierName || 'Commercial Print Tier',
                          monthlyFeeUsd: licensing.commercialTerms?.monthlyFeeUsd || 10.0,
                          monthlyFeeBdt: licensing.commercialTerms?.monthlyFeeBdt || 1200,
                          membershipUrl: licensing.commercialTerms?.licenseUrl || licensing.sourceUrl,
                          termsSummary: 'Permits sale of physical 3D prints on local markets while active member.',
                        }
                      ]).map((tier, tIdx) => (
                        <div key={tIdx} className="p-3 bg-[var(--bg-surface)] border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[var(--text-primary)]">{tier.tierName}</span>
                              <span className="pixel-badge pixel-badge-orange text-[9px] font-mono">{tier.platform}</span>
                            </div>
                            <p className="text-[11px] text-[var(--text-muted)]">{tier.termsSummary}</p>
                            {tier.monthlyFeeUsd && (
                              <p className="text-xs font-mono font-bold text-[#FF7A3D]">
                                ${tier.monthlyFeeUsd}/month {tier.monthlyFeeBdt ? `(≈ ৳${tier.monthlyFeeBdt} BDT/mo)` : ''}
                              </p>
                            )}
                          </div>

                          {tier.membershipUrl && (
                            <a 
                              href={tier.membershipUrl} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="pixel-btn text-xs py-2 px-3 flex items-center justify-center gap-1.5 shrink-0"
                            >
                              <span>Join Commercial Tier</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 6. BDFAB Manufacturing Compliance & Safe Harbor Certification */}
                <div className="p-4 bg-[var(--bg-surface)] border-2 border-[var(--border-main)] space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#2EE6A6]" />
                    <strong className="text-xs font-pixel uppercase text-[var(--text-primary)]">
                      {licensing.bdfabComplianceStatement?.headline || 'BDFAB Manufacturing & Attribution Guarantee'}
                    </strong>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    {licensing.bdfabComplianceStatement?.bodyText}
                  </p>
                  <div className="pt-2 border-t border-[var(--border-soft)] flex items-center gap-2 text-[10px] text-[var(--text-muted)] font-mono">
                    <Check className="w-3.5 h-3.5 text-[#2EE6A6]" />
                    <span>Packaging Attribution Certificate Tag: <em>{licensing.bdfabComplianceStatement?.attributionTagText}</em></span>
                  </div>
                </div>
              </div>
            );
          })()}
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
