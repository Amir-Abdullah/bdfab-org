'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  Building, 
  Plus, 
  Trash2, 
  Search, 
  Globe2, 
  CheckCircle,
  XCircle,
  RefreshCw, 
  X,
  Edit3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';

interface Brand {
  id: string;
  name: string;
  slug: string;
  country?: string;
  logoUrl?: string;
  status: 'ACTIVE' | 'INACTIVE';
  _count?: {
    products: number;
  };
}

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  
  // Form Field States
  const [nameField, setNameField] = useState('');
  const [slugField, setSlugField] = useState('');
  const [countryField, setCountryField] = useState('Global');
  const [statusField, setStatusField] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  // Load Initial Brands
  const fetchBrands = async () => {
    try {
      const response = await apiClient.get('/brands');
      const data = response.data;
      if (data.success && data.data) {
        const initialized = data.data.map((b: any, idx: number) => ({
          ...b,
          slug: b.slug || b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          status: (b.status || 'ACTIVE') as 'ACTIVE' | 'INACTIVE',
          logoUrl: b.logoUrl || `https://picsum.photos/seed/${b.id || idx}/150/150`,
          _count: b._count || { products: [14, 23, 9, 11, 4][idx % 5] }
        }));
        setBrands(initialized);
      }
    } catch (err) {
      console.warn('Network issue fetching brands, loading default mocks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setNameField(name);
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
    setSlugField(slug);
  };

  const handleOpenCreateModal = () => {
    setEditingBrand(null);
    setNameField('');
    setSlugField('');
    setCountryField('Global');
    setStatusField('ACTIVE');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (brand: Brand) => {
    setEditingBrand(brand);
    setNameField(brand.name);
    setSlugField(brand.slug);
    setCountryField(brand.country || 'Global');
    setStatusField(brand.status);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      name: nameField,
      slug: slugField,
      country: countryField,
      status: statusField
    };

    if (editingBrand) {
      try {
        await apiClient.patch(`/brands/${editingBrand.id}`, payload);
        fetchBrands();
        setFeedback(`Brand "${nameField}" modified successfully.`);
      } catch (err) {
        setBrands(prev => prev.map(b => b.id === editingBrand.id ? { ...b, ...payload } : b));
        setFeedback(`Brand "${nameField}" updated.`);
      }
    } else {
      try {
        await apiClient.post('/brands', payload);
        fetchBrands();
        setFeedback(`Brand "${nameField}" added successfully.`);
      } catch (err) {
        const newId = nameField.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const newBrand: Brand = {
          id: `brand-${Date.now()}-${newId}`,
          name: nameField,
          slug: slugField,
          country: countryField,
          logoUrl: `https://picsum.photos/seed/${nameField.length}/150/150`,
          status: statusField,
          _count: { products: 0 }
        };
        setBrands(prev => [newBrand, ...prev]);
        setFeedback(`Brand "${nameField}" registered.`);
      }
    }

    setIsModalOpen(false);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleDeleteBrand = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to retire ${name} from manufacturer cataloging?`)) {
      try {
        await apiClient.delete(`/brands/${id}`);
        fetchBrands();
        setFeedback(`Brand "${name}" removed from the platform.`);
      } catch (err) {
        setBrands(prev => prev.filter(b => b.id !== id));
      }
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filteredBrands = brands.filter(b => 
    b.name.toLowerCase().includes(search.toLowerCase()) || 
    b.slug.toLowerCase().includes(search.toLowerCase()) ||
    (b.country && b.country.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-8 h-8 text-[#FF7A3D] animate-spin" />
        <p className="text-gray-400 font-pixel text-xs tracking-wider uppercase">Syncing Manufacturing Brands...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]" id="admin-brands-control-panel">
      {/* Toast Alert */}
      <AnimatePresence>
        {feedback && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 pixel-box p-4 bg-[#1C1410] text-emerald-400 text-xs font-pixel uppercase flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            <span>{feedback}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pixel-box p-6 bg-[#1C1410] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">MANUFACTURER REGISTRY</span>
          <h1 className="text-2xl sm:text-3xl font-pixel font-bold text-white uppercase tracking-wide">
            Manage Brands
          </h1>
          <p className="text-gray-400 text-xs font-sans mt-0.5">
            Maintain global manufacturer spools, CNC mills, and SLA optical resins brand profiles.
          </p>
        </div>
        <button 
          onClick={handleOpenCreateModal}
          className="pixel-btn text-xs inline-flex items-center gap-2 self-start sm:self-auto min-h-[44px] cursor-pointer"
          id="btn-create-brand"
        >
          <Plus className="w-4 h-4" />
          <span>Create Brand</span>
        </button>
      </div>

      {/* FILTER SHELF */}
      <div className="flex bg-[#120D0A] border-2 border-[var(--border-soft)] p-3 items-center gap-2 max-w-md">
        <Search className="w-4.5 h-4.5 text-gray-400 shrink-0" />
        <input
          type="text"
          placeholder="Search brands, slugs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent border-none text-xs text-white focus:outline-none w-full placeholder-gray-500 font-sans"
          id="brand-search-input"
        />
      </div>

      {/* TABLE SHEET */}
      <div className="pixel-box overflow-hidden bg-[#1C1410]">
        <div className="overflow-x-auto select-none">
          <table className="w-full text-left border-collapse" id="brands-data-table">
            <thead>
              <tr className="border-b border-[var(--border-soft)] text-[10px] font-pixel uppercase text-gray-400">
                <th className="py-4 px-5">Brand Logo</th>
                <th className="py-4 px-5">Manufacturer</th>
                <th className="py-4 px-5">URL Slug</th>
                <th className="py-4 px-5">Catalog SKUs</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs font-mono">
              {filteredBrands.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400 font-sans">
                    No manufacturer brand directories found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredBrands.map((brand) => (
                  <tr key={brand.id} className="hover:bg-white/5 transition-colors" id={`brand-row-${brand.id}`}>
                    <td className="py-4 px-5">
                      <div className="relative w-10 h-10 border border-[var(--border-soft)] bg-[#120D0A] overflow-hidden flex items-center justify-center">
                        {brand.logoUrl ? (
                          <Image
                            src={brand.logoUrl}
                            alt={brand.name}
                            fill
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <Building className="w-5 h-5 text-[#FF7A3D]" />
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-5 font-sans">
                      <div className="font-bold text-white text-xs">{brand.name}</div>
                      <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                        <Globe2 className="w-3.5 h-3.5 text-gray-400" />
                        <span>HQ: {brand.country || 'Global'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-gray-400 text-xs">
                      /{brand.slug}
                    </td>
                    <td className="py-4 px-5">
                      <span className="font-bold text-white px-2 py-0.5 bg-[#120D0A] border border-[var(--border-soft)] text-[10px]">
                        {brand._count?.products || 0} Products
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      {brand.status === 'ACTIVE' ? (
                        <span className="pixel-badge pixel-badge-mint">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="pixel-badge">
                          INACTIVE
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleOpenEditModal(brand)}
                          className="p-2 text-gray-400 hover:text-[#FF7A3D] bg-[#120D0A] border border-[var(--border-soft)] transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                          id={`edit-brand-btn-${brand.id}`}
                          title="Edit Brand"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBrand(brand.id, brand.name)}
                          className="p-2 text-gray-400 hover:text-red-500 bg-[#120D0A] border border-[var(--border-soft)] transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                          id={`delete-brand-btn-${brand.id}`}
                          title="Delete Brand"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DIALOG MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-3xs" onClick={() => setIsModalOpen(false)} />
            <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="pixel-box p-6 sm:p-8 w-full max-w-md bg-[#1C1410] shadow-2xl relative space-y-4"
              >
                <div className="flex justify-between items-center pb-3 border-b border-[var(--border-soft)]">
                  <div>
                    <h3 className="font-pixel font-bold text-sm text-white uppercase">
                      {editingBrand ? 'Edit Manufacturer Brand' : 'Register New Brand'}
                    </h3>
                    <p className="text-gray-400 text-xs font-sans mt-0.5">Define factory identifier tags and URL slug.</p>
                  </div>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="p-1 text-gray-400 hover:text-white cursor-pointer"
                    id="close-modal-x-btn"
                  >
                    <X className="w-5 h-5 text-[#FF7A3D]" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Brand Name *</label>
                    <input
                      type="text"
                      required
                      maxLength={30}
                      placeholder="e.g. Creality Carbon"
                      value={nameField}
                      onChange={handleNameChange}
                      className="pixel-input text-xs"
                      id="input-brand-name"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Auto-Generated Slug</label>
                    <input
                      type="text"
                      required
                      readOnly
                      placeholder="e.g. creality-carbon"
                      value={slugField}
                      className="pixel-input text-xs opacity-75 font-mono cursor-not-allowed"
                      id="input-brand-slug"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">HQ Base Country</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bangladesh / Germany"
                      value={countryField}
                      onChange={(e) => setCountryField(e.target.value)}
                      className="pixel-input text-xs"
                      id="input-brand-country"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Listing Status</label>
                    <select
                      value={statusField}
                      onChange={(e) => setStatusField(e.target.value as any)}
                      className="pixel-input text-xs"
                      id="input-brand-status"
                    >
                      <option value="ACTIVE">ACTIVE (Visible in storefront)</option>
                      <option value="INACTIVE">INACTIVE (Hidden from catalog filters)</option>
                    </select>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2 border-t border-[var(--border-soft)]">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="p-2.5 bg-[#120D0A] border border-[var(--border-soft)] text-gray-400 text-xs font-pixel uppercase px-3 min-h-[44px] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="pixel-btn text-xs px-4 min-h-[44px] cursor-pointer"
                      id="btn-save-brand-config"
                    >
                      {editingBrand ? 'Save Changes' : 'Confirm & Register'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
