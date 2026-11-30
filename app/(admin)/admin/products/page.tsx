'use client';

import { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  UploadCloud, 
  Search, 
  HelpCircle, 
  Info,
  CheckCircle,
  FileImage,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';
import Image from 'next/image';

const MOCK_CATEGORIES = [
  { id: 'cat-1', name: 'Industrial Mechanisms' },
  { id: 'cat-2', name: 'Board Game Accessories' },
  { id: 'cat-3', name: 'Prosthetics & Braces' },
  { id: 'cat-4', name: 'Electronic Casings' },
];

const MOCK_BRANDS = [
  { id: 'br-1', name: 'Creality Bangladesh' },
  { id: 'br-2', name: 'Prusa Dhaka Lab' },
];

const MOCK_PRODUCTS = [
  {
    id: 'prod-101',
    title: 'Custom Drone Landing Gear',
    slug: 'custom-drone-landing-gear',
    description: 'High-strength landing skid manufactured in carbon fiber Nylon.',
    shortDescription: 'Drone chassis accessory.',
    category: 'Industrial Mechanisms',
    categoryId: 'cat-1',
    brand: 'Creality Bangladesh',
    brandId: 'br-1',
    basePrice: 2800,
    comparePrice: 3500,
    sku: 'DRN-GR-01',
    productType: 'MADE TO ORDER',
    material: 'Nylon Carbon',
    dimensions: '180 x 40 x 35 mm',
    weight: '34g',
    isFeatured: true,
    status: 'ACTIVE',
    thumbnail: 'https://picsum.photos/seed/drone/150/150',
    variants: [
      { variantName: 'Matte Cosmic Black', price: 2800, stockQuantity: 50, color: 'Black', size: 'Standard', material: 'Nylon Carbon' }
    ]
  },
  {
    id: 'prod-102',
    title: 'Precision Slit Bracket',
    slug: 'precision-slit-bracket',
    description: 'FDM engineering bracket for structural alignments.',
    shortDescription: 'Industrial mount.',
    category: 'Industrial Mechanisms',
    categoryId: 'cat-1',
    brand: 'Prusa Dhaka Lab',
    brandId: 'br-2',
    basePrice: 1200,
    comparePrice: 1500,
    sku: 'IND-BR-09',
    productType: 'PHYSICAL',
    material: 'PETG Polyester',
    dimensions: '60 x 60 x 50 mm',
    weight: '12g',
    isFeatured: false,
    status: 'DRAFT',
    thumbnail: 'https://picsum.photos/seed/bracket/150/150',
    variants: []
  }
];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Panel slide-over toggler
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Custom modal for delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Success alert states
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Dynamic Form states
  const [formTitle, setFormTitle] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formShortDesc, setFormShortDesc] = useState('');
  const [formCategory, setFormCategory] = useState(MOCK_CATEGORIES[0].id);
  const [formBrand, setFormBrand] = useState(MOCK_BRANDS[0].id);
  const [formBasePrice, setFormBasePrice] = useState(0);
  const [formComparePrice, setFormComparePrice] = useState(0);
  const [formSku, setFormSku] = useState('');
  const [formProductType, setFormProductType] = useState('PHYSICAL');
  const [formMaterial, setFormMaterial] = useState('');
  const [formDimensions, setFormDimensions] = useState('');
  const [formWeight, setFormWeight] = useState('');
  const [formIsFeatured, setFormIsFeatured] = useState(false);
  const [formStatus, setFormStatus] = useState('DRAFT');
  const [formVisibility, setFormVisibility] = useState('PUBLIC');
  const [formSeoTitle, setFormSeoTitle] = useState('');
  const [formSeoDesc, setFormSeoDesc] = useState('');

  // Variants array state
  const [variants, setVariants] = useState<any[]>([]);

  // Local drag images state
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  // Fetch initial arrays in parallel
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [resP, resC, resB] = await Promise.allSettled([
        apiClient.get('/products'),
        apiClient.get('/categories'),
        apiClient.get('/brands'),
      ]);
      if (resP.status === 'fulfilled' && resP.value.data?.success && resP.value.data.data) {
        setProducts(resP.value.data.data);
      } else if (resP.status === 'fulfilled' && Array.isArray(resP.value.data?.data)) {
        setProducts(resP.value.data.data);
      }
      if (resC.status === 'fulfilled' && resC.value.data?.data) {
        setCategories(resC.value.data.data);
      }
      if (resB.status === 'fulfilled' && resB.value.data?.data) {
        setBrands(resB.value.data.data);
      }
    } catch (e) {
      console.log('API endpoints unavailable. Standing by in memory client mode.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      fetchAllData();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // Slug generator trigger on title typing
  const handleTitleChange = (val: string) => {
    setFormTitle(val);
    const slug = val
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '') // remove invalid chars
      .replace(/\s+/g, '-') // collapse whitespace and replace by -
      .replace(/-+/g, '-'); // collapse dashes
    setFormSlug(slug);
    setFormSeoTitle(`${val} - BDFAB Dhaka`);
  };

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        variantName: '',
        price: formBasePrice || 0,
        stockQuantity: 10,
        color: '',
        size: '',
        material: formMaterial || '',
      }
    ]);
  };

  const handleRemoveVariantRow = (idx: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleVariantFieldChange = (idx: number, field: string, value: any) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    );
  };

  // Open Form for creating
  const handleOpenCreatePanel = () => {
    setEditingId(null);
    setFormTitle('');
    setFormSlug('');
    setFormDesc('');
    setFormShortDesc('');
    setFormCategory(categories[0]?.id || '');
    setFormBrand(brands[0]?.id || '');
    setFormBasePrice(0);
    setFormComparePrice(0);
    setFormSku('');
    setFormProductType('PHYSICAL');
    setFormMaterial('');
    setFormDimensions('');
    setFormWeight('');
    setFormIsFeatured(false);
    setFormStatus('DRAFT');
    setFormVisibility('PUBLIC');
    setFormSeoTitle('');
    setFormSeoDesc('');
    setVariants([]);
    setUploadedImages([]);
    setPanelOpen(true);
  };

  // Open Form for editing
  const handleOpenEditPanel = (product: any) => {
    setEditingId(product.id);
    setFormTitle(product.title);
    setFormSlug(product.slug);
    setFormDesc(product.description || '');
    setFormShortDesc(product.shortDescription || '');
    setFormCategory(product.categoryId || product.category || categories[0]?.id || '');
    setFormBrand(product.brandId || product.brand || brands[0]?.id || '');
    setFormBasePrice(product.basePrice || 0);
    setFormComparePrice(product.comparePrice || 0);
    setFormSku(product.sku || '');
    setFormProductType(product.productType || 'PHYSICAL');
    setFormMaterial(product.material || '');
    setFormDimensions(product.dimensions || '');
    setFormWeight(product.weight || '');
    setFormIsFeatured(product.isFeatured || false);
    setFormStatus(product.status || 'DRAFT');
    setFormVisibility(product.visibility || 'PUBLIC');
    setFormSeoTitle(product.seoTitle || `${product.title} - BDFAB Dhaka`);
    setFormSeoDesc(product.seoDescription || '');
    setVariants(product.variants || []);
    setUploadedImages(product.thumbnail ? [product.thumbnail] : []);
    setPanelOpen(true);
  };

  // File Upload State
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setImageFiles(files);
      const previewUrls = files.map((f) => URL.createObjectURL(f));
      setUploadedImages(previewUrls);
    }
  };

  // Submit operations
  const handleFormSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadingImages(true);

    const payload = {
      title: formTitle,
      slug: formSlug,
      description: formDesc,
      shortDescription: formShortDesc,
      categoryId: formCategory,
      brandId: formBrand || undefined,
      basePrice: Number(formBasePrice),
      comparePrice: formComparePrice ? Number(formComparePrice) : undefined,
      sku: formSku || undefined,
      productType: formProductType,
      material: formMaterial,
      dimensions: formDimensions,
      weight: formWeight ? Number(formWeight) : undefined,
      isFeatured: formIsFeatured,
      status: formStatus,
      visibility: formVisibility,
      seoTitle: formSeoTitle,
      seoDescription: formSeoDesc,
    };

    try {
      let savedProductId = editingId;

      if (editingId) {
        // Edit API PATCH
        await apiClient.patch(`/products/${editingId}`, payload);
        setSaveToast('Product updated successfully.');
      } else {
        // Create API POST
        const res = await apiClient.post('/products', payload);
        savedProductId = res.data?.data?.id;
        setSaveToast('Product created successfully.');
      }

      // If we have image files to upload
      if (savedProductId && imageFiles.length > 0) {
        const formData = new FormData();
        imageFiles.forEach((file) => formData.append('images', file));
        try {
          await apiClient.post(`/products/${savedProductId}/images`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        } catch (imgErr) {
          console.warn('Image upload error:', imgErr);
        }
      }

      // Sync Variants
      if (savedProductId && variants.length > 0) {
        for (const v of variants) {
          if (!v.id) {
            // New variant
            try {
              await apiClient.post(`/products/${savedProductId}/variants`, {
                variantName: v.variantName,
                price: Number(v.price),
                comparePrice: v.comparePrice ? Number(v.comparePrice) : undefined,
                stockQuantity: Number(v.stockQuantity) || 0,
                color: v.color || undefined,
                size: v.size || undefined,
                material: v.material || undefined,
                sku: v.sku || undefined,
              });
            } catch (vErr) {
              console.warn('Variant creation error:', vErr);
            }
          }
        }
      }

      fetchAllData();
      setImageFiles([]);
    } catch (err: any) {
      console.warn('Product save error:', err);
      setSaveToast('Product save error: ' + (err?.response?.data?.message || err.message));
    } finally {
      setUploadingImages(false);
      setPanelOpen(false);
      setTimeout(() => setSaveToast(null), 4000);
    }
  };

  // Delete handler
  const handleDeleteConfirm = async () => {
    if (!deleteConfirmId) return;

    try {
      await apiClient.delete(`/products/${deleteConfirmId}`);
      setProducts((prev) => prev.filter((p) => p.id !== deleteConfirmId));
    } catch (err) {
      console.warn('API DELETE failed. Dropping locally in-memory for testing.');
      setProducts((prev) => prev.filter((p) => p.id !== deleteConfirmId));
    }

    setDeleteConfirmId(null);
    setSaveToast('Product removed from index registries.');
    setTimeout(() => setSaveToast(null), 4000);
  };

  const getStatusBadge = (stat?: string) => {
    const status = (stat || 'ACTIVE').toUpperCase();
    let style = '';
    switch (status) {
      case 'ACTIVE':
        style = 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-450';
        break;
      case 'DRAFT':
        style = 'bg-yellow-500/15 border border-yellow-500/30 text-yellow-500';
        break;
      case 'ARCHIVED':
        style = 'bg-red-500/15 border border-red-500/30 text-red-400';
        break;
      default:
        style = 'bg-gray-500/15 border border-gray-500/30 text-gray-400';
    }
    return (
      <span className={`text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-md tracking-wider ${style}`}>
        {status}
      </span>
    );
  };

  // Filter products by searching keys
  const filteredProducts = products.filter((p) => {
    const titleMatch = (p.title || '').toLowerCase().includes(searchQuery.toLowerCase());
    const materialMatch = (p.material || '').toLowerCase().includes(searchQuery.toLowerCase());
    const descMatch = (p.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return titleMatch || materialMatch || descMatch;
  });

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper header action blocks */}
      <div className="pixel-box p-6 bg-[#1C1410] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">CATALOG INVENTORY</span>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-white uppercase tracking-wide">
            Product Catalog
          </h1>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            Admin console • Manage active SKUs and physical product catalog.
          </p>
        </div>

        <button
          onClick={handleOpenCreatePanel}
          className="pixel-btn text-xs inline-flex items-center gap-2 self-start sm:self-auto min-h-[44px] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Product</span>
        </button>
      </div>

      {/* Save Success Alerts Toast */}
      {saveToast && (
        <div className="pixel-box p-4 bg-[#1C1410] text-emerald-400 text-xs font-pixel uppercase flex items-center gap-2">
          <CheckCircle className="w-4.5 h-4.5" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Search Header utilities bar */}
      <div className="flex bg-[#120D0A] border-2 border-[var(--border-soft)] p-3 items-center gap-2 max-w-md">
        <Search className="w-4.5 h-4.5 text-gray-400 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title, SKU, or materials..."
          className="bg-transparent border-none text-xs text-white focus:outline-none w-full placeholder-gray-500 font-sans"
        />
      </div>

      {/* Main Table view */}
      {loading ? (
        <div className="pixel-box p-16 text-center bg-[#1C1410]">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-xs font-pixel text-white uppercase">Indexing product registries...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="pixel-box p-14 text-center bg-[#1C1410] max-w-xl mx-auto space-y-3">
          <Info className="w-12 h-12 text-[#FF7A3D] mx-auto mb-2" />
          <h3 className="font-pixel font-bold text-base text-white uppercase">No products indexed</h3>
          <p className="text-xs text-gray-400 font-sans">Change your searching keys or upload a new engineering component.</p>
        </div>
      ) : (
        <div className="pixel-box overflow-hidden bg-[#1C1410]">
          <div className="overflow-x-auto select-none">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[rgba(255,122,61,0.1)] text-3xs font-extrabold uppercase text-gray-500 tracking-wider">
                  <th className="p-5 text-left">Thumbnail</th>
                  <th className="p-5 text-left">Product Title</th>
                  <th className="p-5 text-left">Category</th>
                  <th className="p-5 text-right">Base Price BDT</th>
                  <th className="p-5 text-center">Catalog Status</th>
                  <th className="p-5 text-center">Visibility</th>
                  <th className="p-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(255,122,61,0.06)] font-sans text-xs">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-white/2 transition-all">
                    <td className="p-5 pb-4">
                      <div className="relative w-11 h-11 rounded-lg bg-[#1C1410] border border-[rgba(255,122,61,0.15)] overflow-hidden shrink-0">
                        <Image
                          src={p.thumbnail || 'https://picsum.photos/seed/def/150/150'}
                          alt={p.title}
                          fill
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </div>
                    </td>
                    <td className="p-5">
                      <span className="block font-bold text-[#FFF7F0]">{p.title}</span>
                      <span className="block text-[10px] font-mono font-semibold text-[#FF7A3D] lowercase mt-0.5">{p.sku || p.slug}</span>
                    </td>
                    <td className="p-5 text-gray-300 font-medium">{p.category || 'Uncategorized'}</td>
                    <td className="p-5 text-right font-mono font-black text-[#FFF7F0]">{p.basePrice?.toFixed(2) || '0.00'}</td>
                    <td className="p-5 text-center">{getStatusBadge(p.status)}</td>
                    <td className="p-5 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        p.visibility === 'B2B_ONLY' ? 'bg-orange-950/60 text-orange-400 border border-orange-500/30' :
                        p.visibility === 'MEMBERS' ? 'bg-indigo-950/60 text-indigo-400 border border-indigo-500/30' :
                        'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                      }`}>
                        {p.visibility || 'PUBLIC'}
                      </span>
                    </td>
                    <td className="p-5">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleOpenEditPanel(p)}
                          className="p-2 text-gray-400 hover:text-[#FF7A3D] hover:bg-white/4 rounded-xl transition-all cursor-pointer"
                          title="Edit product parameters"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(p.id)}
                          className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-950/10 rounded-xl transition-all cursor-pointer"
                          title="Erase registry product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RIGHT SIDE PANEL SLIDE-OVER (FULL SCREEN RIGHT SIDE) */}
      <AnimatePresence>
        {panelOpen && (
          <>
            {/* Backdrop Lock overlay */}
            <div
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-xs"
              onClick={() => setPanelOpen(false)}
            />

            {/* Panel slider container */}
            <div className="fixed top-0 bottom-0 right-0 w-full sm:max-w-2xl bg-[#2A1F1A] border-l border-[rgba(255,122,61,0.25)] shadow-2xl z-55 flex flex-col justify-between overflow-y-auto">
              
              {/* Form head */}
              <div className="p-6 border-b border-[rgba(255,122,61,0.15)] flex justify-between items-center bg-[#1C1410]/50">
                <div>
                  <h3 className="font-poppins font-black text-base text-[#FFF7F0]">
                    {editingId ? 'Modify Product Specifications' : 'Index Brand-New Component'}
                  </h3>
                  <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mt-1">OPERATIONS SUB-SHELL CLIENT</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="p-2 hover:bg-orange-500/10 text-gray-405 rounded-xl transition-all"
                >
                  <X className="w-5.5 h-5.5 text-[#FF7A3D]" />
                </button>
              </div>

              {/* Form bodies */}
              <form onSubmit={handleFormSave} className="p-6 flex-1 space-y-6">
                
                {/* Section 1: Core credentials */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Item Title *</label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-[#FF7A3D] text-[#FFF7F0]"
                      placeholder="e.g. Tough Bracket Skid"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-extrabold uppercase text-gray-500 tracking-wider mb-1">Generated URL slug (Auto)</label>
                    <span className="block text-3xs font-mono text-[#FF7A3D] pl-1">{formSlug || 'auto-assigned...'}</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Primary Category</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3 py-2.5 rounded-xl focus:outline-none text-[#FFF7F0]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Manufacturer Brand</label>
                    <select
                      value={formBrand}
                      onChange={(e) => setFormBrand(e.target.value)}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3 py-2.5 rounded-xl focus:outline-none text-[#FFF7F0]"
                    >
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>

                </div>

                {/* Section 2: Pricing values & SKU */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Base Price (BDT) *</label>
                    <input
                      type="number"
                      required
                      value={formBasePrice}
                      onChange={(e) => setFormBasePrice(Number(e.target.value))}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3.5 py-2.5 rounded-xl focus:outline-none text-[#FFF7F0]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Compare Price</label>
                    <input
                      type="number"
                      value={formComparePrice}
                      onChange={(e) => setFormComparePrice(Number(e.target.value))}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3.5 py-2.5 rounded-xl focus:outline-none text-[#FFF7F0]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">SKU Reference Identifier</label>
                    <input
                      type="text"
                      value={formSku}
                      onChange={(e) => setFormSku(e.target.value)}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3.5 py-2.5 rounded-xl focus:outline-none text-[#FFF7F0]"
                      placeholder="e.g. COMP-94X"
                    />
                  </div>

                </div>

                {/* Descriptions field */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Short summary description</label>
                  <input
                    type="text"
                    value={formShortDesc}
                    onChange={(e) => setFormShortDesc(e.target.value)}
                    className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3.5 py-2.5 rounded-xl focus:outline-none text-[#FFF7F0] mb-3"
                    placeholder="Brief 1-sentence descriptor for shop grid tiles"
                  />

                  <label className="block text-[10px] font-extrabold uppercase text-[#FF7A3D] tracking-wider mb-2">Detailed specification specs</label>
                  <textarea
                    rows={4}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs p-3.5 rounded-xl focus:outline-none text-[#FFF7F0]"
                    placeholder="Full product descriptions, printing constraints, temperature levels..."
                  />
                </div>

                {/* Block 3: Engineering specs */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-[#1C1410]/50 p-4 rounded-2xl border border-[rgba(255,122,61,0.06)]">
                  
                  <div className="md:col-span-2">
                    <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-1.5">Product Category Type</label>
                    <select
                      value={formProductType}
                      onChange={(e) => setFormProductType(e.target.value)}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.1)] text-xs px-2 py-2 rounded-lg text-white font-semibold focus:outline-none"
                    >
                      <option value="PHYSICAL">PHYSICAL ITEM</option>
                      <option value="MADE TO ORDER">MADE TO ORDER</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-1.5">Material</label>
                    <input
                      type="text"
                      value={formMaterial}
                      onChange={(e) => setFormMaterial(e.target.value)}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.1)] text-xs px-2 py-1.5 rounded-lg text-white"
                      placeholder="e.g. PLA"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-1.5">Weight (g)</label>
                    <input
                      type="text"
                      value={formWeight}
                      onChange={(e) => setFormWeight(e.target.value)}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.1)] text-xs px-2 py-1.5 rounded-lg text-white"
                      placeholder="e.g. 12g"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-1.5">Dimensions (mm)</label>
                    <input
                      type="text"
                      value={formDimensions}
                      onChange={(e) => setFormDimensions(e.target.value)}
                      className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.1)] text-xs px-2 py-1.5 rounded-lg text-white"
                      placeholder="e.g. 100 x 50 x 20 mm"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-5">
                    <input
                      type="checkbox"
                      checked={formIsFeatured}
                      onChange={(e) => setFormIsFeatured(e.target.checked)}
                      className="accent-[#FF7A3D] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[10px] font-bold text-gray-400">Featured</span>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[9px] font-bold uppercase text-gray-500 mb-1">Status</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value)}
                      className="bg-[#1C1410] border border-[rgba(255,122,61,0.1)] text-xs p-1.5 rounded-lg text-white"
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[9px] font-bold uppercase text-gray-500 mb-1">Catalog Visibility</label>
                    <select
                      value={formVisibility}
                      onChange={(e) => setFormVisibility(e.target.value)}
                      className="bg-[#1C1410] border border-[rgba(255,122,61,0.1)] text-xs p-1.5 rounded-lg text-white"
                    >
                      <option value="PUBLIC">PUBLIC (Guests & Customers)</option>
                      <option value="MEMBERS">MEMBERS (Community & B2B)</option>
                      <option value="B2B_ONLY">B2B ONLY (Wholesale Only)</option>
                    </select>
                  </div>

                </div>

                {/* Section 4: Variants management rows */}
                <div className="space-y-3 pt-3 border-t border-[rgba(255,122,61,0.15)]">
                  <div className="flex justify-between items-center">
                    <h4 className="text-[11px] font-black uppercase text-[#FF7A3D] tracking-wider">Multi-Axis Variants Mapping</h4>
                    <button
                      type="button"
                      onClick={handleAddVariant}
                      className="px-3 py-1.5 bg-[#FF7A3D]/10 hover:bg-[#FF7A3D]/25 border border-[#FF7A3D]/30 text-[#FF7A3D] font-bold text-3xs uppercase rounded-lg transition-all cursor-pointer"
                    >
                      + Add Custom Variant Row
                    </button>
                  </div>

                  <div className="space-y-3">
                    {variants.map((v, index) => (
                      <div 
                        key={index}
                        className="grid grid-cols-2 sm:grid-cols-6 gap-2 bg-[#1C1410]/30 border border-[rgba(255,122,61,0.08)] p-2.5 rounded-xl items-center"
                      >
                        <div className="col-span-2 sm:col-span-1.5">
                          <input
                            type="text"
                            required
                            placeholder="Variant Name"
                            value={v.variantName}
                            onChange={(e) => handleVariantFieldChange(index, 'variantName', e.target.value)}
                            className="bg-[#1C1410] border border-white/5 text-[10px] p-1.5 rounded w-full placeholder-gray-600 focus:outline-none"
                          />
                        </div>
                        <div>
                          <input
                            type="number"
                            required
                            placeholder="Price"
                            value={v.price}
                            onChange={(e) => handleVariantFieldChange(index, 'price', Number(e.target.value))}
                            className="bg-[#1C1410] border border-white/5 text-[10px] p-1.5 rounded w-full focus:outline-none font-mono"
                          />
                        </div>
                        <div>
                          <input
                            type="number"
                            required
                            placeholder="Stock"
                            value={v.stockQuantity}
                            onChange={(e) => handleVariantFieldChange(index, 'stockQuantity', Number(e.target.value))}
                            className="bg-[#1C1410] border border-white/5 text-[10px] p-1.5 rounded w-full focus:outline-none font-mono"
                          />
                        </div>
                        <div>
                          <input
                            type="text"
                            placeholder="Color"
                            value={v.color}
                            onChange={(e) => handleVariantFieldChange(index, 'color', e.target.value)}
                            className="bg-[#1C1410] border border-white/5 text-[10px] p-1.5 rounded w-full placeholder-gray-600 focus:outline-none"
                          />
                        </div>
                        <div>
                          <input
                            type="text"
                            placeholder="Material"
                            value={v.material}
                            onChange={(e) => handleVariantFieldChange(index, 'material', e.target.value)}
                            className="bg-[#1C1410] border border-white/5 text-[10px] p-1.5 rounded w-full placeholder-gray-600 focus:outline-none"
                          />
                        </div>
                        <div className="flex justify-end col-span-2 sm:col-span-0.5">
                          <button
                            type="button"
                            onClick={() => handleRemoveVariantRow(index)}
                            className="p-1 px-2 text-red-400 hover:text-red-500 hover:bg-red-950/10 rounded transition-all cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 5: Gallery file upload (Option A) */}
                <div className="pt-3 border-t border-[rgba(255,122,61,0.15)]">
                  <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Product Gallery & Artwork</label>
                  
                  <label className="border-2 border-dashed border-[rgba(255,122,61,0.25)] hover:border-[#FF7A3D] bg-[#1C1410]/40 hover:bg-[#1C1410]/70 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[120px] block">
                    <UploadCloud className="w-8 h-8 text-[#FF7A3D] mb-2" />
                    <span className="block text-[11px] font-semibold text-[#FFF7F0]">Click to choose image files for R2 storage</span>
                    <span className="block text-4xs text-gray-500 mt-1 uppercase font-mono">PNG, JPG, WEBP • Max 5MB per file</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>

                  {imageFiles.length > 0 && (
                    <div className="space-y-1.5 mt-3">
                      {imageFiles.map((file, i) => (
                        <div key={i} className="flex items-center gap-2 bg-[#1C1410] p-2 rounded-xl border border-white/5">
                          <FileImage className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="text-3xs text-gray-300 truncate font-mono">{file.name}</span>
                          <span className="text-4xs text-gray-500 shrink-0 font-mono">{(file.size / 1024).toFixed(0)} KB</span>
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 ml-auto" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Section 6: SEO */}
                <div className="pt-3 border-t border-[rgba(255,122,61,0.15)] space-y-4">
                  <h4 className="text-[11px] font-black uppercase text-[#FF7A3D] tracking-wider">Search Engine Optimization (SEO)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-bold uppercase text-gray-500 mb-1">SEO Title Tag</label>
                      <input
                        type="text"
                        value={formSeoTitle}
                        onChange={(e) => setFormSeoTitle(e.target.value)}
                        className="bg-[#1C1410] border border-white/5 text-xs p-2 rounded-lg w-full focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold uppercase text-gray-500 mb-1">SEO Meta Description</label>
                      <input
                        type="text"
                        value={formSeoDesc}
                        onChange={(e) => setFormSeoDesc(e.target.value)}
                        className="bg-[#1C1410] border border-white/5 text-xs p-2 rounded-lg w-full focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

              </form>

              {/* Form buttons */}
              <div className="p-6 border-t border-[rgba(255,122,61,0.15)] flex justify-end gap-3 bg-[#1C1410]/50">
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="px-5 py-2.5 bg-transparent hover:bg-white/5 border border-white/10 text-gray-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleFormSave}
                  className="px-7 py-2.5 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-xs font-bold rounded-xl transition-all hover:shadow-lg cursor-pointer"
                >
                  Save Specification Block
                </button>
              </div>

            </div>
          </>
        )}
      </AnimatePresence>

      {/* CUSTOM INDIVIDUAL DELETE MODAL */}
      <AnimatePresence>
        {deleteConfirmId && (
          <>
            <div className="fixed inset-0 bg-black/75 z-45" onClick={() => setDeleteConfirmId(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-[#2A1F1A] border border-red-500/25 p-6 rounded-3xl z-50 text-center space-y-4"
            >
              <div className="w-12 h-12 bg-red-950/20 text-red-500 border border-red-900/35 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h4 className="font-poppins font-bold text-sm text-[#FFF7F0]">Destructive Registry Erasure</h4>
              <p className="text-3xs text-gray-400 font-sans leading-relaxed">
                You are about to irreversibly remove this digital asset definition from our Dublin databases. This action cannot be undone. Referencing print trackers will fail.
              </p>
              <div className="flex gap-2 justify-center pt-2">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-4 py-2 border border-white/10 hover:bg-white/5 text-gray-400 text-3xs font-bold uppercase rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-3xs font-bold uppercase rounded-lg"
                >
                  Erase Product
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
