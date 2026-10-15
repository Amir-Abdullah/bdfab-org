'use client';

import { useState, useEffect } from 'react';
import { 
  Mail, 
  Search, 
  CheckCircle2, 
  ChevronRight, 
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
        return <span className="pixel-badge pixel-badge-cyan">NEW</span>;
      case 'IN_PROGRESS':
        return <span className="pixel-badge pixel-badge-gold">IN PROGRESS</span>;
      case 'RESOLVED':
        return <span className="pixel-badge pixel-badge-mint">RESOLVED</span>;
      case 'CLOSED':
        return <span className="pixel-badge">CLOSED</span>;
      default:
        return <span className="pixel-badge">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]" id="admin-contact-inquiries">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 pixel-box p-4 bg-[#1C1410] text-emerald-400 text-xs font-pixel uppercase flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="pixel-box p-6 bg-[#1C1410] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">MESSAGES DESK</span>
          <h1 className="text-2xl sm:text-3xl font-pixel font-bold text-white uppercase tracking-wide">
            Contact Inquiries
          </h1>
          <p className="text-gray-400 text-xs font-sans mt-0.5">
            Customer service communications, custom requests, and business leads.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-mono font-bold text-[#FF7A3D] bg-[#120D0A] px-3 py-1.5 border border-[var(--border-soft)]">
            {filteredInquiries.length} Total Messages
          </span>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 select-none">
          {INQUIRY_STATUSES.map((status) => (
            <button
              key={status}
              onClick={() => setActiveStatus(status)}
              className={`px-4 py-2 text-xs font-pixel uppercase tracking-wide transition-all border-2 cursor-pointer min-h-[40px] whitespace-nowrap ${
                activeStatus === status
                  ? 'bg-[#FF7A3D] text-white border-[#FF7A3D] shadow-[2px_2px_0px_#000]'
                  : 'bg-[#1C1410] border-[var(--border-soft)] text-gray-400 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex bg-[#120D0A] border-2 border-[var(--border-soft)] p-3 items-center gap-2 max-w-sm select-none">
          <Search className="w-4.5 h-4.5 text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search sender, subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none text-xs text-white focus:outline-none w-full placeholder-gray-500 font-sans"
          />
        </div>
      </div>

      {/* Inquiries Table / Cards */}
      {loading ? (
        <div className="pixel-box p-16 text-center bg-[#1C1410]">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent animate-spin mx-auto mb-3" />
          <p className="text-xs font-pixel text-white uppercase">Loading inquiries stream...</p>
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="pixel-box p-14 text-center bg-[#1C1410] max-w-md mx-auto space-y-3">
          <Mail className="w-10 h-10 text-gray-500 mx-auto" />
          <h3 className="font-pixel font-bold text-sm text-white uppercase">No inquiries found</h3>
          <p className="text-xs text-gray-400 font-sans">No contact inquiries match the current filter criteria.</p>
        </div>
      ) : (
        <div className="pixel-box overflow-hidden bg-[#1C1410]">
          <div className="overflow-x-auto select-none">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-soft)] text-[10px] font-pixel uppercase text-gray-400">
                  <th className="px-5 py-4">Sender & Contact</th>
                  <th className="px-5 py-4">Subject & Service</th>
                  <th className="px-5 py-4">Message Snippet</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono">
                {filteredInquiries.map((item) => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-5 py-4 font-sans">
                      <div className="font-bold text-white text-xs">{item.name}</div>
                      <div className="text-gray-400 text-[10px] font-mono">{item.email}</div>
                      {item.phone && <div className="text-gray-400 text-[10px] font-mono">{item.phone}</div>}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-bold text-white text-xs font-sans">{item.subject}</div>
                      <span className="inline-block mt-1 text-[10px] font-bold uppercase text-[#FF7A3D] bg-[#120D0A] px-2 py-0.5 border border-[var(--border-soft)]">
                        {item.serviceType || 'General'}
                      </span>
                    </td>
                    <td className="px-5 py-4 max-w-[280px]">
                      <p className="text-gray-400 text-xs truncate font-sans" title={item.message}>
                        {item.message}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-mono text-[10px] text-gray-400 whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => handleOpenDetail(item)}
                        className="pixel-btn text-[10px] py-1 px-3 inline-flex items-center gap-1 cursor-pointer min-h-[36px]"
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
          <>
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-3xs" onClick={() => setSelectedInquiry(null)} />
            <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="pixel-box p-6 sm:p-8 max-w-lg w-full bg-[#1C1410] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex justify-between items-start pb-3 border-b border-[var(--border-soft)]">
                  <div>
                    <h3 className="font-pixel font-bold text-sm text-white uppercase">{selectedInquiry.subject}</h3>
                    <p className="text-[10px] text-[#FF7A3D] font-mono">ID: {selectedInquiry.id}</p>
                  </div>
                  <button
                    onClick={() => setSelectedInquiry(null)}
                    className="p-1 text-gray-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-5 h-5 text-[#FF7A3D]" />
                  </button>
                </div>

                {/* Sender Details */}
                <div className="bg-[#120D0A] border border-[var(--border-soft)] p-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-pixel text-[10px] uppercase">Sender</span>
                    <span className="font-bold text-white font-sans">{selectedInquiry.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-pixel text-[10px] uppercase">Email</span>
                    <a href={`mailto:${selectedInquiry.email}`} className="font-mono text-[#FF7A3D] hover:underline">
                      {selectedInquiry.email}
                    </a>
                  </div>
                  {selectedInquiry.phone && (
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-pixel text-[10px] uppercase">Phone</span>
                      <span className="font-mono text-white">{selectedInquiry.phone}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-pixel text-[10px] uppercase">Service</span>
                    <span className="font-bold text-[#FF7A3D] uppercase text-[10px]">
                      {selectedInquiry.serviceType || 'General'}
                    </span>
                  </div>
                </div>

                {/* Message Content */}
                <div className="space-y-1">
                  <label className="text-[10px] font-pixel text-gray-400 uppercase tracking-wider block">Message</label>
                  <div className="p-3 bg-[#120D0A] border border-[var(--border-soft)] text-xs text-gray-200 leading-relaxed font-sans whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {selectedInquiry.message}
                  </div>
                </div>

                {/* Status & Admin Notes Form */}
                <form onSubmit={handleUpdateStatus} className="space-y-4 pt-2 border-t border-[var(--border-soft)]">
                  <div>
                    <label className="text-[10px] font-pixel text-gray-400 uppercase tracking-wider block mb-1">
                      Status State
                    </label>
                    <select
                      value={statusUpdate}
                      onChange={(e) => setStatusUpdate(e.target.value)}
                      className="pixel-input text-xs"
                    >
                      <option value="NEW">NEW - Unprocessed</option>
                      <option value="IN_PROGRESS">IN_PROGRESS - Reviewing / Contacting</option>
                      <option value="RESOLVED">RESOLVED - Handled & Replied</option>
                      <option value="CLOSED">CLOSED - Archived</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-pixel text-gray-400 uppercase tracking-wider block mb-1">
                      Internal Admin Notes
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Enter internal operator notes or call logs..."
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      className="pixel-input text-xs resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedInquiry(null)}
                      className="p-2.5 bg-[#120D0A] border border-[var(--border-soft)] text-gray-400 text-xs font-pixel uppercase px-3 min-h-[44px] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={updating}
                      className="pixel-btn text-xs px-4 min-h-[44px] cursor-pointer disabled:opacity-50"
                    >
                      {updating ? 'Saving...' : 'Save Updates'}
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
