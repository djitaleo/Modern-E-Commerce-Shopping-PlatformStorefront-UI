import React, { useMemo, useState } from 'react';
import { FileText, CheckCircle2, AlertCircle, Bell, Download } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { Invoice } from '../types';
import { InvoiceModal } from './InvoiceModal';
import { buildPrintableInvoiceHtml } from '../utils/billing';

export const InvoicesView: React.FC = () => {
  const { user, invoices: allInvoices, messages: allMessages, setActiveTab } = useShop();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const invoices = useMemo(() => {
    if (!user) return [];
    return allInvoices.filter(inv => Number(inv.userId) === Number(user.id));
  }, [allInvoices, user]);

  const messages = useMemo(() => {
    if (!user) return [];
    return allMessages.filter(
      msg => msg.recipientRole === 'CUSTOMER' && Number(msg.userId) === Number(user.id)
    );
  }, [allMessages, user]);

  const handleQuickDownload = (inv: Invoice) => {
    const html = buildPrintableInvoiceHtml(inv);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${inv.invoiceNumber}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-white rounded-3xl p-8 shadow-xs border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
            <FileText className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">My Invoices &amp; Receipts</h1>
            <p className="text-sm text-[#6B7280]">
              Automatically generated invoices for every completed purchase and failed payment attempt.
            </p>
          </div>
        </div>
      </div>

      {!user ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 space-y-4">
          <p className="text-sm text-[#6B7280]">Please sign in to view your generated invoices.</p>
          <button
            type="button"
            onClick={() => setActiveTab('shop')}
            className="px-6 py-2.5 bg-[#2563EB] text-white rounded-full text-xs font-semibold cursor-pointer"
          >
            Back to Shop
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Invoices Table */}
          <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100 space-y-4">
            <h2 className="text-lg font-bold text-[#111827]">Generated Invoices ({invoices.length})</h2>
            {invoices.length === 0 ? (
              <div className="text-center py-12 space-y-3 bg-gray-50 rounded-2xl">
                <FileText className="w-10 h-10 text-gray-300 mx-auto" />
                <p className="text-sm font-semibold text-[#111827]">No invoices yet</p>
                <p className="text-xs text-[#6B7280]">Complete a checkout to automatically generate your invoice.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-[#6B7280] font-semibold uppercase">
                      <th className="pb-3 px-4">Invoice #</th>
                      <th className="pb-3 px-4">Order</th>
                      <th className="pb-3 px-4">Payment Method</th>
                      <th className="pb-3 px-4">Total</th>
                      <th className="pb-3 px-4">Status</th>
                      <th className="pb-3 px-4">Issued</th>
                      <th className="pb-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {invoices.map(inv => {
                      const isPaid = inv.status === 'PAID';
                      return (
                        <tr key={inv.id} className="hover:bg-gray-50">
                          <td className="py-4 px-4 font-bold text-[#2563EB]">{inv.invoiceNumber}</td>
                          <td className="py-4 px-4 text-[#111827] font-medium">#{inv.orderId}</td>
                          <td className="py-4 px-4 text-xs text-[#6B7280]">{inv.paymentMethodLabel}</td>
                          <td className="py-4 px-4 font-bold text-[#111827]">${Number(inv.total).toFixed(2)}</td>
                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${
                                isPaid ? 'bg-green-50 text-[#16A34A]' : 'bg-red-50 text-[#EF4444]'
                              }`}
                            >
                              {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                              {inv.status}
                            </span>
                            {!isPaid && inv.failureReason && (
                              <span className="block text-[11px] text-[#EF4444] mt-1">{inv.failureReason}</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-xs text-[#6B7280]">
                            {new Date(inv.issuedAt).toLocaleString()}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedInvoice(inv)}
                                className="px-3 py-1.5 bg-blue-50 hover:bg-[#2563EB] text-[#2563EB] hover:text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                              >
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickDownload(inv)}
                                aria-label={`Download ${inv.invoiceNumber}`}
                                className="p-1.5 border border-gray-200 hover:border-[#2563EB] text-[#111827] rounded-lg cursor-pointer transition-colors"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Buyer Payment Notifications */}
          {messages.length > 0 && (
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100 space-y-4">
              <h2 className="text-lg font-bold text-[#111827] flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#2563EB]" /> Payment Notifications
              </h2>
              <div className="space-y-3">
                {messages.map(msg => {
                  const isFailed = msg.type === 'PAYMENT_FAILED';
                  return (
                    <div
                      key={msg.id}
                      className={`p-4 rounded-2xl border ${
                        isFailed ? 'bg-red-50 border-red-200' : 'bg-blue-50/60 border-blue-100'
                      }`}
                    >
                      <p className="text-sm font-bold text-[#111827]">{msg.subject}</p>
                      <p className="text-xs text-[#374151] mt-1">{msg.body}</p>
                      <p className="text-[11px] text-[#6B7280] mt-2">{new Date(msg.createdAt).toLocaleString()}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <InvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
};
