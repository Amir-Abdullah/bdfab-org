'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Home, Building, Plus, Trash2, Edit2, Check, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';

let addressSeqCounter = 171732;
function getSafeNextAddressId() {
  addressSeqCounter += 1;
  return `adr-${addressSeqCounter}`;
}

// Validation schema
const addressSchema = z.object({
  label: z.string().min(2, 'Label is required (e.g. Home, Office)'),
  fullName: z.string().min(3, 'Full name is too short'),
  phone: z.string().min(8, 'Valid phone number is required'),
  addressLine1: z.string().min(5, 'Address line 1 is too short'),
  addressLine2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  postalCode: z.string().min(4, 'Postal code is required'),
  isDefault: z.boolean(),
});

type AddressFormValues = z.infer<typeof addressSchema>;

const MOCK_ADDRESSES = [
  {
    id: 'adr-101',
    label: 'Home Space',
    fullName: 'Imtiaz Rezwan',
    phone: '01712345678',
    addressLine1: 'Holding 42, Level 3',
    addressLine2: 'Panthapath, beside Square Hospital',
    city: 'Dhaka',
    postalCode: '1215',
    isDefault: true,
  }
];

export default function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<any[]>(MOCK_ADDRESSES);
  const [loading, setLoading] = useState(true);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Hook-form for additions
  const {
    register: registerAdd,
    handleSubmit: handleSubmitAdd,
    reset: resetAdd,
    formState: { errors: errorsAdd },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { label: 'Home', fullName: '', phone: '', addressLine1: '', addressLine2: '', city: 'Dhaka', postalCode: '', isDefault: false },
  });

  // Hook-form for edits
  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    setValue: setEditValue,
    formState: { errors: errorsEdit },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
  });

  const fetchAddresses = async (isRefetch = false) => {
    if (isRefetch) {
      setLoading(true);
    }
    try {
      const res = await apiClient.get('/users/addresses');
      if (res.data?.success && res.data.data) {
        setAddresses(res.data.data);
      } else {
        setAddresses(MOCK_ADDRESSES);
      }
    } catch (e) {
      console.log('Falling back to local address configuration');
      setAddresses(MOCK_ADDRESSES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      fetchAddresses(false);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const handleCreate = async (values: AddressFormValues) => {
    const timestampId = getSafeNextAddressId();
    try {
      const res = await apiClient.post('/users/addresses', values);
      if (res.data?.success) {
        fetchAddresses(true);
      } else {
        mockAddToState(values, timestampId);
      }
    } catch (err) {
      console.warn('API post failed, simulating in local memory state');
      mockAddToState(values, timestampId);
    }
    resetAdd();
    setShowAddForm(false);
  };

  const mockAddToState = (values: AddressFormValues, generatedId: string) => {
    const newAddress = {
      id: generatedId,
      ...values,
    };
    if (newAddress.isDefault) {
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: false })).concat(newAddress));
    } else {
      setAddresses((prev) => [...prev, newAddress]);
    }
  };

  const handleUpdate = async (values: AddressFormValues) => {
    if (!editingAddressId) return;
    try {
      const res = await apiClient.patch(`/users/addresses/${editingAddressId}`, values);
      if (res.data?.success) {
        fetchAddresses();
      } else {
        mockUpdateInState(values);
      }
    } catch (err) {
      console.warn('API update failed, matching updates in memory state');
      mockUpdateInState(values);
    }
    setEditingAddressId(null);
  };

  const mockUpdateInState = (values: AddressFormValues) => {
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.id === editingAddressId) {
          return { ...a, ...values };
        }
        if (values.isDefault) {
          return { ...a, isDefault: false };
        }
        return a;
      })
    );
  };

  const handleDelete = async (id: string) => {
    try {
      await apiClient.delete(`/users/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.warn('API delete failed, fading cards dynamically in state');
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const startEditing = (addr: any) => {
    setEditingAddressId(addr.id);
    setEditValue('label', addr.label);
    setEditValue('fullName', addr.fullName);
    setEditValue('phone', addr.phone);
    setEditValue('addressLine1', addr.addressLine1);
    setEditValue('addressLine2', addr.addressLine2 || '');
    setEditValue('city', addr.city);
    setEditValue('postalCode', addr.postalCode);
    setEditValue('isDefault', addr.isDefault || false);
  };

  const renderIcon = (lab: string) => {
    const l = lab.toLowerCase();
    if (l.includes('office') || l.includes('work') || l.includes('hq') || l.includes('corp')) {
      return <Building className="w-5 h-5 text-[var(--border-main)]" />;
    }
    return <Home className="w-5 h-5 text-[var(--border-main)]" />;
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper Title Section */}
      <div className="pixel-box p-6 bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">LOGISTICS NODES</span>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-[var(--text-primary)] uppercase tracking-wide">
            Saved Addresses
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
            Manage your shipping destinations and set default delivery structures.
          </p>
        </div>

        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setEditingAddressId(null);
          }}
          className="pixel-btn text-xs inline-flex items-center gap-2 self-start sm:self-auto min-h-[44px] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Address</span>
        </button>
      </div>

      {/* Add New Address Form Overlay */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="pixel-box p-6 bg-[var(--bg-surface)] max-w-2xl"
        >
          <h3 className="font-pixel font-bold text-sm text-[var(--text-primary)] mb-4 flex items-center gap-2 border-b border-[var(--border-soft)] pb-3 uppercase">
            <Sparkles className="w-4 h-4 text-orange-400" /> New Shipping Destination Record
          </h3>

          <form onSubmit={handleSubmitAdd(handleCreate)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Address Label *</label>
              <input
                {...registerAdd('label')}
                className="pixel-input text-xs"
                placeholder="e.g. Home, Work Office"
              />
              {errorsAdd.label && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsAdd.label.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Full Addressee Name *</label>
              <input
                {...registerAdd('fullName')}
                className="pixel-input text-xs"
                placeholder="Name"
              />
              {errorsAdd.fullName && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsAdd.fullName.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Contact Phone *</label>
              <input
                {...registerAdd('phone')}
                className="pixel-input text-xs"
                placeholder="Phone number"
              />
              {errorsAdd.phone && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsAdd.phone.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Address Line 1 *</label>
              <input
                {...registerAdd('addressLine1')}
                className="pixel-input text-xs"
                placeholder="Street address, house, holding"
              />
              {errorsAdd.addressLine1 && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsAdd.addressLine1.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Address Line 2 (Optional)</label>
              <input
                {...registerAdd('addressLine2')}
                className="pixel-input text-xs"
                placeholder="Level, suite, neighborhood"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">City *</label>
                <input
                  {...registerAdd('city')}
                  className="pixel-input text-xs"
                />
                {errorsAdd.city && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsAdd.city.message}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Postal Code *</label>
                <input
                  {...registerAdd('postalCode')}
                  className="pixel-input text-xs"
                  placeholder="e.g. 1215"
                />
                {errorsAdd.postalCode && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsAdd.postalCode.message}</p>}
              </div>
            </div>

            <div className="md:col-span-2 flex items-center justify-between bg-[var(--bg-primary)] p-3 border border-[var(--border-soft)]">
              <div>
                <span className="text-xs font-bold text-[var(--text-primary)] block font-pixel uppercase">Set as Default Address</span>
                <span className="text-[10px] text-[var(--text-muted)] block font-sans">Use automatically for all upcoming mechanical quote fulfillments.</span>
              </div>
              <input
                type="checkbox"
                {...registerAdd('isDefault')}
                className="w-5 h-5 accent-[var(--border-main)] cursor-pointer"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="p-2.5 bg-[var(--bg-primary)] border border-[var(--border-soft)] text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs font-pixel uppercase transition-all min-h-[44px] px-4 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="pixel-btn text-xs min-h-[44px] cursor-pointer"
              >
                Save Address
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Addresses rendering lists */}
      {loading ? (
        <div className="pixel-box p-12 text-center bg-[var(--bg-surface)]">
          <div className="w-8 h-8 border-3 border-[var(--border-main)] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-xs font-pixel text-[var(--text-primary)] uppercase">Indexing shipping directories...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {addresses.map((addr) => (
              <motion.div
                key={addr.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, x: -30 }}
                className="pixel-box p-6 bg-[var(--bg-surface)] flex flex-col justify-between gap-4"
              >
                
                {/* Upper line card details header */}
                <div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="p-2 border border-[var(--border-soft)] bg-[var(--bg-primary)]">
                        {renderIcon(addr.label)}
                      </div>
                      <div>
                        <h4 className="font-pixel font-bold text-xs text-[var(--text-primary)] uppercase">{addr.label}</h4>
                        {addr.isDefault && (
                          <span className="pixel-badge pixel-badge-mint mt-1 inline-flex items-center gap-1">
                            <Check className="w-2.5 h-2.5" /> DEFAULT
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Manage actions buttons in the top-right */}
                    <div className="flex gap-1">
                      <button
                        onClick={() => startEditing(addr)}
                        className="p-2 text-[var(--text-muted)] hover:text-[var(--border-main)] bg-[var(--bg-primary)] border border-[var(--border-soft)] transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                        title="Edit entry"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(addr.id)}
                        className="p-2 text-[var(--text-muted)] hover:text-red-500 bg-[var(--bg-primary)] border border-[var(--border-soft)] transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                        title="Delete entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Render parameters */}
                  <div className="mt-4 space-y-1.5 text-xs text-[var(--text-primary)] font-sans">
                    <span className="font-pixel font-bold text-[var(--text-primary)] block uppercase">{addr.fullName}</span>
                    <span className="block text-[10px] font-mono text-[var(--border-main)] uppercase tracking-wide">Phone: {addr.phone}</span>
                    <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
                      {addr.addressLine1}
                      {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                    </p>
                    <span className="block font-bold text-[var(--text-primary)]">{addr.city} • Postal Code {addr.postalCode}</span>
                  </div>
                </div>

                {/* Inline Editing Form directly under card */}
                {editingAddressId === addr.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="border-t border-[var(--border-soft)] pt-4 mt-2"
                  >
                    <form onSubmit={handleSubmitEdit(handleUpdate)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-pixel uppercase text-[var(--text-muted)] block mb-1">Label</label>
                          <input
                            {...registerEdit('label')}
                            className="pixel-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-pixel uppercase text-[var(--text-muted)] block mb-1">Name</label>
                          <input
                            {...registerEdit('fullName')}
                            className="pixel-input text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-pixel uppercase text-[var(--text-muted)] block mb-1">Phone</label>
                          <input
                            {...registerEdit('phone')}
                            className="pixel-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-pixel uppercase text-[var(--text-muted)] block mb-1">Address 1</label>
                          <input
                            {...registerEdit('addressLine1')}
                            className="pixel-input text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[10px] font-pixel uppercase text-[var(--text-muted)] block mb-1">Address 2</label>
                          <input
                            {...registerEdit('addressLine2')}
                            className="pixel-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-pixel uppercase text-[var(--text-muted)] block mb-1">City</label>
                          <input
                            {...registerEdit('city')}
                            className="pixel-input text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-pixel uppercase text-[var(--text-muted)] block mb-1">Postal</label>
                          <input
                            {...registerEdit('postalCode')}
                            className="pixel-input text-xs"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          {...registerEdit('isDefault')}
                          className="accent-[var(--border-main)]"
                        />
                        <span className="text-[10px] font-pixel uppercase text-[var(--text-muted)]">Default destination</span>
                      </div>

                      <div className="flex justify-end gap-2 pt-2.5 border-t border-[var(--border-soft)]">
                        <button
                          type="button"
                          onClick={() => setEditingAddressId(null)}
                          className="p-2 bg-[var(--bg-primary)] border border-[var(--border-soft)] text-[var(--text-muted)] text-[10px] font-pixel uppercase px-3 min-h-[36px] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="pixel-btn text-[10px] px-3 min-h-[36px] cursor-pointer"
                        >
                          Save Changes
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

    </div>
  );
}
