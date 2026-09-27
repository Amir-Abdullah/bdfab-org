'use client';

import { useState, useEffect } from 'react';
import { 
  Mail, 
  Search, 
  Clock, 
  User, 
  Phone, 
  CheckCircle2, 
  AlertCircle, 
  MessageSquare, 
  Sparkles,
  ExternalLink,
  ChevronRight,
  Filter,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';

const INQUIRY_STATUSES = ['ALL', 'NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export default function AdminContactInquiriesPage() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Detail Modal & Action
  const [selectedInquiry, setSelectedInquiry] = useState<any | null>(null);
  const [statusUpdate, setStatusUpdate] = useState('NEW');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchInquiries = async (isRefetch = false) => {
    if (isRefetch) setLoading(true);
    try {
      const qParam = activeStatus !== 'ALL' ? `?status=${activeStatus}` : '';
      const res = await apiClient.get(`/contact${qParam}`);
      if (res.data?.success && res.data.data) {
        setInquiries(res.data.data);
      } else {
        setInquiries([]);
      }
    } catch (err) {
      console.warn('Failed to fetch contact inquiries:', err);
      setInquiries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries(false);
  }, [activeStatus]);

  const handleOpenDetail = (item: any) => {
    setSelectedInquiry(item);
    setStatusUpdate(item.status || 'NEW');
    setAdminNotes(item.adminNotes || '');
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiry) return;
    setUpdating(true);

    try {
      const res = await apiClient.patch(`/contact/${selectedInquiry.id}`, {
        status: statusUpdate,
        adminNotes: adminNotes,
      });

      if (res.data?.success) {
        setToastMessage(`Inquiry status updated to ${statusUpdate}`);
        fetchInquiries(false);
        setSelectedInquiry(null);
      }
    } catch (err: any) {
      console.error('Failed to update inquiry:', err);
      setToastMessage('Error updating inquiry status');
    } finally {
      setUpdating(false);
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const filteredInquiries = inquiries.filter((item) => {
    const q = searchQuery.toLowerCase();
    const nameMatch = (item.name || '').toLowerCase().includes(q);
    const emailMatch = (item.email || '').toLowerCase().includes(q);
    const subjectMatch = (item.subject || '').toLowerCase().includes(q);
    const messageMatch = (item.message || '').toLowerCase().includes(q);
    return nameMatch || emailMatch || subjectMatch || messageMatch;
  });

  const getStatusBadge = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'NEW':
        return <span className="px-2.5 py-1 text-2xs font-bold rounded-full bg-blue-50 text-blue-600 border border-blue-200">NEW</span>;
      case 'IN_PROGRESS':
        return <span className="px-2.5 py-1 text-2xs font-bold rounded-full bg-amber-50 text-amber-600 border border-amber-200">IN PROGRESS</span>;
      case 'RESOLVED':
        return <span className="px-2.5 py-1 text-2xs font-bold rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">RESOLVED</span>;
      case 'CLOSED':
        return <span className="px-2.5 py-1 text-2xs font-bold rounded-full bg-gray-50 text-gray-500 border border-gray-200">CLOSED</span>;
      default:
        return <span className="px-2.5 py-1 text-2xs font-bold rounded-full bg-gray-50 text-gray-600">{status}</span>;
    }
  };

  return (
    <div className="space-y-8" id="admin-contact-inquiries">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 bg-[#8B5E3C] text-white text-xs font-semibold py-3 px-5 rounded-xl shadow-lg border border-[#F5E6D3]/20 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#FFF7F0]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-poppins font-extrabold text-[#5C3B28] tracking-tight">Contact Inquiries</h1>
          <p className="text-gray-500 text-xs">Review customer service inquiries, custom design requests, and business leads.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-[#8B5E3C] bg-[#FFF7F0] px-3 py-1.5 rounded-lg border border-[#F5E6D3]">
            {filteredInquiries.length} Total Messages
          </span>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-white border border-[#F5E6D3] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
          {INQUIRY_STATUSES.map((status) => (
            <button
              key={status}
              onClick={() => setActiveStatus(status)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeStatus === status
                  ? 'bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white shadow-xs'
                  : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search sender, subject or text..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FCF8F5] border border-[#F5E6D3] rounded-xl pl-9 pr-4 py-2 text-xs text-[#5C3B28] placeholder-gray-400 focus:outline-hidden focus:border-[#FF7A3D]"
          />
        </div>
      </div>

      {/* Inquiries Table / Cards */}
      {loading ? (
        <div className="bg-white border border-[#F5E6D3] rounded-2xl p-16 text-center">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-bold text-gray-400 font-mono">Loading inquiries stream...</p>
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="bg-white border border-[#F5E6D3] rounded-2xl p-16 text-center max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#FFF7F0] text-[#FF7A3D] flex items-center justify-center mx-auto border border-[#F5E6D3]">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="font-poppins font-bold text-sm text-[#5C3B28]">No inquiries found</h3>
          <p className="text-gray-400 text-xs">No contact inquiries match the current filter criteria.</p>
        </div>
      ) : (
        <div className="bg-white border border-[#F5E6D3] rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#5C3B28]">
              <thead className="bg-[#FFF7F0] border-b border-[#F5E6D3] text-[11px] font-bold text-[#8B5E3C] uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Sender & Contact</th>
                  <th className="px-6 py-4">Subject & Service</th>
                  <th className="px-6 py-4">Message Snippet</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FCF8F5]">
                {filteredInquiries.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FFFDFB] transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-sm text-[#5C3B28]">{item.name}</div>
                      <div className="text-gray-400 text-[11px] font-mono">{item.email}</div>
                      {item.phone && <div className="text-gray-400 text-3xs font-mono">{item.phone}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-xs text-[#5C3B28]">{item.subject}</div>
                      <span className="inline-block mt-1 text-[10px] font-bold uppercase text-[#8B5E3C] bg-[#F5E6D3]/50 px-2 py-0.5 rounded">
                        {item.serviceType || 'General'}
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-[280px]">
                      <p className="text-gray-500 text-xs truncate" title={item.message}>
                        {item.message}
                      </p>
                    </td>
                    <td className="px-6 py-4 font-mono text-[11px] text-gray-400 whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleOpenDetail(item)}
                        className="px-3.5 py-1.5 bg-[#FFF7F0] hover:bg-[#8B5E3C] text-[#8B5E3C] hover:text-white border border-[#F5E6D3] rounded-xl font-bold text-xs transition-all cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>View</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inquiry Detail & Status Update Modal */}
      <AnimatePresence>
        {selectedInquiry && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-[#F5E6D3] rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-[#FFF7F0] rounded-2xl text-[#8B5E3C] border border-[#F5E6D3]">
                    <Mail className="w-6 h-6 text-[#FF7A3D]" />
                  </div>
                  <div>
                    <h3 className="font-poppins font-black text-lg text-[#5C3B28]">{selectedInquiry.subject}</h3>
                    <p className="text-3xs text-gray-400 font-mono">ID: {selectedInquiry.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedInquiry(null)}
                  className="p-1.5 text-gray-400 hover:text-[#5C3B28] hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Sender Details */}
              <div className="bg-[#FFF7F0]/60 border border-[#F5E6D3] rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400 font-bold uppercase text-3xs">Sender Name</span>
                  <span className="font-bold text-[#5C3B28]">{selectedInquiry.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400 font-bold uppercase text-3xs">Email Address</span>
                  <a href={`mailto:${selectedInquiry.email}`} className="font-mono text-[#FF7A3D] font-bold hover:underline">
                    {selectedInquiry.email}
                  </a>
                </div>
                {selectedInquiry.phone && (
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-bold uppercase text-3xs">Phone</span>
                    <span className="font-mono text-[#5C3B28]">{selectedInquiry.phone}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-400 font-bold uppercase text-3xs">Service Category</span>
                  <span className="font-bold text-[#8B5E3C] uppercase text-[10px] bg-orange-100/50 px-2 py-0.5 rounded">
                    {selectedInquiry.serviceType || 'General'}
                  </span>
                </div>
              </div>

              {/* Message Content */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-[#8B5E3C] uppercase tracking-wider block">Message Content</label>
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {selectedInquiry.message}
                </div>
              </div>

              {/* Status & Admin Notes Form */}
              <form onSubmit={handleUpdateStatus} className="space-y-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="text-[11px] font-bold text-[#8B5E3C] uppercase tracking-wider block mb-1.5">
                    Update Processing Status
                  </label>
                  <select
                    value={statusUpdate}
                    onChange={(e) => setStatusUpdate(e.target.value)}
                    className="w-full bg-[#FCF8F5] border border-[#F5E6D3] rounded-xl px-3.5 py-2.5 text-xs text-[#5C3B28] font-bold focus:outline-hidden focus:border-[#FF7A3D]"
                  >
                    <option value="NEW">NEW - Unprocessed</option>
                    <option value="IN_PROGRESS">IN_PROGRESS - Reviewing / Contacting</option>
                    <option value="RESOLVED">RESOLVED - Handled & Replied</option>
                    <option value="CLOSED">CLOSED - Archived</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#8B5E3C] uppercase tracking-wider block mb-1.5">
                    Internal Admin Notes
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter internal operator notes or call logs..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="w-full bg-[#FCF8F5] border border-[#F5E6D3] rounded-xl p-3 text-xs text-[#5C3B28] placeholder-gray-400 focus:outline-hidden focus:border-[#FF7A3D]"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedInquiry(null)}
                    className="px-4 py-2.5 border border-gray-200 text-gray-600 font-bold text-xs rounded-xl hover:bg-gray-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-6 py-2.5 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white font-bold text-xs rounded-xl hover:shadow-md transition-all cursor-pointer disabled:opacity-50"
                  >
                    {updating ? 'Saving...' : 'Save Updates'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
