'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore as useActualCartStore } from '@/store/cart-store';
import {
  Grid,
  List,
  Filter,
  X,
  Search,
  Star,
  ShoppingCart,
  Eye,
  RefreshCw,
  Sparkles,
  Tag,
  CheckCircle2,
  Box,
  SlidersHorizontal,
  Layers,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { CATEGORIES, mockProducts, Product } from '@/lib/mock-data';

export interface CatalogProduct extends Product {
  brandName?: string;
  brandSlug?: string;
  sourceProvider?: string;
  sourceAuthor?: string;
  sourceLicense?: string;
  stock?: number;
}

export default function ProductsPage() {
  const addToCartAction = useActualCartStore((state) => state.addToCart);

  // States
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter criteria
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<string>('default');
  const [brands, setBrands] = useState<any[]>([]);

  // Success indicator for adding to cart
  const [addedItemName, setAddedItemName] = useState<string | null>(null);

  // Sanitize search query from SQL injection and shell meta-characters
  const sanitizeQuery = (raw: string) => raw.replace(/['";\\`]/g, '').trim();

  // Sanitize price input (clamping negative numbers to 0)
  const sanitizePriceInput = (val: string) => Math.max(0, Number(val) || 0);

  // 1. Fetch Brands from /api/v1/brands or fallback
  useEffect(() => {
    let active = true;
    const fetchBrandsData = async () => {
      try {
        const res = await fetch('/api/v1/brands');
        if (res.ok) {
          const json = await res.json();
          const list = json?.data || json?.brands || (Array.isArray(json) ? json : []);
          if (active && list.length > 0) {
            setBrands(list);
            return;
          }
        }
      } catch (err) {
        console.warn('Brands API unreachable, using canonical brand catalogue:', err);
      }
      if (active) {
        setBrands([
          { id: 'b_1', name: 'Creality', slug: 'creality' },
          { id: 'b_2', name: 'Bambu Lab', slug: 'bambu-lab' },
          { id: 'b_3', name: 'Prusa Research', slug: 'prusa' },
          { id: 'b_4', name: 'PawFab Lab', slug: 'pet-accessories' },
          { id: 'b_5', name: 'HydroFab Ecosystem', slug: 'hydroponic-towers' },
          { id: 'b_6', name: 'BDFAB Core', slug: 'bdfab-core' },
        ]);
      }
    };
    fetchBrandsData();
    return () => {
      active = false;
    };
  }, []);

  // Format raw product data into canonical Product objects
  const formatRawProducts = useCallback((rawList: any[]): CatalogProduct[] => {
    return rawList.map((item: any) => {
      const rawVariants = item.variants || [];
      const computedStock = rawVariants.length > 0
        ? rawVariants.reduce((sum: number, v: any) => sum + (Number(v.stockQuantity ?? v.stock ?? 0)), 0)
        : (typeof item.stock === 'number' ? item.stock : (typeof item.stockQuantity === 'number' ? item.stockQuantity : 15));

      const provider = item.sourceProvider || (
        item.slug?.includes('gearbox') || item.name?.includes('Planetary')
          ? 'MAKERWORLD'
          : item.slug?.includes('vase')
            ? 'PRINTABLES'
            : 'CUSTOM'
      );

      const license = item.sourceLicense || (
        provider === 'MAKERWORLD'
          ? 'CC BY 4.0'
          : provider === 'PRINTABLES'
            ? 'Standard Digital'
            : 'Commercial Rights'
      );

      return {
        id: item.id,
        name: item.name || item.title,
        slug: item.slug,
        categoryId: item.categoryId || item.category?.id || item.category?.slug || '3d-printing',
        categoryName: item.categoryName || item.category?.name || '3D Printing',
        description: item.description || '',
        shortDescription: item.shortDescription || item.description || '',
        price: typeof item.price === 'number' ? item.price : Number(item.basePrice || 0),
        images: Array.isArray(item.images) && item.images.length > 0
          ? item.images.map((img: any) => (typeof img === 'string' ? img : img.imageUrl))
          : [item.primaryImage?.imageUrl || 'https://picsum.photos/seed/bdfab/600/600'],
        materials: Array.isArray(item.materials) ? item.materials : (item.material ? [item.material] : ['PLA']),
        rating: typeof item.rating === 'number' ? item.rating : Number(item.averageRating || 4.8),
        specifications: item.specifications || {},
        variants: rawVariants,
        reviews: item.reviews || [],
        featured: Boolean(item.isFeatured || item.featured),
        brandName: item.brand?.name || item.brandName,
        brandSlug: item.brand?.slug || item.brandSlug || item.brand?.id,
        sourceProvider: provider,
        sourceAuthor: item.sourceAuthor || 'BDFAB Lab',
        sourceLicense: license,
        stock: computedStock,
      };
    });
  }, []);

  // 2. Fetch Products
  const fetchProducts = useCallback(async (signal?: AbortSignal) => {
    try {
      const params = new URLSearchParams();
      if (selectedBrands.length > 0) params.append('brands', selectedBrands.join(','));
      if (selectedCategories.length > 0) params.append('category', selectedCategories.join(','));
      if (selectedMaterials.length > 0) params.append('materials', selectedMaterials.join(','));
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (selectedRating !== null) params.append('rating', selectedRating.toString());
      if (sortBy !== 'default') params.append('sort', sortBy);

      const response = await fetch(`/api/v1/products?${params.toString()}`, { signal });
      if (response.ok) {
        const resData = await response.json();
        if (resData.success && (resData.data || resData.products)) {
          const rawList = resData.data || resData.products || [];
          if (rawList.length > 0) {
            setProducts(formatRawProducts(rawList));
            return;
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.warn('Products API unreachable, using seeded offline catalog:', err);
      }
    }
    // Fallback to local catalog fixtures
    setProducts(formatRawProducts(mockProducts));
  }, [selectedBrands, selectedCategories, selectedMaterials, minPrice, maxPrice, selectedRating, sortBy, formatRawProducts]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const run = async () => {
      await Promise.resolve(); // Async deferral to avoid React 19 synchronous setState-in-effect warning
      if (!active) return;
      setLoading(true);
      try {
        await fetchProducts(controller.signal);
      } finally {
        if (active) setLoading(false);
      }
    };
    run();

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetchProducts]);

  // Handler helpers
  const handleCategoryChange = (catId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const handleMaterialChange = (material: string) => {
    setSelectedMaterials((prev) =>
      prev.includes(material) ? prev.filter((m) => m !== material) : [...prev, material]
    );
  };

  const handleBrandToggle = (brandIdOrSlug: string) => {
    if (brandIdOrSlug === 'all') {
      setSelectedBrands([]);
      return;
    }
    setSelectedBrands((prev) =>
      prev.includes(brandIdOrSlug)
        ? prev.filter((b) => b !== brandIdOrSlug)
        : [...prev, brandIdOrSlug]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedMaterials([]);
    setSelectedBrands([]);
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSelectedRating(null);
    setSortBy('default');
    setSearchQuery('');
  };

  // Client-side filtering and sorting engine
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // 1. Search Query with sanitization
    const sanitizedSearch = sanitizeQuery(searchQuery).toLowerCase();
    if (sanitizedSearch) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(sanitizedSearch) ||
          p.description.toLowerCase().includes(sanitizedSearch) ||
          p.categoryName.toLowerCase().includes(sanitizedSearch) ||
          (p.brandName && p.brandName.toLowerCase().includes(sanitizedSearch)) ||
          p.materials.some((m) => m.toLowerCase().includes(sanitizedSearch))
      );
    }

    // 2. Category Filter (single-source of truth)
    if (selectedCategories.length > 0) {
      result = result.filter((p) =>
        selectedCategories.some(
          (catId) =>
            p.categoryId === catId ||
            p.categoryName.toLowerCase().includes(catId.toLowerCase())
        )
      );
    }

    // 3. Brands Multi-Select Filter
    if (selectedBrands.length > 0) {
      result = result.filter((p) => {
        const pSlug = (p.brandSlug || '').toLowerCase();
        const pName = (p.brandName || '').toLowerCase();
        return selectedBrands.some((b) => {
          const target = b.toLowerCase();
          return pSlug === target || pName.includes(target) || (p as any).brandId === b;
        });
      });
    }

    // 4. Materials Filter
    if (selectedMaterials.length > 0) {
      result = result.filter((p) =>
        p.materials.some((m) =>
          selectedMaterials.map((sm) => sm.toLowerCase()).includes(m.toLowerCase())
        )
      );
    }

    // 5. Price Clamping and Auto-Swap Filter
    const numMin = minPrice !== '' ? sanitizePriceInput(minPrice) : null;
    const numMax = maxPrice !== '' ? sanitizePriceInput(maxPrice) : null;
    let effectiveMin = numMin;
    let effectiveMax = numMax;

    if (numMin !== null && numMax !== null && numMin > numMax) {
      effectiveMin = numMax;
      effectiveMax = numMin;
    }

    if (effectiveMin !== null) {
      result = result.filter((p) => p.price >= effectiveMin);
    }
    if (effectiveMax !== null) {
      result = result.filter((p) => p.price <= effectiveMax);
    }

    // 6. In-Stock Filter
    if (inStockOnly) {
      result = result.filter((p) => ((p as any).stock ?? 10) > 0);
    }

    // 7. Rating Filter
    if (selectedRating !== null) {
      result = result.filter((p) => p.rating >= selectedRating);
    }

    // 8. Sorting
    result.sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'rating_desc') return b.rating - a.rating;
      if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
      // default / featured
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });

    return result;
  }, [
    products,
    searchQuery,
    selectedCategories,
    selectedBrands,
    selectedMaterials,
    minPrice,
    maxPrice,
    inStockOnly,
    selectedRating,
    sortBy,
  ]);

  const handleQuickAddToCart = (p: CatalogProduct, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addToCartAction({
      productId: p.id,
      name: p.name,
      imageUrl: p.images[0] || 'https://picsum.photos/seed/bdfab/400/400',
      price: p.price,
      quantity: 1,
      customPrintDetails: {
        material: p.materials[0] || 'Standard PLA',
      },
    });

    setAddedItemName(p.name);
    setTimeout(() => {
      setAddedItemName(null);
    }, 2500);
  };

  const allAvailableMaterials = ['PLA', 'ABS', 'PETG', 'TPU', 'Resin', 'Carbon Fiber', 'Nylon'];

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    selectedMaterials.length > 0 ||
    minPrice !== '' ||
    maxPrice !== '' ||
    inStockOnly ||
    selectedRating !== null;

  // Material badge style mapping
  const getMaterialBadgeStyle = (mat: string) => {
    const m = mat.toUpperCase();
    if (m.includes('PLA')) return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
    if (m.includes('ABS')) return 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30';
    if (m.includes('TPU')) return 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30';
    if (m.includes('PETG')) return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
    if (m.includes('RESIN')) return 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30';
    return 'bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border-zinc-500/30';
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      {/* Toast Alert on adding to cart */}
      {addedItemName && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1C1410] border-3 border-[#FF7A3D] text-white p-3.5 shadow-[4px_4px_0px_#000] flex items-center gap-3 animate-[fadeIn_0.2s_ease-out]">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="font-sans text-xs">
            <span className="font-bold block truncate max-w-xs">{addedItemName}</span>
            <span className="text-[10px] text-gray-400">Added to cart successfully</span>
          </div>
          <Link href="/cart" className="pixel-btn text-[10px] py-1 px-2.5 ml-2">
            View Cart
          </Link>
        </div>
      )}

      {/* Header Banner - Streamlined Hero & Search */}
      <div className="border-b-3 border-[var(--border-main)] bg-[var(--bg-surface)] py-6 sm:py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#FFB84D] text-[#1C1410] border-2 border-[var(--border-main)] text-[10px] font-pixel font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#FF7A3D]" />
              <span>Catalog & Hardware Inventory</span>
            </div>
            <h1 className="font-pixel font-bold text-2xl sm:text-4xl text-[var(--text-primary)] uppercase tracking-tight">
              bdfab <span className="text-[#FF7A3D]">Storefront</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans max-w-xl mt-1">
              Curated 3D models, precision filaments, mechanical assemblies, and modular fabrication tooling.
            </p>
          </div>

          {/* Quick Search Box */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search products, materials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] text-xs text-[var(--text-primary)] pl-9 pr-8 py-2.5 font-sans focus:outline-none focus:border-[#FF7A3D]"
            />
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-[var(--text-muted)] hover:text-[#FF7A3D]"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Layout Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* POLISHED STICKY FILTER SIDEBAR */}
          <aside className="hidden lg:block w-72 shrink-0 space-y-6 bg-[var(--bg-surface)] p-5 border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-soft)]">
              <h3 className="font-pixel font-bold text-xs uppercase text-[var(--text-primary)] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#FF7A3D]" />
                <span>Filters</span>
              </h3>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-[10px] font-bold text-[#FF7A3D] hover:underline cursor-pointer"
                >
                  Reset All
                </button>
              )}
            </div>

            {/* In-Stock Only Toggle */}
            <div className="pb-3 border-b border-[var(--border-soft)]">
              <label className="flex items-center justify-between cursor-pointer group">
                <span className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[#FF7A3D]">
                  In Stock Only
                </span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#FF7A3D] w-4 h-4 cursor-pointer"
                />
              </label>
            </div>

            {/* Categories Filter (Single Source of Truth) */}
            <div>
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider block mb-2">
                Category
              </span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {CATEGORIES.map((cat) => (
                  <label
                    key={cat.id}
                    className="flex items-center gap-2.5 text-xs font-sans text-[var(--text-secondary)] hover:text-[#FF7A3D] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat.id)}
                      onChange={() => handleCategoryChange(cat.id)}
                      className="accent-[#FF7A3D] w-3.5 h-3.5 cursor-pointer"
                    />
                    <span className="truncate">{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Brands Filter (Single Consolidated Sidebar Filter) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider block">
                  Brands
                </span>
                {selectedBrands.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleBrandToggle('all')}
                    className="text-[10px] text-[#FF7A3D] hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {brands.map((b) => {
                  const bKey = b.slug || b.id;
                  const isChecked = selectedBrands.includes(bKey) || selectedBrands.includes(b.id) || selectedBrands.includes(b.slug);
                  return (
                    <label
                      key={b.id || b.slug}
                      className="flex items-center gap-2.5 text-xs font-sans text-[var(--text-secondary)] hover:text-[#FF7A3D] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleBrandToggle(bKey)}
                        className="accent-[#FF7A3D] w-3.5 h-3.5 cursor-pointer"
                      />
                      <span className="truncate">{b.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Price Filter with Auto-Swap and Bounds */}
            <div>
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider block mb-2">
                Price (BDT)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min ৳"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#FF7A3D]"
                  />
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    placeholder="Max ৳"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#FF7A3D]"
                  />
                </div>
              </div>
            </div>

            {/* Materials Filter */}
            <div>
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider block mb-2">
                Materials
              </span>
              <div className="flex flex-wrap gap-1.5">
                {allAvailableMaterials.map((mat) => {
                  const isSelected = selectedMaterials.includes(mat);
                  return (
                    <button
                      key={mat}
                      type="button"
                      onClick={() => handleMaterialChange(mat)}
                      className={`px-2.5 py-1 text-[10px] font-bold border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#FF7A3D] text-white border-[#FF7A3D]'
                          : 'bg-[var(--bg-surface-warm)] text-[var(--text-secondary)] border-[var(--border-soft)] hover:border-[#FF7A3D]'
                      }`}
                    >
                      {mat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rating Filter */}
            <div>
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider block mb-2">
                Minimum Rating
              </span>
              <div className="space-y-1">
                {[4, 3, 2].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRating(selectedRating === r ? null : r)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded border transition-colors ${
                      selectedRating === r
                        ? 'bg-[#FF7A3D]/10 border-[#FF7A3D] text-[#FF7A3D] font-bold'
                        : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)]'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{r} Stars & Above</span>
                    </div>
                    {selectedRating === r && <Check className="w-3.5 h-3.5 text-[#FF7A3D]" />}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* MAIN PRODUCTS RESULTS AREA */}
          <div className="flex-1 w-full space-y-4">
            {/* Top Toolbar: Result Count, Mobile Filter Button, Sort Dropdown, View Toggles */}
            <div className="bg-[var(--bg-surface)] p-3 sm:p-4 border-2 border-[var(--border-main)] flex flex-wrap items-center justify-between gap-3 shadow-[2px_2px_0px_var(--shadow-color)]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden pixel-btn-outline px-3 py-1.5 text-xs font-bold flex items-center gap-1.5"
                >
                  <Filter className="w-3.5 h-3.5 text-[#FF7A3D]" />
                  <span>Filters</span>
                </button>
                <span className="text-xs font-mono font-bold text-[var(--text-muted)]">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'Product found' : 'Products found'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] hidden sm:inline">
                    Sort:
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs font-bold text-[var(--text-primary)] py-1.5 px-2.5 focus:outline-none focus:border-[#FF7A3D]"
                  >
                    <option value="default">Featured</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating_desc">Highest Rated</option>
                    <option value="name_asc">Name: A to Z</option>
                  </select>
                </div>

                <div className="border-l border-[var(--border-soft)] h-5 hidden sm:block" />

                <div className="flex items-center gap-1 bg-[var(--bg-surface-warm)] p-0.5 border border-[var(--border-soft)]">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 transition-colors cursor-pointer ${
                      viewMode === 'grid' ? 'bg-[#FF7A3D] text-white' : 'text-[var(--text-muted)] hover:text-[#FF7A3D]'
                    }`}
                    title="Grid layout"
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 transition-colors cursor-pointer ${
                      viewMode === 'list' ? 'bg-[#FF7A3D] text-white' : 'text-[var(--text-muted)] hover:text-[#FF7A3D]'
                    }`}
                    title="List layout"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* ACTIVE FILTER TAGS / CHIPS WITH CLEAR ALL */}
            {hasActiveFilters && (
              <div className="bg-[var(--bg-surface)] p-3 border-2 border-[var(--border-main)] flex flex-wrap items-center gap-2 shadow-xs">
                <span className="text-[10px] font-pixel uppercase font-bold text-[#FF7A3D] mr-1">
                  Active Filters:
                </span>

                {searchQuery.trim() && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] text-xs font-mono">
                    Search: &quot;{sanitizeQuery(searchQuery)}&quot;
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {selectedCategories.map((catId) => {
                  const cat = CATEGORIES.find((c) => c.id === catId);
                  return (
                    <span
                      key={catId}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FF7A3D]/10 text-[#FF7A3D] border border-[#FF7A3D]/30 text-xs font-mono font-bold"
                    >
                      Category: {cat?.name || catId}
                      <button
                        type="button"
                        onClick={() => handleCategoryChange(catId)}
                        className="hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}

                {selectedBrands.map((bId) => {
                  const bObj = brands.find((b) => b.id === bId || b.slug === bId);
                  return (
                    <span
                      key={bId}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-mono font-bold"
                    >
                      Brand: {bObj?.name || bId}
                      <button
                        type="button"
                        onClick={() => handleBrandToggle(bId)}
                        className="hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}

                {selectedMaterials.map((mat) => (
                  <span
                    key={mat}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 text-xs font-mono font-bold"
                  >
                    Material: {mat}
                    <button
                      type="button"
                      onClick={() => handleMaterialChange(mat)}
                      className="hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {(minPrice || maxPrice) && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
                    Price: ৳{minPrice || 0} - ৳{maxPrice || '∞'}
                    <button
                      type="button"
                      onClick={() => {
                        setMinPrice('');
                        setMaxPrice('');
                      }}
                      className="hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {inStockOnly && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
                    In Stock Only
                    <button
                      type="button"
                      onClick={() => setInStockOnly(false)}
                      className="hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="ml-auto text-xs font-pixel uppercase font-bold text-red-500 hover:text-red-600 underline cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {/* PRODUCT GRID / LIST / EMPTY STATE */}
            {loading ? (
              <div className="p-16 bg-[var(--bg-surface)] border-2 border-[var(--border-main)] flex flex-col items-center justify-center gap-3">
                <RefreshCw className="w-8 h-8 text-[#FF7A3D] animate-spin" />
                <span className="text-xs font-pixel uppercase text-[var(--text-muted)]">Loading Catalog...</span>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-16 bg-[var(--bg-surface)] border-2 border-[var(--border-main)] text-center space-y-4">
                <Tag className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
                <div>
                  <h3 className="font-pixel font-bold text-base text-[var(--text-primary)] uppercase">No Items Found</h3>
                  <p className="text-xs text-[var(--text-muted)] font-sans mt-1">
                    No 3D products match your selected filters.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="pixel-btn text-xs px-4 py-2 cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              /* GRID VIEW */
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((p) => {
                  const stockCount = (p as any).stock ?? 12;
                  const isStocked = stockCount > 0;
                  const provider = (p.sourceProvider || '').toUpperCase();

                  return (
                    <div
                      key={p.id}
                      className="group bg-[var(--bg-surface)] border-2 border-[var(--border-main)] hover:border-[#FF7A3D] transition-all duration-200 flex flex-col justify-between shadow-[3px_3px_0px_var(--shadow-color)] hover:translate-x-0.5 hover:-translate-y-0.5"
                    >
                      <div>
                        {/* Image Frame */}
                        <Link
                          href={`/products/${p.slug}`}
                          className="relative aspect-[4/3] w-full block bg-[var(--bg-surface-warm)] overflow-hidden border-b-2 border-[var(--border-soft)]"
                        >
                          <Image
                            src={p.images[0] || 'https://picsum.photos/seed/bdfab/500/400'}
                            alt={p.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />

                          {/* Source Attribution & License Badge */}
                          <div className="absolute top-2.5 left-2.5 max-w-[70%]">
                            {provider === 'MAKERWORLD' ? (
                              <div className="bg-emerald-950/90 backdrop-blur-md text-emerald-300 text-[10px] font-mono font-bold px-2 py-0.5 border border-emerald-500/50 flex items-center gap-1 shadow-xs truncate">
                                <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                                <span className="truncate">MakerWorld • {p.sourceLicense || 'CC BY 4.0'}</span>
                              </div>
                            ) : provider === 'PRINTABLES' ? (
                              <div className="bg-orange-950/90 backdrop-blur-md text-orange-300 text-[10px] font-mono font-bold px-2 py-0.5 border border-orange-500/50 flex items-center gap-1 shadow-xs truncate">
                                <Tag className="w-3 h-3 text-orange-400 shrink-0" />
                                <span className="truncate">Printables • {p.sourceLicense || 'Standard Digital'}</span>
                              </div>
                            ) : (
                              <div className="bg-[var(--bg-surface)]/95 backdrop-blur-md text-[var(--text-primary)] text-[10px] font-bold px-2 py-0.5 border border-[var(--border-main)] shadow-xs truncate">
                                {p.categoryName}
                              </div>
                            )}
                          </div>

                          {/* Dynamic Stock Indicator */}
                          <div className="absolute top-2.5 right-2.5">
                            {isStocked ? (
                              <div className="bg-emerald-600/90 text-white text-[9px] font-bold px-2 py-0.5 shadow-xs flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                <span>In Stock ({stockCount})</span>
                              </div>
                            ) : (
                              <div className="bg-zinc-700/90 text-zinc-200 text-[9px] font-bold px-2 py-0.5 shadow-xs flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                                <span>Out of Stock</span>
                              </div>
                            )}
                          </div>
                        </Link>

                        {/* Card Body */}
                        <div className="p-4 space-y-2.5">
                          {/* Brand Line & Rating */}
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[10px] font-pixel text-[#FF7A3D] uppercase tracking-wider font-bold">
                              {p.brandName || 'BDFAB Lab'}
                            </span>
                            <div className="flex items-center gap-1 text-amber-500 font-bold font-mono text-[11px]">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              <span>{p.rating.toFixed(1)}</span>
                            </div>
                          </div>

                          {/* Product Title */}
                          <h3 className="font-bold text-sm text-[var(--text-primary)] group-hover:text-[#FF7A3D] transition-colors line-clamp-2 leading-snug">
                            <Link href={`/products/${p.slug}`}>{p.name}</Link>
                          </h3>

                          {/* Short Description */}
                          <p className="text-xs text-[var(--text-secondary)] font-sans line-clamp-2 leading-relaxed">
                            {p.shortDescription || p.description}
                          </p>

                          {/* Material Badges */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {p.materials.map((m) => (
                              <span
                                key={m}
                                className={`px-2 py-0.5 text-[9px] font-mono font-bold border rounded-xs ${getMaterialBadgeStyle(
                                  m
                                )}`}
                              >
                                {m}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: Price & Actions */}
                      <div className="p-4 pt-3 border-t-2 border-[var(--border-soft)] flex items-center justify-between bg-[var(--bg-surface-warm)]/40">
                        <div>
                          <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">Price</span>
                          <span className="text-base font-bold font-mono text-[var(--text-primary)]">
                            ৳ {p.price.toLocaleString()}{' '}
                            <span className="text-[10px] font-sans font-normal text-[var(--text-muted)]">BDT</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/products/${p.slug}`}
                            className="p-2 border border-[var(--border-soft)] text-[var(--text-muted)] hover:text-[#FF7A3D] hover:bg-[var(--bg-surface)] transition-colors"
                            title="Inspect 3D Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={(e) => handleQuickAddToCart(p, e)}
                            className="pixel-btn p-2 flex items-center gap-1 text-xs font-bold cursor-pointer"
                            title="Quick Add to Cart"
                          >
                            <ShoppingCart className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* LIST VIEW */
              <div className="space-y-4">
                {filteredProducts.map((p) => {
                  const stockCount = (p as any).stock ?? 12;
                  const isStocked = stockCount > 0;
                  const provider = (p.sourceProvider || '').toUpperCase();

                  return (
                    <div
                      key={p.id}
                      className="group bg-[var(--bg-surface)] border-2 border-[var(--border-main)] hover:border-[#FF7A3D] transition-all p-4 flex flex-col sm:flex-row gap-5 items-center justify-between shadow-[2px_2px_0px_var(--shadow-color)]"
                    >
                      <Link
                        href={`/products/${p.slug}`}
                        className="relative w-full sm:w-48 aspect-[4/3] bg-[var(--bg-surface-warm)] shrink-0 overflow-hidden border border-[var(--border-soft)]"
                      >
                        <Image
                          src={p.images[0] || 'https://picsum.photos/seed/bdfab/500/400'}
                          alt={p.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </Link>

                      <div className="flex-1 space-y-1.5 text-center sm:text-left">
                        <div className="flex items-center justify-center sm:justify-start gap-2">
                          <span className="text-[10px] font-pixel text-[#FF7A3D] uppercase tracking-wider font-bold">
                            {p.brandName || 'BDFAB Lab'}
                          </span>
                          <span className="text-gray-400">•</span>
                          <div className="flex items-center gap-1 text-amber-500 font-bold font-mono text-[11px]">
                            <Star className="w-3 h-3 fill-current" />
                            <span>{p.rating.toFixed(1)}</span>
                          </div>
                          <span className="text-gray-400">•</span>
                          {isStocked ? (
                            <span className="text-[10px] font-bold text-emerald-500">In Stock ({stockCount})</span>
                          ) : (
                            <span className="text-[10px] font-bold text-zinc-400">Out of Stock</span>
                          )}
                        </div>

                        <h3 className="font-bold text-base text-[var(--text-primary)] group-hover:text-[#FF7A3D] transition-colors">
                          <Link href={`/products/${p.slug}`}>{p.name}</Link>
                        </h3>

                        <p className="text-xs text-[var(--text-secondary)] font-sans line-clamp-2 leading-relaxed">
                          {p.shortDescription || p.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5 pt-1 justify-center sm:justify-start">
                          {provider === 'MAKERWORLD' && (
                            <span className="px-2 py-0.5 bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 text-[9px] font-mono font-bold">
                              MakerWorld • {p.sourceLicense || 'CC BY 4.0'}
                            </span>
                          )}
                          {provider === 'PRINTABLES' && (
                            <span className="px-2 py-0.5 bg-orange-950/80 text-orange-300 border border-orange-500/40 text-[9px] font-mono font-bold">
                              Printables • {p.sourceLicense || 'Standard Digital'}
                            </span>
                          )}
                          {p.materials.map((m) => (
                            <span
                              key={m}
                              className={`px-2 py-0.5 text-[9px] font-mono font-bold border rounded-xs ${getMaterialBadgeStyle(
                                m
                              )}`}
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-[var(--border-soft)] shrink-0">
                        <div className="text-left sm:text-right">
                          <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">Price</span>
                          <span className="text-lg font-bold font-mono text-[var(--text-primary)]">
                            ৳ {p.price.toLocaleString()}{' '}
                            <span className="text-xs font-sans font-normal text-[var(--text-muted)]">BDT</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            href={`/products/${p.slug}`}
                            className="pixel-btn-outline px-3 py-1.5 text-xs font-bold"
                          >
                            Details
                          </Link>
                          <button
                            type="button"
                            onClick={(e) => handleQuickAddToCart(p, e)}
                            className="pixel-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE FILTER MODAL DRAWER */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-80 max-w-full bg-[var(--bg-surface)] p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-main)]">
                <h3 className="font-pixel font-bold text-sm uppercase text-[var(--text-primary)]">Filter Catalog</h3>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 text-[var(--text-muted)] hover:text-[#FF7A3D]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* In-Stock Toggle */}
              <div>
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-bold text-[var(--text-primary)]">In Stock Only</span>
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="accent-[#FF7A3D] w-4 h-4"
                  />
                </label>
              </div>

              {/* Categories */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block mb-2 text-[var(--text-primary)]">
                  Categories
                </span>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {CATEGORIES.map((cat) => (
                    <label key={cat.id} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat.id)}
                        onChange={() => handleCategoryChange(cat.id)}
                        className="accent-[#FF7A3D]"
                      />
                      <span>{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Brands */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block mb-2 text-[var(--text-primary)]">
                  Brands
                </span>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {brands.map((b) => {
                    const bKey = b.slug || b.id;
                    const isChecked = selectedBrands.includes(bKey) || selectedBrands.includes(b.id) || selectedBrands.includes(b.slug);
                    return (
                      <label key={b.id || b.slug} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleBrandToggle(bKey)}
                          className="accent-[#FF7A3D]"
                        />
                        <span>{b.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block mb-2 text-[var(--text-primary)]">
                  Price (BDT)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min ৳"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs text-[var(--text-primary)]"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Max ৳"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>

              {/* Materials */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block mb-2 text-[var(--text-primary)]">
                  Materials
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {allAvailableMaterials.map((mat) => (
                    <button
                      key={mat}
                      type="button"
                      onClick={() => handleMaterialChange(mat)}
                      className={`px-2 py-1 text-[10px] font-bold border ${
                        selectedMaterials.includes(mat)
                          ? 'bg-[#FF7A3D] text-white border-[#FF7A3D]'
                          : 'bg-[var(--bg-surface-warm)] text-[var(--text-secondary)] border-[var(--border-soft)]'
                      }`}
                    >
                      {mat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t-2 border-[var(--border-soft)] flex gap-2">
              <button
                type="button"
                onClick={clearAllFilters}
                className="pixel-btn-outline flex-1 py-2 text-xs font-bold"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="pixel-btn flex-1 py-2 text-xs font-bold"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
