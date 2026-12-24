import React from 'react';
import { X, Download, Printer, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { Invoice } from '../types';
import { buildPrintableInvoiceHtml } from '../utils/billing';

interface InvoiceModalProps {
  invoice: Invoice | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ invoice, onClose }) => {
  if (!invoice) return null;

  const isPaid = invoice.status === 'PAID';

  const handleDownload = () => {
    const html = buildPrintableInvoiceHtml(invoice);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${invoice.invoiceNumber}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative my-auto">
        {/* Top Action Bar */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#111827]">
            <FileText className="w-4 h-4 text-[#2563EB]" />
            <span id="invoice-modal-title">
              {isPaid ? 'Automatic Invoice' : 'Payment Attempt Receipt'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="px-3 py-1.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Download
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 bg-white hover:bg-gray-100 border border-gray-200 text-[#111827] rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-1.5 rounded-full hover:bg-gray-200 text-[#111827] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-100 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#2563EB] to-indigo-600 text-white font-extrabold flex items-center justify-center">
                  S
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg font-extrabold text-[#111827]">ShopVerse</span>
                    <span className="px-1.5 py-0.5 bg-blue-50 text-[#2563EB] text-[9px] font-bold rounded uppercase">PRO</span>
                  </div>
                  <p className="text-[11px] text-[#6B7280]">Global Multi-Vendor Marketplace</p>
                </div>
              </div>
            </div>

            <div className="sm:text-right space-y-1">
              <p className="text-lg font-extrabold text-[#111827]">
                {isPaid ? 'INVOICE' : 'FAILED ATTEMPT RECEIPT'}
              </p>
              <p className="text-sm font-bold text-[#2563EB]">{invoice.invoiceNumber}</p>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                  isPaid ? 'bg-green-50 text-[#16A34A]' : 'bg-red-50 text-[#EF4444]'
                }`}
              >
                {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                {invoice.status}
              </span>
            </div>
          </div>

          {!isPaid && invoice.failureReason && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
              <div className="text-xs text-red-800 space-y-1">
                <p className="font-bold">Payment Declined: {invoice.failureReason}</p>
                <p>No funds were captured. The seller has been automatically notified of this failed transaction.</p>
              </div>
            </div>
          )}

          {/* Buyer & Invoice Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-1">
              <p className="font-bold text-[#6B7280] uppercase tracking-wider text-[10px]">Billed To</p>
              <p className="text-sm font-bold text-[#111827]">{invoice.buyerName}</p>
              <p className="text-[#6B7280]">{invoice.buyerEmail}</p>
              <p className="text-[#6B7280]">{invoice.shippingAddress}</p>
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="font-bold text-[#6B7280] uppercase tracking-wider text-[10px]">Invoice Details</p>
              <p className="text-[#111827]">
                Order ID: <span className="font-bold">#{invoice.orderId}</span>
              </p>
              <p className="text-[#6B7280]">
                Issued: {new Date(invoice.issuedAt).toLocaleString()}
              </p>
              <p className="text-[#6B7280]">Payment: {invoice.paymentMethodLabel}</p>
            </div>
          </div>

          {/* Line Items */}
          <div className="overflow-x-auto border border-gray-100 rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 text-[#6B7280] uppercase text-[10px] font-bold">
                  <th className="py-3 px-4">Item &amp; Seller</th>
                  <th className="py-3 px-4 text-center">Qty</th>
                  <th className="py-3 px-4 text-right">Unit Price</th>
                  <th className="py-3 px-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoice.items.map((item, idx) => (
                  <tr key={`${item.productId}-${idx}`}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#111827]">{item.name}</p>
                      <p className="text-[11px] text-[#6B7280]">Seller: {item.vendorName}</p>
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-[#111827]">{item.quantity}</td>
                    <td className="py-3 px-4 text-right text-[#6B7280]">${Number(item.unitPrice).toFixed(2)}</td>
                    <td className="py-3 px-4 text-right font-bold text-[#111827]">${Number(item.lineTotal).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-full sm:w-64 space-y-2 text-xs">
              <div className="flex justify-between text-[#6B7280]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#111827]">${Number(invoice.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Shipping</span>
                <span className="font-semibold text-[#16A34A]">
                  {Number(invoice.shipping) === 0 ? 'FREE' : `$${Number(invoice.shipping).toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#111827] pt-2 border-t border-gray-200">
                <span>Total</span>
                <span className="text-[#2563EB]">${Number(invoice.total).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#6B7280] text-center pt-4 border-t border-gray-100">
            {isPaid
              ? 'Generated automatically by ShopVerse Billing upon transaction completion.'
              : 'Generated automatically by ShopVerse Billing upon failed payment attempt.'}
          </p>
        </div>
      </div>
    </div>
  );
};
