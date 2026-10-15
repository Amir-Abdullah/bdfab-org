'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCartStore as useActualCartStore } from '@/store/cart-store';
import { 
  Grid, 
  List, 
  Filter, 
  X, 
  SlidersHorizontal,
  ChevronDown, 
  ChevronRight, 
  Star, 
  ShoppingCart, 
  Eye, 
  Check, 
  RefreshCw,
  Sliders
} from 'lucide-react';
import { CATEGORIES, Product } from '@/lib/mock-data';

export default function ProductsPage() {
  const router = useRouter();
  const addToCartAction = useActualCartStore((state) => state.addToCart);

  // States
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filter criteria
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({
    '3d-printing': true,
    'cnc-machining': true,
    'sheet-metal': true,
    'injection-molding': true,
  });
  
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<string>('default');

  // Success indicator for adding to cart
  const [addedItemName, setAddedItemName] = useState<string | null>(null);

  const toggleCategoryExpand = (catId: string) => {
    setExpandedCats(prev => ({ ...prev, [catId]: !prev[catId] }));
  };

  const handleCategoryChange = (catId: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(catId)) {
        return prev.filter(id => id !== catId);
      } else {
        return [...prev, catId];
      }
    });
  };

  const handleMaterialChange = (material: string) => {
    setSelectedMaterials(prev => {
      if (prev.includes(material)) {
        return prev.filter(m => m !== material);
      } else {
        return [...prev, material];
      }
    });
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedMaterials([]);
    setMinPrice('');
    setMaxPrice('');
    setSelectedRating(null);
    setSortBy('default');
  };

  // Build API query parameters
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      if (selectedCategories.length > 0) {
        params.append('category', selectedCategories.join(','));
      }
      
      if (selectedMaterials.length > 0) {
        params.append('materials', selectedMaterials.join(','));
      }
      
      if (minPrice) {
        params.append('minPrice', minPrice);
      }
      
      if (maxPrice) {
        params.append('maxPrice', maxPrice);
      }
      
      if (selectedRating !== null) {
        params.append('rating', selectedRating.toString());
      }
      
      if (sortBy !== 'default') {
        params.append('sort', sortBy);
      }

      const response = await fetch(`/api/v1/products?${params.toString()}`);
      const resData = await response.json();
      
      if (resData.success && (resData.data || resData.products)) {
        const rawList = resData.data || resData.products || [];
        const formatted: Product[] = rawList.map((item: any) => ({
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
          variants: item.variants || [],
          reviews: item.reviews || [],
          featured: Boolean(item.isFeatured || item.featured),
        }));
        setProducts(formatted);
      } else {
        console.error('API responded with error:', resData.error);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategories, selectedMaterials, minPrice, maxPrice, selectedRating, sortBy]);

  // Load products on change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
  }, [fetchProducts]);

  const handleQuickAddToCart = async (p: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Use base variant by default
    const variant = p.variants?.[0];
    
    try {
      await fetch('/api/v1/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: p.id,
          variantId: variant?.id || 'base',
          quantity: 1,
        }),
      });
    } catch (err) {
      console.warn('Backend offline, falling back directly to local client state syncing', err);
    }

    addToCartAction({
      productId: p.id,
      variantId: variant?.id || 'base',
      name: `${p.name} ${variant ? `(${variant.name})` : ''}`,
      imageUrl: p.images[0],
      price: p.price + (variant?.priceDelta || 0),
      quantity: 1
    });

    setAddedItemName(p.name);
    setTimeout(() => setAddedItemName(null), 3000);
  };

  // Materials list
  const materialsList = ['PLA', 'ABS', 'PETG', 'Resin', 'Nylon'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="products-catalog-screen">
      {/* Page Title & Status Alerts */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-pixel text-[var(--text-secondary)]" id="catalog-title">
            Manufacturing Solutions
          </h1>
          <p className="text-sm text-gray-500 font-sans mt-0.5">
            Discover precision-tested materials and modular manufacturing services. We deliver high fidelity products across Bangladesh.
          </p>
        </div>

        {/* Global Cart Confirmation banner */}
        {addedItemName && (
          <div className="bg-[#2EE6A6]/10 border border-[#2EE6A6]/30 text-[#156B4D] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 animate-[fadeIn_0.2s_ease-out] shadow-xs" id="cart-added-alert">
            <Check className="w-4 h-4 text-[#2EE6A6]" />
            <span>Added &quot;{addedItemName}&quot; to your digital cart!</span>
          </div>
        )}
      </div>

      {/* Main Grid: Filters on Left, Product List on Right */}
      <div className="flex gap-8 items-start">
        {/* DESKTOP SIDEBAR FILTERS (280px wide) */}
        <aside className="hidden lg:block w-[280px] shrink-0 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] rounded-none p-6 shadow-[4px_4px_0_var(--shadow-color)] sticky top-24" id="desktop-filters-sidebar">
          <div className="flex items-center justify-between pb-4 border-b-3 border-[var(--border-main)] mb-5">
            <div className="flex items-center gap-2 text-[var(--text-secondary)] font-pixel text-sm uppercase tracking-wide">
              <SlidersHorizontal className="w-4 h-4 text-[var(--accent-orange)]" />
              <span>Catalog Filters</span>
            </div>
            <button 
              onClick={clearAllFilters}
              className="text-xs text-[var(--accent-orange)] hover:text-[var(--text-muted)] font-pixel transition-colors"
              id="desktop-btn-clear-filters"
            >
              Clear All
            </button>
          </div>

          <div className="space-y-6">
            {/* Category Checkbox Tree */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Manufacturing category</h3>
              <div className="space-y-3" id="categories-tree-container">
                {CATEGORIES.filter(c => c.parentId === null).map(parent => {
                  const children = CATEGORIES.filter(c => c.parentId === parent.id);
                  const isExpanded = expandedCats[parent.id];
                  
                  return (
                    <div key={parent.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 hover:text-[var(--accent-orange)] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedCategories.includes(parent.id)}
                            onChange={() => handleCategoryChange(parent.id)}
                            className="rounded border-[var(--border-soft)] text-[var(--accent-orange)] focus:ring-[var(--accent-orange)]/20 w-5 h-5"
                          />
                          <span>{parent.name}</span>
                        </label>
                        {children.length > 0 && (
                          <button 
                            onClick={() => toggleCategoryExpand(parent.id)}
                            className="p-1 text-gray-400 hover:text-gray-600 rounded-md"
                          >
                            <ChevronDown className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                          </button>
                        )}
                      </div>

                      {/* Children (Subcategories) */}
                      {children.length > 0 && isExpanded && (
                        <div className="pl-6 pt-1 pb-1 space-y-2 border-l border-[var(--border-soft)] ml-1.5 animate-[fadeIn_0.15s_ease-out]">
                          {children.map(child => (
                            <label key={child.id} className="flex items-center gap-2 text-xs text-gray-500 hover:text-[var(--accent-orange)] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={selectedCategories.includes(child.id)}
                                onChange={() => handleCategoryChange(child.id)}
                                className="rounded border-[var(--border-soft)] text-[var(--accent-orange)] focus:ring-[var(--accent-orange)]/20 w-5 h-5"
                              />
                              <span>{child.name}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Material Checkboxes */}
            <div className="space-y-2 pt-4 border-t-3 border-[var(--border-main)]">
              <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Materials</h3>
              <div className="grid grid-cols-1 gap-2" id="material-filters-container">
                {materialsList.map(item => (
                  <label key={item} className="flex items-center gap-2.5 text-xs text-gray-600 hover:text-[var(--accent-orange)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedMaterials.includes(item)}
                      onChange={() => handleMaterialChange(item)}
                      className="rounded border-[var(--border-soft)] text-[var(--accent-orange)] focus:ring-[var(--accent-orange)]/20 w-5 h-5"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range inputs */}
            <div className="space-y-2.5 pt-4 border-t-3 border-[var(--border-main)]">
              <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Price (BDT)</h3>
              <div className="flex items-center gap-2" id="price-filters-container">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full text-xs px-2.5 py-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded-lg focus:outline-none focus:border-[var(--accent-orange)] text-[var(--text-primary)] font-sans"
                />
                <span className="text-xs text-gray-400 font-bold">—</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full text-xs px-2.5 py-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded-lg focus:outline-none focus:border-[var(--accent-orange)] text-[var(--text-primary)] font-sans"
                />
              </div>
            </div>

            {/* Rating Stars filter */}
            <div className="space-y-2.5 pt-4 border-t-3 border-[var(--border-main)]">
              <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Minimum Rating</h3>
              <div className="flex items-center gap-1.5" id="rating-stars-container">
                {[1, 2, 3, 4, 5].map((stars) => (
                  <button
                    key={stars}
                    onClick={() => setSelectedRating(selectedRating === stars ? null : stars)}
                    className="p-1 hover:scale-110 transition-transform"
                    type="button"
                    title={`${stars} Stars & Up`}
                  >
                    <Star 
                      className={`w-5 h-5 ${
                        selectedRating !== null && selectedRating >= stars 
                          ? 'fill-[var(--accent-gold)] text-[var(--accent-gold)]' 
                          : 'text-gray-300'
                      }`} 
                    />
                  </button>
                ))}
                {selectedRating !== null && (
                  <span className="text-[10px] text-gray-400 font-bold ml-1">({selectedRating}+)</span>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* PRODUCTS SIDE (Righhand Results Grid) */}
        <div className="flex-grow space-y-6" id="products-lists-container">
          {/* Controls Bar */}
          <div className="bg-[var(--bg-surface)] border-3 border-[var(--border-main)] rounded-none pixel-box p-4 flex flex-wrap gap-4 items-center justify-between shadow-xs">
            {/* Left controls: Result Count and mobile button */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-[var(--text-muted)] rounded-xl text-xs font-bold hover:bg-[var(--border-soft)] transition-colors"
                id="btn-mobile-filters"
              >
                <Filter className="w-5 h-5" />
                <span>Filters</span>
              </button>

              <span className="text-xs text-gray-500 font-bold font-mono">
                {products.length} {products.length === 1 ? 'Product found' : 'Products found'}
              </span>
            </div>

            {/* Right controls: Sorting and View Grid/List toggles */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider hidden sm:inline">Sort By:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs font-bold text-gray-700 py-1.5 px-3 rounded-xl focus:outline-none focus:border-[var(--accent-orange)]"
                  id="catalog-sort-select"
                >
                  <option value="default">Default Match</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating_desc">Top Rated</option>
                  <option value="name_asc">A to Z Name</option>
                </select>
              </div>

              <div className="border-l border-[var(--border-soft)] h-5 hidden sm:block"></div>

              {/* View Layout Toggles */}
              <div className="items-center gap-1 bg-[var(--bg-surface-warm)] p-0.5 rounded-lg border border-[var(--border-soft)] hidden sm:flex">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-[var(--text-muted)] text-[var(--bg-surface)] shadow-xs' : 'text-gray-400 hover:text-gray-600'}`}
                  title="Grid view"
                  id="btn-grid-toggle"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-[var(--text-muted)] text-[var(--bg-surface)] shadow-xs' : 'text-gray-400 hover:text-gray-600'}`}
                  title="List view"
                  id="btn-list-toggle"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filtering Tag Overviews (Handy UX) */}
          {(selectedCategories.length > 0 || selectedMaterials.length > 0 || minPrice || maxPrice || selectedRating) && (
            <div className="flex flex-wrap items-center gap-2" id="filter-tags-summary">
              <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mr-1">Active:</span>
              
              {selectedCategories.map(catId => {
                const catObj = CATEGORIES.find(c => c.id === catId);
                return (
                  <span key={catId} className="inline-flex items-center gap-1 pixel-badge animate-[fadeIn_0.15s_ease-out]">
                    <span>{catObj?.name || catId}</span>
                    <button onClick={() => handleCategoryChange(catId)} className="hover:text-[var(--accent-orange)]">
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                );
              })}

              {selectedMaterials.map(mat => (
                <span key={mat} className="inline-flex items-center gap-1 pixel-badge-orange animate-[fadeIn_0.15s_ease-out]">
                  <span>{mat}</span>
                  <button onClick={() => handleMaterialChange(mat)} className="hover:text-[var(--text-muted)]">
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ))}

              {(minPrice || maxPrice) && (
                <span className="inline-flex items-center gap-1 pixel-badge animate-[fadeIn_0.15s_ease-out]">
                  <span>৳ {minPrice || '0'} - ৳ {maxPrice || '∞'} BDT</span>
                  <button onClick={() => { setMinPrice(''); setMaxPrice(''); }} className="hover:text-[var(--accent-orange)]">
                    <X className="w-4 h-4" />
                  </button>
                </span>
              )}

              {selectedRating && (
                <span className="inline-flex items-center gap-1 pixel-badge animate-[fadeIn_0.15s_ease-out]">
                  <span className="flex items-center gap-0.5">Rating: {selectedRating} <Star className="w-2.5 h-2.5 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />+</span>
                  <button onClick={() => setSelectedRating(null)} className="hover:text-[var(--accent-orange)]">
                    <X className="w-4 h-4" />
                  </button>
                </span>
              )}
            </div>
          )}

          {/* Loader or Products Grid */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] rounded-none pixel-box" id="catalog-loader">
              <RefreshCw className="w-8 h-8 text-[var(--accent-orange)] animate-spin mb-3" />
              <p className="text-sm font-sans text-gray-500 font-medium">Re-syncing BDFAB digital index...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] rounded-none pixel-box space-y-4" id="catalog-empty">
              <div className="w-16 h-16 rounded-full bg-[var(--bg-surface-warm)] flex items-center justify-center mx-auto text-[var(--accent-orange)]">
                <Sliders className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-poppins font-bold text-lg text-[var(--text-secondary)]">No matching products found</h3>
                <p className="text-xs text-gray-500 font-sans max-w-sm mx-auto leading-relaxed">
                  Try adjusting filters or categories to see broader digital fabrication items matching Bangladesh standards.
                </p>
              </div>
              <button
                onClick={clearAllFilters}
                className="pixel-btn text-xs w-full py-3 sm:py-2 transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            /* GRID VIEW */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="products-grid-view">
              {products.map((p) => (
                <div 
                  key={p.id}
                  className="group bg-[var(--bg-surface)] border-3 border-[var(--border-main)] rounded-none pixel-box overflow-hidden hover:shadow-lg hover:border-[var(--accent-orange)]/40 transition-all duration-300 flex flex-col h-full"
                  id={`product-card-${p.id}`}
                >
                  <Link href={`/products/${p.slug}`} className="relative h-48 w-full block bg-gray-50 overflow-hidden">
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    {/* Badge */}
                    <div className="absolute top-3 left-3 bg-[var(--bg-surface)]/90 backdrop-blur-xs text-[10px] font-bold text-[var(--text-muted)] px-2.5 py-1 rounded-full border border-[var(--border-soft)]">
                      {p.categoryName}
                    </div>
                  </Link>

                  <div className="p-5 flex flex-col flex-grow">
                    <div className="flex items-center gap-1 mb-1.5">
                      <Star className="w-5 h-5 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />
                      <span className="text-xs font-bold text-gray-600 font-mono">{p.rating}</span>
                    </div>

                    <h3 className="font-poppins font-bold text-sm text-[var(--text-primary)] line-clamp-1 group-hover:text-[var(--accent-orange)] transition-colors mb-2">
                      <Link href={`/products/${p.slug}`}>{p.name}</Link>
                    </h3>

                    <p className="text-xs text-gray-500 font-sans line-clamp-2 leading-relaxed mb-4 flex-grow">
                      {p.shortDescription}
                    </p>

                    <div className="pt-4 border-t-3 border-[var(--border-main)] flex items-center justify-between mt-auto">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Price</span>
                        <span className="text-base font-bold text-[var(--text-secondary)] font-mono">
                          ৳ {p.price.toLocaleString()} BDT
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <Link
                          href={`/products/${p.slug}`}
                          className="p-2 text-gray-400 hover:text-[var(--accent-orange)] hover:bg-orange-50 rounded-xl border border-[var(--border-soft)] transition-colors"
                          title="View product details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={(e) => handleQuickAddToCart(p, e)}
                          className="pixel-btn p-2 rounded-none flex items-center gap-1.5 text-xs font-bold transition-colors"
                          title="Add unit to digital cart"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* LIST VIEW */
            <div className="space-y-4" id="products-list-view">
              {products.map((p) => (
                <div 
                  key={p.id}
                  className="group bg-[var(--bg-surface)] border-3 border-[var(--border-main)] rounded-none pixel-box overflow-hidden hover:shadow-md hover:border-[var(--accent-orange)]/40 transition-all duration-200 flex flex-col sm:flex-row"
                  id={`product-list-card-${p.id}`}
                >
                  <Link href={`/products/${p.slug}`} className="relative h-48 sm:h-auto sm:w-48 bg-gray-50 overflow-hidden shrink-0">
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </Link>

                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                        {p.categoryName}
                      </span>
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />
                        <span className="text-xs font-bold text-gray-600 font-mono">{p.rating}</span>
                      </div>
                    </div>

                    <h3 className="font-poppins font-bold text-base text-[var(--text-primary)] group-hover:text-[var(--accent-orange)] transition-colors mb-2">
                      <Link href={`/products/${p.slug}`}>{p.name}</Link>
                    </h3>

                    <p className="text-xs text-gray-500 font-sans leading-relaxed mb-4">
                      {p.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 mb-5">
                      {p.materials.map(m => (
                        <span key={m} className="px-2 py-0.5 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-[9px] font-bold rounded-md text-gray-500">
                          {m}
                        </span>
                      ))}
                    </div>

                    <div className="pt-4 border-t-3 border-[var(--border-main)] flex flex-wrap items-end justify-between gap-4 mt-auto">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase-wider block">Local pricing</span>
                        <span className="text-lg font-bold text-[var(--text-secondary)] font-mono">
                          ৳ {p.price.toLocaleString()} BDT
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <Link
                          href={`/products/${p.slug}`}
                          className="pixel-btn-outline text-xs transition-colors flex items-center gap-1.5"
                        >
                          <Eye className="w-5 h-5 text-[var(--accent-orange)]" />
                          <span>View Configurations</span>
                        </Link>
                        <button
                          onClick={(e) => handleQuickAddToCart(p, e)}
                          className="pixel-btn text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <ShoppingCart className="w-5 h-5" />
                          <span>Configure Cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MOBILE INTERACTIVE FILTER DRAWER OVERLAY */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-black/40 backdrop-blur-xs animate-[fadeIn_0.2s_ease-out] transition-transform" id="mobile-filter-drawer">
          <div className="relative w-80 max-w-sm bg-[var(--bg-surface)] border-l-3 border-[var(--border-main)] h-full shadow-2xl p-6 ml-auto flex flex-col justify-between translate-x-0 transition-transform duration-300">
            <div>
              <div className="flex items-center justify-between pb-4 border-b-3 border-[var(--border-main)] mb-5">
                <span className="font-poppins font-bold text-[var(--text-secondary)] text-base">Filters</span>
                <button 
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50"
                  id="btn-close-mobile-filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Filters section */}
              <div className="space-y-6 overflow-y-auto max-h-[75vh] pr-1">
                {/* Checkbox Category Tree */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Categories</h3>
                  <div className="space-y-2">
                    {CATEGORIES.filter(c => c.parentId === null).map(parent => {
                      const children = CATEGORIES.filter(c => c.parentId === parent.id);
                      return (
                        <div key={parent.id} className="space-y-1">
                          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                            <input
                              type="checkbox"
                              checked={selectedCategories.includes(parent.id)}
                              onChange={() => handleCategoryChange(parent.id)}
                              className="rounded border-[var(--border-soft)] text-[var(--accent-orange)] w-5 h-5"
                            />
                            <span>{parent.name}</span>
                          </label>
                          {children.map(child => (
                            <label key={child.id} className="flex items-center gap-2 text-xs text-gray-500 pl-4 py-0.5">
                              <input
                                type="checkbox"
                                checked={selectedCategories.includes(child.id)}
                                onChange={() => handleCategoryChange(child.id)}
                                className="rounded border-[var(--border-soft)] text-[var(--accent-orange)] w-5 h-5"
                              />
                              <span>{child.name}</span>
                            </label>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Materials list */}
                <div className="space-y-2 pt-4 border-t-3 border-[var(--border-main)]">
                  <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Materials</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {materialsList.map(item => (
                      <label key={item} className="flex items-center gap-2.5 text-xs text-gray-600">
                        <input
                          type="checkbox"
                          checked={selectedMaterials.includes(item)}
                          onChange={() => handleMaterialChange(item)}
                          className="rounded border-[var(--border-soft)] text-[var(--accent-orange)] w-5 h-5"
                        />
                        <span>{item}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Pricing inputs */}
                <div className="space-y-2 pt-4 border-t-3 border-[var(--border-main)]">
                  <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Price (BDT)</h3>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full text-xs px-2.5 py-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded-lg text-sm focus:outline-none"
                    />
                    <span className="text-xs text-gray-400 font-bold">—</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full text-xs px-2.5 py-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded-lg text-sm focus:outline-none"
                    />
                  </div>
                </div>

                {/* Star Ratings */}
                <div className="space-y-2.5 pt-4 border-t-3 border-[var(--border-main)]">
                  <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Rating</h3>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((stars) => (
                      <button
                        key={stars}
                        onClick={() => setSelectedRating(selectedRating === stars ? null : stars)}
                        className="p-1"
                        type="button"
                      >
                        <Star 
                          className={`w-5 h-5 ${
                            selectedRating !== null && selectedRating >= stars 
                              ? 'fill-[var(--accent-gold)] text-[var(--accent-gold)]' 
                              : 'text-gray-300'
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom operations */}
            <div className="pt-4 border-t-3 border-[var(--border-main)] flex gap-3">
              <button
                onClick={() => { clearAllFilters(); setMobileFilterOpen(false); }}
                className="w-1/2 pixel-btn-secondary text-xs"
              >
                Reset All
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-1/2 pixel-btn text-xs"
                id="btn-apply-mobile-filters"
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
