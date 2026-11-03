'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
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
  Check, 
  RefreshCw,
  Sparkles,
  Tag,
  CheckCircle2,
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
  const [searchQuery, setSearchQuery] = useState('');

  // Filter criteria
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<string>('default');
  const [brands, setBrands] = useState<any[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<string>('all');

  // Success indicator for adding to cart
  const [addedItemName, setAddedItemName] = useState<string | null>(null);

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

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedMaterials([]);
    setMinPrice('');
    setMaxPrice('');
    setSelectedRating(null);
    setSortBy('default');
    setSearchQuery('');
  };

  // Build API query parameters
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedBrand !== 'all') params.append('brandId', selectedBrand);
      if (selectedCategories.length > 0) params.append('category', selectedCategories.join(','));
      if (selectedMaterials.length > 0) params.append('materials', selectedMaterials.join(','));
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (selectedRating !== null) params.append('rating', selectedRating.toString());
      if (sortBy !== 'default') params.append('sort', sortBy);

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
          brandName: item.brand?.name,
          brandSlug: item.brand?.slug,
          sourceProvider: item.sourceProvider,
          sourceAuthor: item.sourceAuthor,
          sourceLicense: item.sourceLicense,
        }));
        setProducts(formatted);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedBrand, selectedCategories, selectedMaterials, minPrice, maxPrice, selectedRating, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Client search filtering
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const q = searchQuery.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.materials.some((m) => m.toLowerCase().includes(q))
    );
  }, [products, searchQuery]);

  const handleQuickAddToCart = (p: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addToCartAction({
      productId: p.id,
      name: p.name,
      imageUrl: p.images[0] || 'https://picsum.photos/seed/bdfab/400/400',
      price: p.price,
      quantity: 1,
      customPrintDetails: {
        material: p.materials[0] || 'Standard',
      },
    });

    setAddedItemName(p.name);
    setTimeout(() => {
      setAddedItemName(null);
    }, 2500);
  };

  const allAvailableMaterials = ['PLA', 'ABS', 'PETG', 'TPU', 'Resin', 'Carbon Fiber', 'Nylon'];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      
      {/* Toast alert on adding to cart */}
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

      {/* Header Banner - Sleek Retro-Modern */}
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
              Engineered 3D filaments, precision components, mechanical hardware, and modular fabrication tooling.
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
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-[var(--text-muted)] hover:text-[#FF7A3D]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>


        {/* TOP BRAND SWITCHER (In-House Brands) */}
        <div className="max-w-7xl mx-auto mt-4 pt-4 border-t border-[var(--border-main)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-pixel font-bold uppercase tracking-wider text-[#FF7A3D]">
              SELECT BRAND LINE:
            </span>
            {selectedBrand !== 'all' && (
              <span className="text-[11px] font-sans text-[var(--text-muted)]">
                Filtering by brand ecosystem
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-2">
            <button
              onClick={() => setSelectedBrand('all')}
              className={`px-4 py-2 text-xs font-pixel uppercase whitespace-nowrap border-3 transition-all cursor-pointer ${
                selectedBrand === 'all'
                  ? 'bg-[#1C1410] text-[#FFB84D] border-[var(--border-main)] shadow-[3px_3px_0px_#FFB84D] translate-x-0.5 translate-y-0.5 font-black'
                  : 'bg-[var(--bg-surface-warm)] text-[var(--text-secondary)] border-[var(--border-main)] hover:border-[#FF7A3D]'
              }`}
            >
              🌐 ALL BRANDS
            </button>
            {brands.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedBrand(b.id)}
                className={`px-4 py-2 text-xs font-pixel uppercase whitespace-nowrap border-3 transition-all cursor-pointer inline-flex items-center gap-2 ${
                  selectedBrand === b.id
                    ? 'bg-[#FF7A3D] text-[#1C1410] border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] translate-x-0.5 translate-y-0.5 font-black'
                    : 'bg-[var(--bg-surface-warm)] text-[var(--text-primary)] border-[var(--border-main)] hover:border-[#FF7A3D]'
                }`}
              >
                <span>{b.slug === 'pet-accessories' ? '🐾' : b.slug === 'hydroponic-towers' ? '🌱' : '⚙️'}</span>
                <span>{b.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category Pill Filters Bar */}
        <div className="max-w-7xl mx-auto mt-4 pt-3 border-t border-[var(--border-soft)] flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
          <button
            onClick={() => setSelectedCategories([])}
            className={`px-3 py-1 text-xs font-bold font-sans whitespace-nowrap border-2 transition-all cursor-pointer ${
              selectedCategories.length === 0
                ? 'bg-[#FF7A3D] text-white border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)]'
                : 'bg-[var(--bg-surface-warm)] text-[var(--text-secondary)] border-[var(--border-soft)] hover:border-[#FF7A3D]'
            }`}
          >
            All Items
          </button>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-3 py-1 text-xs font-bold font-sans whitespace-nowrap border-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#FF7A3D] text-white border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)]'
                    : 'bg-[var(--bg-surface-warm)] text-[var(--text-secondary)] border-[var(--border-soft)] hover:border-[#FF7A3D]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Layout Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* DESKTOP SIDEBAR FILTERS */}
          <aside className="hidden lg:block w-64 shrink-0 space-y-6 bg-[var(--bg-surface)] p-5 border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] sticky top-24">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-soft)]">
              <h3 className="font-pixel font-bold text-xs uppercase text-[var(--text-primary)] flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#FF7A3D]" />
                <span>Filters</span>
              </h3>
              {(selectedCategories.length > 0 || selectedMaterials.length > 0 || minPrice || maxPrice || searchQuery) && (
                <button
                  onClick={clearAllFilters}
                  className="text-[10px] font-bold text-[#FF7A3D] hover:underline cursor-pointer"
                >
                  Reset All
                </button>
              )}
            </div>

            {/* Categories Filter */}
            <div>
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider block mb-2">
                Category
              </span>
              <div className="space-y-1.5">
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
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div>
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider block mb-2">
                Price (BDT)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ৳"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full p-1.5 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#FF7A3D]"
                />
                <input
                  type="number"
                  placeholder="Max ৳"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full p-1.5 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#FF7A3D]"
                />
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
                      className={`px-2 py-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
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
          </aside>

          {/* MAIN PRODUCTS RESULTS AREA */}
          <div className="flex-1 w-full space-y-4">
            
            {/* Top Toolbar: Result Count, Mobile Filters, Sort, View Toggles */}
            <div className="bg-[var(--bg-surface)] p-3 sm:p-4 border-2 border-[var(--border-main)] flex flex-wrap items-center justify-between gap-3 shadow-[2px_2px_0px_var(--shadow-color)]">
              <div className="flex items-center gap-3">
                <button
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
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 transition-colors cursor-pointer ${
                      viewMode === 'grid' ? 'bg-[#FF7A3D] text-white' : 'text-[var(--text-muted)] hover:text-[#FF7A3D]'
                    }`}
                    title="Grid layout"
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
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

            {/* PRODUCT GRID / LIST */}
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
                    Try adjusting your search terms or filter constraints.
                  </p>
                </div>
                <button onClick={clearAllFilters} className="pixel-btn text-xs px-4 py-2">
                  Clear All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              /* GRID VIEW */
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="group bg-[var(--bg-surface)] border-2 border-[var(--border-main)] hover:border-[#FF7A3D] transition-all duration-200 flex flex-col justify-between shadow-[3px_3px_0px_var(--shadow-color)] hover:translate-x-0.5 hover:-translate-y-0.5"
                  >
                    <div>
                      {/* Product Image Frame */}
                      <Link href={`/products/${p.slug}`} className="relative aspect-[4/3] w-full block bg-[var(--bg-surface-warm)] overflow-hidden border-b-2 border-[var(--border-soft)]">
                        <Image
                          src={p.images[0] || 'https://picsum.photos/seed/bdfab/500/400'}
                          alt={p.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {/* Category badge */}
                        <div className="absolute top-2.5 left-2.5 bg-[var(--bg-surface)]/95 text-[10px] font-bold text-[var(--text-primary)] px-2 py-0.5 border border-[var(--border-main)] shadow-xs">
                          {p.categoryName}
                        </div>

                        {/* In Stock Badge */}
                        <div className="absolute top-2.5 right-2.5 bg-emerald-500/90 text-white text-[9px] font-bold px-1.5 py-0.5 shadow-xs flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          <span>In Stock</span>
                        </div>
                      </Link>

                      {/* Card Body */}
                      <div className="p-4 space-y-2">
                        {/* Rating & Materials */}
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1 text-amber-500 font-bold font-mono text-[11px]">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span>{p.rating.toFixed(1)}</span>
                          </div>
                          <span className="text-[10px] font-mono text-[var(--text-muted)] font-bold">
                            {p.materials[0] || 'PLA'}
                          </span>
                        </div>

                        {/* Product Title */}
                        <h3 className="font-bold text-sm text-[var(--text-primary)] group-hover:text-[#FF7A3D] transition-colors line-clamp-2 leading-snug">
                          <Link href={`/products/${p.slug}`}>{p.name}</Link>
                        </h3>

                        {/* Short Description */}
                        <p className="text-xs text-[var(--text-secondary)] font-sans line-clamp-2 leading-relaxed">
                          {p.shortDescription || p.description}
                        </p>
                      </div>
                    </div>

                    {/* Card Footer: Price & Quick Add Button */}
                    <div className="p-4 pt-3 border-t-2 border-[var(--border-soft)] flex items-center justify-between bg-[var(--bg-surface-warm)]/40">
                      <div>
                        <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">Price</span>
                        <span className="text-base font-bold font-mono text-[var(--text-primary)]">
                          ৳ {p.price.toLocaleString()} <span className="text-[10px] font-sans font-normal text-[var(--text-muted)]">BDT</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/products/${p.slug}`}
                          className="p-2 border border-[var(--border-soft)] text-[var(--text-muted)] hover:text-[#FF7A3D] hover:bg-[var(--bg-surface)] transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={(e) => handleQuickAddToCart(p, e)}
                          className="pixel-btn p-2 flex items-center gap-1 text-xs font-bold cursor-pointer"
                          title="Add to Cart"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* LIST VIEW */
              <div className="space-y-4">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="group bg-[var(--bg-surface)] border-2 border-[var(--border-main)] hover:border-[#FF7A3D] transition-all p-4 flex flex-col sm:flex-row gap-5 items-center justify-between shadow-[2px_2px_0px_var(--shadow-color)]"
                  >
                    <Link href={`/products/${p.slug}`} className="relative w-full sm:w-44 aspect-[4/3] bg-[var(--bg-surface-warm)] shrink-0 overflow-hidden border border-[var(--border-soft)]">
                      <Image
                        src={p.images[0] || 'https://picsum.photos/seed/bdfab/500/400'}
                        alt={p.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>

                    <div className="flex-1 space-y-1.5 text-center sm:text-left">
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <span className="text-[10px] font-bold text-[#FF7A3D] uppercase tracking-wider">{p.categoryName}</span>
                        <span className="text-gray-400">•</span>
                        <div className="flex items-center gap-1 text-amber-500 font-bold font-mono text-[11px]">
                          <Star className="w-3 h-3 fill-current" />
                          <span>{p.rating.toFixed(1)}</span>
                        </div>
                      </div>

                      <h3 className="font-bold text-base text-[var(--text-primary)] group-hover:text-[#FF7A3D] transition-colors">
                        <Link href={`/products/${p.slug}`}>{p.name}</Link>
                      </h3>

                      <p className="text-xs text-[var(--text-secondary)] font-sans line-clamp-2 leading-relaxed">
                        {p.shortDescription || p.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-1 pt-1 justify-center sm:justify-start">
                        {p.materials.map((m) => (
                          <span key={m} className="px-1.5 py-0.5 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-[9px] font-mono font-bold text-[var(--text-muted)]">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-[var(--border-soft)] shrink-0">
                      <div className="text-left sm:text-right">
                        <span className="text-[9px] font-bold uppercase text-[var(--text-muted)] block">Price</span>
                        <span className="text-lg font-bold font-mono text-[var(--text-primary)]">
                          ৳ {p.price.toLocaleString()} <span className="text-xs font-sans font-normal text-[var(--text-muted)]">BDT</span>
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
                          onClick={(e) => handleQuickAddToCart(p, e)}
                          className="pixel-btn px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>
      </div>

      {/* MOBILE FILTER MODAL DRAWER */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative ml-auto w-80 max-w-full bg-[var(--bg-surface)] p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-main)]">
                <h3 className="font-pixel font-bold text-sm uppercase text-[var(--text-primary)]">Filter Catalog</h3>
                <button onClick={() => setMobileFilterOpen(false)} className="p-1 text-[var(--text-muted)] hover:text-[#FF7A3D]">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Categories */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block mb-2 text-[var(--text-primary)]">Categories</span>
                <div className="space-y-2">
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

              {/* Price Range */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block mb-2 text-[var(--text-primary)]">Price (BDT)</span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min ৳"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs text-[var(--text-primary)]"
                  />
                  <input
                    type="number"
                    placeholder="Max ৳"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t-2 border-[var(--border-soft)] flex gap-2">
              <button
                onClick={clearAllFilters}
                className="pixel-btn-outline flex-1 py-2 text-xs font-bold"
              >
                Reset
              </button>
              <button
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
