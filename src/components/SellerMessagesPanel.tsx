import React, { useState } from 'react';
import { Bell, CheckCircle2, AlertCircle, CheckCheck, FileText } from 'lucide-react';
import { NotificationMessage } from '../types';

interface SellerMessagesPanelProps {
  messages: NotificationMessage[];
  title?: string;
  subtitle?: string;
  onMarkRead: (id: number) => void;
  onMarkAllRead: () => void;
  onViewInvoiceByNumber?: (invoiceNumber: string) => void;
}

export const SellerMessagesPanel: React.FC<SellerMessagesPanelProps> = ({
  messages,
  title = 'Seller Transaction Messages',
  subtitle = 'Automatic notifications sent to sellers for every completed and failed (insufficient funds) transaction.',
  onMarkRead,
  onMarkAllRead,
  onViewInvoiceByNumber,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'PAYMENT_COMPLETED' | 'PAYMENT_FAILED'>('ALL');

  const unreadCount = messages.filter(m => !m.read).length;
  const filtered = filter === 'ALL' ? messages : messages.filter(m => m.type === filter);

  return (
    <div className="bg-white rounded-lg p-6 shadow-xs border border-gray-100 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-sm bg-[#F9F1E7] text-[#B88E2F] flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-[#3A3A3A]">{title}</h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 bg-[#EF4444] text-white text-[10px] font-bold rounded-full">
                  {unreadCount} unread
                </span>
              )}
            </div>
            <p className="text-xs text-[#666666]">{subtitle}</p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-[#3A3A3A] rounded-sm text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors self-start sm:self-center"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
        )}
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'ALL', label: `All (${messages.length})` },
          { id: 'PAYMENT_COMPLETED', label: 'Completed' },
          { id: 'PAYMENT_FAILED', label: 'Failed (Insufficient Funds)' },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as any)}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer transition-colors ${
              filter === tab.id ? 'bg-[#B88E2F] text-white' : 'bg-gray-100 text-[#666666] hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Message List */}
      {filtered.length === 0 ? (
        <div className="text-center py-10 text-sm text-[#666666] bg-gray-50 rounded-md border border-dashed border-gray-200">
          No seller messages yet. Completed and failed (insufficient funds) payment notices will appear here automatically.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(msg => {
            const isFailed = msg.type === 'PAYMENT_FAILED';
            return (
              <div
                key={msg.id}
                className={`p-4 rounded-md border transition-colors ${
                  isFailed
                    ? msg.read
                      ? 'bg-red-50/40 border-red-100'
                      : 'bg-red-50 border-red-200'
                    : msg.read
                    ? 'bg-gray-50 border-gray-100'
                    : 'bg-green-50/70 border-green-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isFailed ? 'bg-red-100 text-[#EF4444]' : 'bg-green-100 text-[#16A34A]'
                      }`}
                    >
                      {isFailed ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#3A3A3A]">{msg.subject}</span>
                        {!msg.read && (
                          <span className="w-2 h-2 rounded-full bg-[#B88E2F]" aria-label="Unread" />
                        )}
                      </div>
                      <p className="text-xs text-[#374151] leading-relaxed">{msg.body}</p>
                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#666666]">
                        <span>To: <strong className="text-[#3A3A3A]">{msg.recipientName}</strong></span>
                        <span>Amount: <strong className="text-[#3A3A3A]">${Number(msg.amount).toFixed(2)}</strong></span>
                        <span>{new Date(msg.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 sm:pl-2">
                    {onViewInvoiceByNumber && msg.invoiceNumber && (
                      <button
                        type="button"
                        onClick={() => onViewInvoiceByNumber(msg.invoiceNumber)}
                        className="px-2.5 py-1.5 bg-white border border-gray-200 hover:border-[#B88E2F] text-[#3A3A3A] rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <FileText className="w-3 h-3 text-[#B88E2F]" /> Receipt
                      </button>
                    )}
                    {!msg.read && (
                      <button
                        type="button"
                        onClick={() => onMarkRead(msg.id)}
                        className="px-2.5 py-1.5 bg-[#B88E2F] hover:bg-[#9F7A26] text-white rounded-lg text-[11px] font-semibold cursor-pointer transition-colors"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
