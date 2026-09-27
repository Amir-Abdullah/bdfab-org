'use client';

import { useState, useEffect } from 'react';
import { CreditCard, Search, ArrowUpRight, TrendingUp, HelpCircle, CheckCircle } from 'lucide-react';
import apiClient from '@/lib/api-client';

const MOCK_TRANSACTIONS = [
  { id: 'TXN-90284', orderId: 'ORD-9482', customer: 'Imtiaz Rezwan', date: '2026-06-02T10:05:00Z', amount: 4750, gateway: 'SSLCommerz (Card)', status: 'COMPLETED' },
  { id: 'TXN-89283', orderId: 'ORD-8271', customer: 'Nafis Ahmed', date: '2026-05-28T14:32:00Z', amount: 1200, gateway: 'bKash Wallet', status: 'COMPLETED' },
  { id: 'TXN-73928', orderId: 'ORD-7192', customer: 'Rakibul Hasan', date: '2026-05-15T09:12:00Z', amount: 8900, gateway: 'COD Buffer', status: 'PENDING' },
  { id: 'TXN-69281', orderId: 'ORD-6218', customer: 'Tanvir Hossain', date: '2026-05-10T11:18:00Z', amount: 3400, gateway: 'SSLCommerz (Card)', status: 'COMPLETED' },
  { id: 'TXN-59281', orderId: 'ORD-5192', customer: 'Sajid Islam', date: '2026-05-08T17:21:00Z', amount: 6100, gateway: 'Nagad Pay', status: 'COMPLETED' },
  { id: 'TXN-49271', orderId: 'ORD-4190', customer: 'Ziaul Hoque', date: '2026-05-05T08:00:00Z', amount: 800, gateway: 'COD Buffer', status: 'PENDING' },
  { id: 'TXN-38291', orderId: 'ORD-3120', customer: 'Farhana Chowdhury', date: '2026-05-02T13:42:00Z', amount: 14500, gateway: 'SSLCommerz (Card)', status: 'COMPLETED' },
  { id: 'TXN-10291', orderId: 'ORD-1002', customer: 'Kazi Mahbub', date: '2026-04-20T11:45:00Z', amount: 3500, gateway: 'bKash Wallet', status: 'FAILED' }
];

const CHIPS_LIST = ['ALL', 'COMPLETED', 'PENDING', 'FAILED', 'REFUNDED'];

export default function AdminTransactionsLedgerPage() {
  const [transactions, setTransactions] = useState<any[]>(MOCK_TRANSACTIONS);
  const [loading, setLoading] = useState(true);
  const [activeChip, setActiveChip] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTransactions = async (isRefetch = false) => {
    if (isRefetch) {
      setLoading(true);
    }
    try {
      const res = await apiClient.get('/transactions');
      if (res.data?.success && res.data.data) {
        setTransactions(res.data.data);
      } else {
        setTransactions(MOCK_TRANSACTIONS);
      }
    } catch (e) {
      console.log('Admin transactions fetch failed, using mock ledger catalog.');
      setTransactions(MOCK_TRANSACTIONS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      fetchTransactions(false);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const getStatusBadge = (status: string) => {
    let style = '';
    switch (status.toUpperCase()) {
      case 'COMPLETED':
        style = 'bg-emerald-500/15 border-emerald-500/30 text-emerald-450';
        break;
      case 'PENDING':
        style = 'bg-yellow-500/15 border-yellow-500/30 text-yellow-500';
        break;
      case 'FAILED':
        style = 'bg-red-500/15 border-red-500/30 text-red-500';
        break;
      case 'REFUNDED':
        style = 'bg-blue-500/15 border-blue-500/30 text-blue-400';
        break;
      default:
        style = 'bg-gray-500/15 border-gray-500/30 text-gray-400';
    }
    return (
      <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${style}`}>
        {status}
      </span>
    );
  };

  // Searching & Filter chips combination
  const filteredTxns = transactions.filter((t) => {
    // search filter keyword
    const customerMatch = t.customer.toLowerCase().includes(searchQuery.toLowerCase());
    const idMatch = t.id.toLowerCase().includes(searchQuery.toLowerCase());
    const orderMatch = t.orderId.toLowerCase().includes(searchQuery.toLowerCase());
    const searchPassed = customerMatch || idMatch || orderMatch;

    // chip status match
    const statusPassed = activeChip === 'ALL' || t.status.toUpperCase() === activeChip;

    return searchPassed && statusPassed;
  });

  // Calculate some basic values
  const totalSuccessAmm = transactions
    .filter(t => t.status === 'COMPLETED')
    .reduce((sum, current) => sum + current.amount, 0);

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper header details */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-poppins font-black text-2xl text-[#FFF7F0] tracking-tight">Financial Ledger Logs</h2>
          <p className="text-3xs text-gray-500 font-mono tracking-widest mt-0.5 uppercase">SSLCOMMERZ DISBURSEMENT logs • AUDIT CHECKOUT TRACES</p>
        </div>

        {/* Aggregated Revenue stats */}
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-2xl px-5 py-3 flex items-center gap-3 select-none">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-gray-500 block leading-tight">Total Settled Receipts</span>
            <span className="text-sm font-mono font-black text-emerald-450">{totalSuccessAmm.toLocaleString()} BDT</span>
          </div>
        </div>

      </div>

      {/* Filter chips toolbar */}
      <div className="flex flex-wrap gap-2 select-none">
        {CHIPS_LIST.map((chip) => (
          <button
            key={chip}
            onClick={() => setActiveChip(chip)}
            className={`px-4 py-2 text-xs font-bold transition-all rounded-lg border cursor-pointer ${
              activeChip === chip
                ? 'bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white border-transparent'
                : 'bg-[#2A1F1A] border-[rgba(255,122,61,0.15)] text-[#FFF7F0]/70 hover:bg-[#1C1410]'
            }`}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Search utility */}
      <div className="flex bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-2xl p-3 items-center gap-2 max-w-sm select-none">
        <Search className="w-4.5 h-4.5 text-gray-400 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Lookup TXN, Order number, or billing names..."
          className="bg-transparent border-none text-xs text-[#FFF7F0] focus:outline-none w-full placeholder-gray-500 font-sans"
        />
      </div>

      {/* Transactions Data Card component */}
      {loading ? (
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-16 text-center select-none">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs font-bold text-[#FF7A3D]">Reconciling bank transaction charts...</p>
        </div>
      ) : filteredTxns.length === 0 ? (
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] p-12 text-center rounded-3xl select-none">
          <HelpCircle className="w-10 h-10 text-gray-500 mx-auto mb-3" />
          <h3 className="font-poppins font-bold text-sm text-[#FFF7F0]">No receipt indices matching</h3>
          <span className="text-[10px] text-gray-500 font-mono block mt-1 uppercase">Null financial query trace</span>
        </div>
      ) : (
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl overflow-hidden shadow-sm select-none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[rgba(255,122,61,0.1)] text-3xs font-extrabold uppercase text-gray-500 tracking-wider">
                  <th className="p-5 text-left">Internal Transaction ID</th>
                  <th className="p-5 text-left">Associated Order ID</th>
                  <th className="p-5 text-left">Clearing Customer</th>
                  <th className="p-5 text-center">Settlement Timestamp</th>
                  <th className="p-5 text-right">Settled Amount BDT</th>
                  <th className="p-5 text-center">Receipt channel / Gateway</th>
                  <th className="p-5 text-center">Ledger Clearance status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(255,122,61,0.06)] font-sans text-xs">
                {filteredTxns.map((t) => (
                  <tr key={t.id} className="hover:bg-white/2 transition-all">
                    
                    {/* Txn ID */}
                    <td className="p-5 font-mono font-bold text-gray-300">{t.id}</td>

                    {/* Associated Order ID */}
                    <td className="p-5 font-mono font-black text-[#FF7A3D]">{t.orderId}</td>

                    {/* Customer Name */}
                    <td className="p-5 text-[#FFF7F0] font-bold">{t.customer}</td>

                    {/* DateTime stamp */}
                    <td className="p-5 text-center text-gray-400 text-3xs font-mono">
                      {new Date(t.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })} • {new Date(t.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </td>

                    {/* Settled amount */}
                    <td className="p-5 text-right font-mono font-black text-[#FFF7F0]">{t.amount.toFixed(2)}</td>

                    {/* Gateway label */}
                    <td className="p-5 text-center font-mono font-bold text-3xs text-[#FF7A3D]">{t.gateway}</td>

                    {/* Status badge */}
                    <td className="p-5 text-center">{getStatusBadge(t.status)}</td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
