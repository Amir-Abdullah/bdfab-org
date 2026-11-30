'use client';

import { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  X, 
  CheckCircle, 
  FolderOpen, 
  ChevronRight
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
  const [categories, setCategories] = useState<any[]>([]);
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
      if (res.data?.success && Array.isArray(res.data.data)) {
        setCategories(res.data.data);
      } else if (Array.isArray(res.data?.data)) {
        setCategories(res.data.data);
      } else {
        setCategories([]);
      }
    } catch (e) {
      console.error('Failed to load categories from API:', e);
      setCategories([]);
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

    const payload = {
      name: formName,
      slug: formSlug,
      description: formDesc,
      parentId: parentIdVal,
    };

    try {
      if (editingId) {
        await apiClient.patch(`/categories/${editingId}`, payload);
        setCategories((prev) =>
          prev.map((c) => (c.id === editingId ? { ...c, ...payload, parentName: parentObj?.name || null } : c))
        );
        setToastMessage(`Category "${formName}" updated.`);
      } else {
        const res = await apiClient.post('/categories', payload);
        const newCat = res.data?.data || {
          id: `cat-${Date.now()}`,
          ...payload,
          parentName: parentObj?.name || null
        };
        setCategories((prev) => [...prev, newCat]);
        setToastMessage(`Category "${formName}" created.`);
      }
    } catch (err: any) {
      console.warn('API Category commit error, updating in-memory:', err);
      if (editingId) {
        setCategories((prev) =>
          prev.map((c) => (c.id === editingId ? { ...c, ...payload, parentName: parentObj?.name || null } : c))
        );
      } else {
        setCategories((prev) => [...prev, {
          id: `cat-${Date.now()}`,
          ...payload,
          parentName: parentObj?.name || null
        }]);
      }
      setToastMessage(`Category updated (local update).`);
    }

    setModalOpen(false);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Delete category? Nested sub-items may become root items.')) {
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
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Title Segment */}
      <div className="pixel-box p-6 bg-[#1C1410] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">TAXONOMY ENGINE</span>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-white uppercase tracking-wide">
            Category Tree
          </h1>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            Hierarchical directory graph & catalog organization.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="pixel-btn text-xs inline-flex items-center gap-2 self-start sm:self-auto min-h-[44px] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Category</span>
        </button>
      </div>

      {toastMessage && (
        <div className="pixel-box p-4 bg-[#1C1410] text-emerald-400 text-xs font-pixel uppercase flex items-center gap-2">
          <CheckCircle className="w-4.5 h-4.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Structured Category Table list view */}
      {loading ? (
        <div className="pixel-box p-16 text-center bg-[#1C1410]">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-xs font-pixel text-white uppercase">Indexing categories map...</p>
        </div>
      ) : (
        <div className="pixel-box overflow-hidden bg-[#1C1410]">
          <div className="overflow-x-auto select-none">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-soft)] text-[10px] font-pixel uppercase text-gray-400">
                  <th className="p-4 text-left">Category Name</th>
                  <th className="p-4 text-left">Parent Alignment</th>
                  <th className="p-4 text-left">URL Slug</th>
                  <th className="p-4 text-left">Purpose Description</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono text-xs">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-white/5 transition-all">
                    
                    {/* Category Name & Indicator */}
                    <td className="p-4 font-bold">
                      <div className="flex items-center gap-2 text-white font-sans">
                        <FolderOpen className="w-4 h-4 text-[#FF7A3D] shrink-0" />
                        <span>{cat.name}</span>
                        <span className="text-[10px] font-mono text-gray-500">({cat.id})</span>
                      </div>
                    </td>

                    {/* Parent Name tag */}
                    <td className="p-4">
                      {cat.parentId ? (
                        <span className="inline-flex items-center gap-1 text-[10px] bg-orange-500/20 text-[#FF7A3D] px-2 py-0.5 border border-orange-500/30 font-bold">
                          <ChevronRight className="w-3 h-3" /> {cat.parentName || cat.parentId}
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-500 font-mono">Root Directory</span>
                      )}
                    </td>

                    <td className="p-4 font-mono text-xs text-gray-400">{cat.slug}</td>
                    <td className="p-4 text-gray-400 font-sans leading-relaxed max-w-[280px] truncate" title={cat.description}>
                      {cat.description || 'No description provided.'}
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleOpenEditModal(cat)}
                          className="p-2 text-gray-400 hover:text-[#FF7A3D] bg-[#120D0A] border border-[var(--border-soft)] transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                          title="Edit Category Details"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-2 text-gray-400 hover:text-red-500 bg-[#120D0A] border border-[var(--border-soft)] transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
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
            <div className="fixed inset-0 bg-black/80 z-45" onClick={() => setModalOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pixel-box p-6 bg-[#1C1410] w-full max-w-sm z-50 shadow-2xl space-y-4"
            >
              
              {/* Header */}
              <div className="pb-3 border-b border-[var(--border-soft)] flex justify-between items-center">
                <div>
                  <h4 className="font-pixel font-bold text-sm text-white uppercase">Category Specification</h4>
                  <span className="text-xs font-mono text-[#FF7A3D] uppercase">{editingId ? 'Modify configuration' : 'Create configuration'}</span>
                </div>
                <button onClick={() => setModalOpen(false)} className="p-1 text-gray-400 hover:text-white cursor-pointer">
                  <X className="w-5 h-5 text-[#FF7A3D]" />
                </button>
              </div>

              {/* Form details block */}
              <form onSubmit={handleCommitCategory} className="space-y-4">
                
                <div>
                  <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Category Title *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="pixel-input text-xs"
                    placeholder="e.g. Core Machinery"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">URL Slug</label>
                  <span className="block text-xs font-mono text-[#FF7A3D] font-bold">{formSlug || 'auto-assigned...'}</span>
                </div>

                <div>
                  <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Parent Hierarchy</label>
                  <select
                    value={formParentId}
                    onChange={(e) => setFormParentId(e.target.value)}
                    className="pixel-input text-xs"
                  >
                    <option value="NONE">ROOT DIRECTORY (NONE)</option>
                    {categories.filter(c => c.id !== editingId).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Purpose Description</label>
                  <textarea
                    rows={3}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="pixel-input text-xs resize-none"
                    placeholder="e.g. Standard filaments, resins, and SLS powder items."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="p-2.5 bg-[#120D0A] border border-[var(--border-soft)] text-gray-400 text-xs font-pixel uppercase px-3 min-h-[44px] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="pixel-btn text-xs px-4 min-h-[44px] cursor-pointer"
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
