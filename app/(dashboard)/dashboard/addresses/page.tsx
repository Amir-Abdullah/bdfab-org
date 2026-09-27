'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Home, Building, MapPin, Plus, Trash2, Edit2, AlertCircle, Check, Sparkles } from 'lucide-react';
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
  const [apiError, setApiError] = useState<string | null>(null);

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
    reset: resetEdit,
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
        // re-fetch or push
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
      return <Building className="w-5 h-5 text-[#FF7A3D]" />;
    }
    return <Home className="w-5 h-5 text-[#FF7A3D]" />;
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper Title Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-poppins font-black text-2xl text-[#5C3B28] tracking-tight">Saved Addresses</h2>
          <p className="text-xs text-gray-400 font-sans mt-0.5">Manage your shipping destinations and set default delivery structures.</p>
        </div>

        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setEditingAddressId(null);
          }}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#8B5E3C] hover:bg-[#FF7A3D] text-white text-xs font-bold rounded-xl transition-all hover:shadow-sm"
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
          className="bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-sm max-w-2xl"
        >
          <h3 className="font-poppins font-bold text-sm text-[#5C3B28] mb-4 flex items-center gap-1.5 border-b border-[#FFF7F0] pb-2">
            <Sparkles className="w-4 h-4 text-orange-500" /> New Shipping Destination Record
          </h3>

          <form onSubmit={handleSubmitAdd(handleCreate)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-1">Address Label *</label>
              <input
                {...registerAdd('label')}
                className="w-full bg-[#FFF7F0]/40 border border-[#F5E6D3] text-xs px-3.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                placeholder="e.g. Home, Work Office"
              />
              {errorsAdd.label && <p className="text-3xs text-red-500 mt-1 font-bold">{errorsAdd.label.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-1">Full Addressee Name *</label>
              <input
                {...registerAdd('fullName')}
                className="w-full bg-[#FFF7F0]/40 border border-[#F5E6D3] text-xs px-3.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                placeholder="Name"
              />
              {errorsAdd.fullName && <p className="text-3xs text-red-500 mt-1 font-bold">{errorsAdd.fullName.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-1">Contact Phone *</label>
              <input
                {...registerAdd('phone')}
                className="w-full bg-[#FFF7F0]/40 border border-[#F5E6D3] text-xs px-3.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                placeholder="Phone number"
              />
              {errorsAdd.phone && <p className="text-3xs text-red-500 mt-1 font-bold">{errorsAdd.phone.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-1">Address Line 1 *</label>
              <input
                {...registerAdd('addressLine1')}
                className="w-full bg-[#FFF7F0]/40 border border-[#F5E6D3] text-xs px-3.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                placeholder="Street address, house, holding"
              />
              {errorsAdd.addressLine1 && <p className="text-3xs text-red-500 mt-1 font-bold">{errorsAdd.addressLine1.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-1">Address Line 2 (Optional)</label>
              <input
                {...registerAdd('addressLine2')}
                className="w-full bg-[#FFF7F0]/40 border border-[#F5E6D3] text-xs px-3.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                placeholder="Level, suite, neighborhood"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-1">City *</label>
                <input
                  {...registerAdd('city')}
                  className="w-full bg-[#FFF7F0]/40 border border-[#F5E6D3] text-xs px-3.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                />
                {errorsAdd.city && <p className="text-3xs text-red-500 mt-1 font-bold">{errorsAdd.city.message}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase text-gray-400 tracking-wider mb-1">Postal Code *</label>
                <input
                  {...registerAdd('postalCode')}
                  className="w-full bg-[#FFF7F0]/40 border border-[#F5E6D3] text-xs px-3.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
                  placeholder="e.g. 1215"
                />
                {errorsAdd.postalCode && <p className="text-3xs text-red-500 mt-1 font-bold">{errorsAdd.postalCode.message}</p>}
              </div>
            </div>

            <div className="md:col-span-2 flex items-center justify-between bg-[#FFF7F0]/50 p-3 rounded-2xl border border-[#F5E6D3]">
              <div>
                <span className="text-xs font-bold text-[#5C3B28] block">Set as Default Address</span>
                <span className="text-4xs text-gray-400 block font-sans">Use automatically for all upcoming mechanical quote fulfillments.</span>
              </div>
              <input
                type="checkbox"
                {...registerAdd('isDefault')}
                className="w-5 h-5 rounded accent-[#FF7A3D] cursor-pointer"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-5 py-2 border border-[#F5E6D3] hover:bg-[#FFF7F0] text-[#8B5E3C] text-xs font-bold rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-[#8B5E3C] hover:bg-[#FF7A3D] text-white text-xs font-bold rounded-xl transition-all"
              >
                Save Address
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Addresses rendering lists */}
      {loading ? (
        <div className="bg-white border border-[#F5E6D3] rounded-3xl p-12 text-center">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs font-bold text-[#FF7A3D]">Indexing shipping directories...</p>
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
                className="bg-white border border-[#F5E6D3] hover:border-[#FF7A3D]/40 rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-4"
              >
                
                {/* Upper line card details header */}
                <div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="p-2 border border-[#F5E6D3] bg-[#FFF7F0] rounded-xl">
                        {renderIcon(addr.label)}
                      </div>
                      <div>
                        <h4 className="font-poppins font-bold text-xs text-[#5C3B28]">{addr.label}</h4>
                        {addr.isDefault && (
                          <span className="inline-flex items-center gap-0.5 text-[8px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full mt-1">
                            <Check className="w-2.5 h-2.5 stroke-[3]" /> Default Dest
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Manage actions buttons in the top-right */}
                    <div className="flex gap-1">
                      <button
                        onClick={() => startEditing(addr)}
                        className="p-2 text-gray-400 hover:text-[#FF7A3D] hover:bg-orange-50 rounded-xl transition-all cursor-pointer"
                        title="Edit entry"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(addr.id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Render parameters */}
                  <div className="mt-5 space-y-1.5 text-xs text-gray-500 font-sans pl-1.5">
                    <span className="font-bold text-[#5C3B28] block">{addr.fullName}</span>
                    <span className="block text-3xs font-semibold text-[#8B5E3C] uppercase tracking-wide">Phone: {addr.phone}</span>
                    <p className="mt-2 text-gray-400 leading-relaxed font-normal">
                      {addr.addressLine1}
                      {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                    </p>
                    <span className="block font-semibold text-gray-600">{addr.city} • Postal Code {addr.postalCode}</span>
                  </div>
                </div>

                {/* Inline Editing Form directly under card */}
                {editingAddressId === addr.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="border-t border-[#FFF7F0] pt-4 mt-2"
                  >
                    <form onSubmit={handleSubmitEdit(handleUpdate)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-4xs font-bold uppercase text-gray-400 block mb-1">Label</label>
                          <input
                            {...registerEdit('label')}
                            className="bg-[#FFF7F0]/40 border border-[#F5E6D3] text-3xs px-2.5 py-1.5 rounded-lg w-full focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-4xs font-bold uppercase text-gray-400 block mb-1">Name</label>
                          <input
                            {...registerEdit('fullName')}
                            className="bg-[#FFF7F0]/40 border border-[#F5E6D3] text-3xs px-2.5 py-1.5 rounded-lg w-full focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-4xs font-bold uppercase text-gray-400 block mb-1">Phone</label>
                          <input
                            {...registerEdit('phone')}
                            className="bg-[#FFF7F0]/40 border border-[#F5E6D3] text-3xs px-2.5 py-1.5 rounded-lg w-full focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-4xs font-bold uppercase text-gray-400 block mb-1">Address 1</label>
                          <input
                            {...registerEdit('addressLine1')}
                            className="bg-[#FFF7F0]/40 border border-[#F5E6D3] text-3xs px-2.5 py-1.5 rounded-lg w-full focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-4xs font-bold uppercase text-gray-400 block mb-1">Address 2</label>
                          <input
                            {...registerEdit('addressLine2')}
                            className="bg-[#FFF7F0]/40 border border-[#F5E6D3] text-3xs px-2.5 py-1.5 rounded-lg w-full focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-4xs font-bold uppercase text-gray-400 block mb-1">City</label>
                          <input
                            {...registerEdit('city')}
                            className="bg-[#FFF7F0]/40 border border-[#F5E6D3] text-3xs px-2.5 py-1.5 rounded-lg w-full focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-4xs font-bold uppercase text-gray-400 block mb-1">Postal</label>
                          <input
                            {...registerEdit('postalCode')}
                            className="bg-[#FFF7F0]/40 border border-[#F5E6D3] text-3xs px-2.5 py-1.5 rounded-lg w-full focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          {...registerEdit('isDefault')}
                          className="accent-[#FF7A3D]"
                        />
                        <span className="text-4xs font-bold text-gray-400">Default and recurring destination</span>
                      </div>

                      <div className="flex justify-end gap-2 pt-2.5 border-t border-[#FFF7F0]/50">
                        <button
                          type="button"
                          onClick={() => setEditingAddressId(null)}
                          className="px-3 py-1 border border-[#F5E6D3] text-[#8B5E3C] text-[10px] font-bold rounded-lg"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1 bg-[#8B5E3C] text-white text-[10px] font-bold rounded-lg"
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
