import React, { useState, useEffect } from 'react';
import {
  Activity,
  DollarSign,
  ShoppingBag,
  Users,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileText,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { Invoice, NotificationMessage, OrderTransaction } from '../types';
import { calculateRevenueMetrics } from '../utils/billing';
import { InvoiceModal } from './InvoiceModal';
import { SellerMessagesPanel } from './SellerMessagesPanel';

export const TransactionDashboard: React.FC = () => {
  const { showToast } = useShop();
  const [transactions, setTransactions] = useState<OrderTransaction[]>([]);
  const [sellerMessages, setSellerMessages] = useState<NotificationMessage[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [liveMode, setLiveMode] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    if (!liveMode) return;
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, [liveMode]);

  const fetchDashboardData = async () => {
    try {
      const [txRes, msgRes, invRes] = await Promise.all([
        fetch('/api/transactions'),
        fetch('/api/messages?recipientRole=VENDOR'),
        fetch('/api/invoices'),
      ]);
      const [txData, msgData, invData] = await Promise.all([
        txRes.json(),
        msgRes.json(),
        invRes.json(),
      ]);
      setTransactions(Array.isArray(txData) ? txData : []);
      setSellerMessages(Array.isArray(msgData) ? msgData : []);
      setInvoices(Array.isArray(invData) ? invData : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkMessageRead = async (id: number) => {
    try {
      await fetch(`/api/messages/${id}/read`, { method: 'PATCH' });
      setSellerMessages(prev => prev.map(m => (m.id === id ? { ...m, read: true } : m)));
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await fetch('/api/messages/read-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientRole: 'VENDOR' }),
      });
      setSellerMessages(prev => prev.map(m => ({ ...m, read: true })));
      showToast('All seller messages marked as read');
    } catch (e) {
      console.error(e);
    }
  };

  const handleViewInvoiceByNumber = (invoiceNumber: string) => {
    const match = invoices.find(inv => inv.invoiceNumber === invoiceNumber);
    if (match) {
      setSelectedInvoice(match);
    } else {
      showToast('Invoice not found');
    }
  };

  const filteredTransactions = transactions.filter(tx => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      tx.id.toString().includes(q) ||
      (tx.invoiceNumber || '').toLowerCase().includes(q) ||
      (tx.User?.name || '').toLowerCase().includes(q) ||
      (tx.User?.email || '').toLowerCase().includes(q) ||
      (tx.paymentMethod || '').toLowerCase().includes(q) ||
      (tx.failureReason || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const metrics = calculateRevenueMetrics(transactions);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-[#111827] text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
            <Activity className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold">Real-Time Transactions Dashboard</h1>
              <span className="px-2.5 py-0.5 bg-green-500 text-white text-[10px] font-bold rounded-full uppercase flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-white animate-ping" /> Live Tracking
              </span>
            </div>
            <p className="text-sm text-gray-400">
              Monitor completed payments, auto-generated invoices, failed attempts (insufficient funds), and seller alerts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              fetchDashboardData();
              showToast('Transactions refreshed');
            }}
            className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-4 h-4" /> Refresh Feed
          </button>
          <button
            type="button"
            onClick={() => setLiveMode(!liveMode)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              liveMode ? 'bg-[#2563EB] text-white' : 'bg-gray-800 text-gray-300'
            }`}
          >
            {liveMode ? 'Live Polling ON' : 'Polling OFF'}
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-[#16A34A] flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Collected Revenue</p>
            <p className="text-2xl font-bold text-[#111827]">${metrics.totalRevenue.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Completed Orders</p>
            <p className="text-2xl font-bold text-[#111827]">{metrics.completedCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-[#EF4444] flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Failed (Insufficient Funds)</p>
            <p className="text-2xl font-bold text-[#111827]">{metrics.failedCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Average Paid Order</p>
            <p className="text-2xl font-bold text-[#111827]">${metrics.avgOrderValue.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            aria-label="Search transactions"
            placeholder="Search ID, invoice, customer, payment..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:border-[#2563EB]"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-[#6B7280] font-medium">Status:</span>
          {['ALL', 'COMPLETED', 'FAILED', 'PROCESSING', 'PENDING'].map(st => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                statusFilter === st ? 'bg-[#2563EB] text-white' : 'bg-gray-100 text-[#6B7280] hover:bg-gray-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100 space-y-6">
        <h3 className="text-lg font-bold text-[#111827]">Live Transactions Log</h3>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-2xl" />
            ))}
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <div className="w-16 h-16 bg-blue-50 text-[#2563EB] rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-[#111827]">No transactions found</h4>
            <p className="text-sm text-[#6B7280]">
              Transactions will appear here in real time as customers complete or attempt purchases.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-[#6B7280] font-semibold uppercase">
                  <th className="pb-3 px-4">Order / Invoice</th>
                  <th className="pb-3 px-4">Customer</th>
                  <th className="pb-3 px-4">Items</th>
                  <th className="pb-3 px-4">Payment</th>
                  <th className="pb-3 px-4">Total</th>
                  <th className="pb-3 px-4">Status</th>
                  <th className="pb-3 px-4">Timestamp</th>
                  <th className="pb-3 px-4 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredTransactions.map(tx => {
                  const isFailed = tx.status === 'FAILED' || tx.paymentStatus === 'FAILED';
                  const isCompleted = tx.status === 'COMPLETED' || tx.paymentStatus === 'PAID';
                  return (
                    <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4">
                        <p className="font-bold text-[#2563EB]">#{tx.id}</p>
                        {tx.invoiceNumber && (
                          <p className="text-[11px] text-[#6B7280]">{tx.invoiceNumber}</p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-semibold text-[#111827]">{tx.User?.name || 'Customer'}</p>
                        <p className="text-xs text-[#6B7280]">{tx.User?.email || 'N/A'}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 bg-gray-100 text-[#111827] text-xs font-semibold rounded-lg">
                          {tx.items?.length || 1} item(s)
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs font-semibold text-[#6B7280]">
                        {tx.paymentMethodLabel || tx.paymentMethod}
                      </td>
                      <td className="py-4 px-4 font-bold text-[#111827]">${Number(tx.totalAmount).toFixed(2)}</td>
                      <td className="py-4 px-4">
                        {isFailed ? (
                          <div>
                            <span className="px-2.5 py-1 bg-red-50 text-[#EF4444] text-xs font-bold rounded-lg uppercase inline-flex items-center gap-1 w-max">
                              <AlertCircle className="w-3.5 h-3.5" /> FAILED
                            </span>
                            {tx.failureReason && (
                              <span className="block text-[11px] text-[#EF4444] mt-1">{tx.failureReason}</span>
                            )}
                          </div>
                        ) : isCompleted ? (
                          <span className="px-2.5 py-1 bg-green-50 text-[#16A34A] text-xs font-bold rounded-lg uppercase inline-flex items-center gap-1 w-max">
                            <CheckCircle2 className="w-3.5 h-3.5" /> {tx.status}
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-blue-50 text-[#2563EB] text-xs font-bold rounded-lg uppercase inline-flex items-center gap-1 w-max">
                            <Clock className="w-3.5 h-3.5" /> {tx.status}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-xs text-[#6B7280]">
                        {new Date(tx.createdAt).toLocaleTimeString()} &bull; {new Date(tx.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4 text-right">
                        {tx.Invoice ? (
                          <button
                            type="button"
                            onClick={() => setSelectedInvoice(tx.Invoice || null)}
                            className="px-3 py-1.5 bg-blue-50 hover:bg-[#2563EB] text-[#2563EB] hover:text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" /> View
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Real-Time Seller Notification Messages */}
      <SellerMessagesPanel
        messages={sellerMessages}
        onMarkRead={handleMarkMessageRead}
        onMarkAllRead={handleMarkAllRead}
        onViewInvoiceByNumber={handleViewInvoiceByNumber}
      />

      <InvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
};
