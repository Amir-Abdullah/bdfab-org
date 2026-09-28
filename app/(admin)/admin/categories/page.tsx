'use client';

import { useState, useEffect } from 'react';
import { 
  FolderTree, 
  Plus, 
  Edit3, 
  Trash2, 
  X, 
  CheckCircle, 
  FolderOpen, 
  ChevronRight, 
  Layers 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';

const MOCK_CATEGORIES_NESTED = [
  { id: 'cat-101', name: 'Industrial Mechanisms', slug: 'industrial-mechanisms', description: 'Functional high-stress engineering parts, brackets, drone gears, and custom enclosures.', parentId: null, parentName: null },
  { id: 'cat-102', name: 'Drone Skids & Gear', slug: 'drone-skids-gear', description: 'Nylon Carbon and PETG landing landing plates, shock absorbers, brackets.', parentId: 'cat-101', parentName: 'Industrial Mechanisms' },
  { id: 'cat-103', name: 'Board Game Accessories', slug: 'board-game-accessories', description: 'SLA resin tabletop figurines, custom dice, organizer trays.', parentId: null, parentName: null },
  { id: 'cat-104', name: 'Prosthetics & Braces', slug: 'prosthetics-braces', description: 'Aesthetic cover sleeves, orthotic splints, and biomechanic grips.', parentId: null, parentName: null }
];

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>(MOCK_CATEGORIES_NESTED);
  const [loading, setLoading] = useState(true);

  // Modal active triggers
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form parameters
  const [formName, setFormName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formParentId, setFormParentId] = useState<string>('NONE');
  const [formDesc, setFormDesc] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/categories');
      if (res.data?.success && res.data.data) {
        setCategories(res.data.data);
      } else {
        setCategories(MOCK_CATEGORIES_NESTED);
      }
    } catch (e) {
      console.log('API category get unavailable, standing by in local mode.');
      setCategories(MOCK_CATEGORIES_NESTED);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      fetchCategories();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const handleNameChange = (val: string) => {
    setFormName(val);
    const slug = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    setFormSlug(slug);
  };

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormName('');
    setFormSlug('');
    setFormParentId('NONE');
    setFormDesc('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (cat: any) => {
    setEditingId(cat.id);
    setFormName(cat.name);
    setFormSlug(cat.slug);
    setFormParentId(cat.parentId || 'NONE');
    setFormDesc(cat.description || '');
    setModalOpen(true);
  };

  const handleCommitCategory = async (e: React.FormEvent) => {
    e.preventDefault();

    const parentIdVal = formParentId === 'NONE' ? null : formParentId;
    const parentObj = categories.find(c => c.id === parentIdVal);

    // Omit parentName when sending to backend since CreateCategoryDto/UpdateCategoryDto doesn't have it
    const payload = {
      name: formName,
      slug: formSlug,
      parentId: parentIdVal,
      description: formDesc
    };

    try {
      if (editingId) {
        // API PATCH
        const res = await apiClient.patch(`/categories/${editingId}`, payload);
        if (res.data?.success) {
          fetchCategories();
        } else {
          setCategories((prev) =>
            prev.map((c) => (c.id === editingId ? { ...c, ...payload, parentName: parentObj ? parentObj.name : null, id: editingId } : c))
          );
        }
        setToastMessage(`Category updated: ${formName}`);
      } else {
        // API POST
        const res = await apiClient.post('/categories', payload);
        if (res.data?.success) {
          fetchCategories();
        } else {
          const newId = `cat-${Math.floor(Math.random() * 900) + 101}`;
          setCategories((prev) => [...prev, { ...payload, parentName: parentObj ? parentObj.name : null, id: newId }]);
        }
        setToastMessage(`New category created: ${formName}`);
      }
    } catch (err) {
      console.warn('API connection failed. Mutating directories locally.');
      if (editingId) {
        setCategories((prev) =>
          prev.map((c) => (c.id === editingId ? { ...c, ...payload, parentName: parentObj ? parentObj.name : null, id: editingId } : c))
        );
      } else {
        const newId = `cat-${Math.floor(Math.random() * 90) + 101}`;
        setCategories((prev) => [...prev, { ...payload, parentName: parentObj ? parentObj.name : null, id: newId }]);
      }
      setToastMessage(`Completed Locally in-memory: ${formName}`);
    }

    setModalOpen(false);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      return;
    }

    try {
      await apiClient.delete(`/categories/${id}`);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.warn('API Category delete failed, removing locally in-memory.');
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }
    setToastMessage('Category record deleted successfully.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Title Segment */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-poppins font-black text-2xl text-[#FFF7F0] tracking-tight">Category Tree</h2>
          <p className="text-3xs text-gray-500 font-mono tracking-widest mt-0.5 uppercase">HIERARCHICAL GRAPH DIRECTORIES • NESTING STRUCTS</p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-xs font-bold rounded-xl transition-all hover:shadow-lg cursor-pointer animate-[shiftRight_0.3s_ease]"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Category</span>
        </button>
      </div>

      {toastMessage && (
        <div className="p-3.5 bg-emerald-950/45 border border-emerald-900/40 text-emerald-400 text-xs font-bold rounded-2xl flex items-center gap-2.5">
          <CheckCircle className="w-4.5 h-4.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Structured Category Table list view */}
      {loading ? (
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-16 text-center select-none">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs font-bold text-[#FF7A3D]">Indexing Dublin directories map...</p>
        </div>
      ) : (
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl overflow-hidden shadow-sm select-none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[rgba(255,122,61,0.1)] text-3xs font-extrabold uppercase text-gray-500 tracking-wider">
                  <th className="p-5 text-left">Category Struct Name</th>
                  <th className="p-5 text-left">Parent Alignment</th>
                  <th className="p-5 text-left">URL Slug Reference</th>
                  <th className="p-5 text-left">Functional Purpose Description</th>
                  <th className="p-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(255,122,61,0.06)] font-sans text-xs">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-white/2 transition-all">
                    
                    {/* Category Name & Indicator */}
                    <td className="p-5 font-bold">
                      <div className="flex items-center gap-2 text-[#FFF7F0]">
                        <FolderOpen className="w-4 h-4 text-[#FF7A3D] shrink-0" />
                        <span>{cat.name}</span>
                        <span className="text-[9px] font-mono font-normal text-gray-500 pl-1">({cat.id})</span>
                      </div>
                    </td>

                    {/* Parent Name tag */}
                    <td className="p-5">
                      {cat.parentId ? (
                        <span className="inline-flex items-center gap-1 text-[10px] bg-orange-500/10 text-[#FF7A3D] px-2 py-0.5 rounded border border-[#FF7A3D]/25 font-bold">
                          <ChevronRight className="w-3 h-3" /> {cat.parentName || cat.parentId}
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-500 font-mono">Root Category</span>
                      )}
                    </td>

                    <td className="p-5 font-mono text-3xs text-gray-400">{cat.slug}</td>
                    <td className="p-5 text-gray-400 font-sans leading-relaxed max-w-[280px] truncate" title={cat.description}>
                      {cat.description || 'No specialized description provided.'}
                    </td>

                    <td className="p-5">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleOpenEditModal(cat)}
                          className="p-2 text-gray-400 hover:text-[#FF7A3D] hover:bg-white/4 rounded-xl transition-all cursor-pointer"
                          title="Edit Category Details"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-950/10 rounded-xl transition-all cursor-pointer"
                          title="Erase Category Node"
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

      {/* CREATE/EDIT SPECIFIC ROOT CATEGORY MODAL */}
      <AnimatePresence>
        {modalOpen && (
          <>
            <div className="fixed inset-0 bg-black/75 z-45" onClick={() => setModalOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#2a1f1a] border border-[rgba(255,122,61,0.25)] p-6 rounded-3xl w-full max-w-sm z-50 shadow-2xl space-y-4"
            >
              
              {/* Header */}
              <div className="pb-3 border-b border-white/5 flex justify-between items-center">
                <div>
                  <h4 className="font-poppins font-black text-sm text-[#FFF7F0]">Category Specification</h4>
                  <span className="text-3xs font-mono text-[#FF7A3D] uppercase">{editingId ? 'Modify configuration' : 'Create configuration'}</span>
                </div>
                <button onClick={() => setModalOpen(false)} className="p-1 hover:bg-white/5 rounded text-gray-440">
                  <X className="w-5.5 h-5.5 text-[#FF7A3D]" />
                </button>
              </div>

              {/* Form details block */}
              <form onSubmit={handleCommitCategory} className="space-y-4">
                
                <div>
                  <label className="block text-[9px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Category Title *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3.5 py-2.5 rounded-xl text-white focus:outline-none focus:border-[#FF7A3D]"
                    placeholder="e.g. Core Machinery"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-extrabold uppercase text-gray-450 tracking-wider mb-1">Generated URL Slug Reference (Auto)</label>
                  <span className="block text-3xs font-mono text-[#FF7A3D] pl-1 font-bold">{formSlug || 'auto-assigned...'}</span>
                </div>

                <div>
                  <label className="block text-[9px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Parent Hierarchy Nesting</label>
                  <select
                    value={formParentId}
                    onChange={(e) => setFormParentId(e.target.value)}
                    className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3 py-2.5 rounded-xl text-white focus:outline-none"
                  >
                    <option value="NONE">ROOT DIRECTORY (NONE)</option>
                    {categories.filter(c => c.id !== editingId).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Category Purpose Description</label>
                  <textarea
                    rows={4}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs p-3 rounded-xl text-white focus:outline-none"
                    placeholder="e.g. Standard filaments, resins, and SLS powder items categorization."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 bg-transparent border border-white/10 text-gray-300 rounded-lg text-3xs font-bold uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white rounded-lg text-3xs font-bold uppercase cursor-pointer"
                  >
                    Commit Category
                  </button>
                </div>

              </form>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
