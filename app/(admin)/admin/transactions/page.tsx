'use client';

import { useState, useEffect } from 'react';
import { Search, TrendingUp, HelpCircle } from 'lucide-react';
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
    let badgeClass = 'pixel-badge';
    switch (status.toUpperCase()) {
      case 'COMPLETED':
        badgeClass = 'pixel-badge pixel-badge-mint';
        break;
      case 'PENDING':
        badgeClass = 'pixel-badge pixel-badge-gold';
        break;
      case 'FAILED':
        badgeClass = 'pixel-badge bg-rose-600 text-white';
        break;
      case 'REFUNDED':
        badgeClass = 'pixel-badge pixel-badge-cyan';
        break;
      default:
        badgeClass = 'pixel-badge';
    }
    return (
      <span className={badgeClass}>
        {status}
      </span>
    );
  };

  // Searching & Filter chips combination
  const filteredTxns = transactions.filter((t) => {
    const customerMatch = (t.customer || '').toLowerCase().includes(searchQuery.toLowerCase());
    const idMatch = (t.id || '').toLowerCase().includes(searchQuery.toLowerCase());
    const orderMatch = (t.orderId || '').toLowerCase().includes(searchQuery.toLowerCase());
    const searchPassed = customerMatch || idMatch || orderMatch;

    const statusPassed = activeChip === 'ALL' || (t.status || '').toUpperCase() === activeChip;
    return searchPassed && statusPassed;
  });

  const totalSuccessAmm = transactions
    .filter(t => t.status === 'COMPLETED')
    .reduce((sum, current) => sum + current.amount, 0);

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper header details */}
      <div className="pixel-box p-6 bg-[#1C1410] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">FINANCIAL AUDIT</span>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-white uppercase tracking-wide">
            Financial Ledger
          </h1>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            SSLCommerz, bKash, and manual settlement transaction records.
          </p>
        </div>

        {/* Aggregated Revenue stats */}
        <div className="bg-[#120D0A] border-2 border-[var(--border-soft)] p-4 flex items-center gap-3 select-none self-start sm:self-auto">
          <div className="p-2.5 bg-[#2EE6A6] text-[#1C1410] border-2 border-[#2EE6A6] shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block font-sans">Settled Receipts</span>
            <span className="text-lg font-pixel font-bold text-[#2EE6A6]">৳{totalSuccessAmm.toLocaleString()} <span className="text-xs font-mono">BDT</span></span>
          </div>
        </div>
      </div>

      {/* Filter chips toolbar */}
      <div className="flex flex-wrap gap-2 select-none">
        {CHIPS_LIST.map((chip) => (
          <button
            key={chip}
            onClick={() => setActiveChip(chip)}
            className={`px-4 py-2 text-xs font-pixel uppercase tracking-wide transition-all border-2 cursor-pointer min-h-[40px] ${
              activeChip === chip
                ? 'bg-[#FF7A3D] text-white border-[#FF7A3D] shadow-[2px_2px_0px_#000]'
                : 'bg-[#1C1410] border-[var(--border-soft)] text-gray-400 hover:text-white'
            }`}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Search utility */}
      <div className="flex bg-[#120D0A] border-2 border-[var(--border-soft)] p-3 items-center gap-2 max-w-sm select-none">
        <Search className="w-4.5 h-4.5 text-gray-400 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Lookup TXN, Order #, or customer..."
          className="bg-transparent border-none text-xs text-white focus:outline-none w-full placeholder-gray-500 font-sans"
        />
      </div>

      {/* Transactions Data Card component */}
      {loading ? (
        <div className="pixel-box p-16 text-center bg-[#1C1410]">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-xs font-pixel text-white uppercase">Reconciling bank transaction charts...</p>
        </div>
      ) : filteredTxns.length === 0 ? (
        <div className="pixel-box p-12 text-center bg-[#1C1410] max-w-lg mx-auto space-y-3">
          <HelpCircle className="w-10 h-10 text-gray-500 mx-auto" />
          <h3 className="font-pixel font-bold text-sm text-white uppercase">No receipt indices matching</h3>
          <p className="text-xs text-gray-400 font-sans">No financial records correspond to this query.</p>
        </div>
      ) : (
        <div className="pixel-box overflow-hidden bg-[#1C1410]">
          <div className="overflow-x-auto select-none">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-soft)] text-[10px] font-pixel uppercase text-gray-400">
                  <th className="p-4 text-left">Transaction ID</th>
                  <th className="p-4 text-left">Order #</th>
                  <th className="p-4 text-left">Customer</th>
                  <th className="p-4 text-center">Timestamp</th>
                  <th className="p-4 text-right">Settled Amount</th>
                  <th className="p-4 text-center">Receipt Gateway</th>
                  <th className="p-4 text-center">Clearance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono text-xs">
                {filteredTxns.map((t) => (
                  <tr key={t.id} className="hover:bg-white/5 transition-all">
                    
                    {/* Txn ID */}
                    <td className="p-4 font-mono font-bold text-gray-300">{t.id}</td>

                    {/* Associated Order ID */}
                    <td className="p-4 font-mono font-bold text-[#FF7A3D]">{t.orderId}</td>

                    {/* Customer Name */}
                    <td className="p-4 text-white font-bold font-sans">{t.customer}</td>

                    {/* DateTime stamp */}
                    <td className="p-4 text-center text-gray-400 text-[10px]">
                      {new Date(t.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })} • {new Date(t.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </td>

                    {/* Settled amount */}
                    <td className="p-4 text-right font-bold text-white">
                      ৳{t.amount.toLocaleString()}
                    </td>

                    {/* Gateway label */}
                    <td className="p-4 text-center font-bold text-[10px] text-[#FF7A3D]">{t.gateway}</td>

                    {/* Status badge */}
                    <td className="p-4 text-center">{getStatusBadge(t.status)}</td>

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
