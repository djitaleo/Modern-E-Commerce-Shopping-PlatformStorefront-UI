export type PaymentOutcome = 'COMPLETED' | 'FAILED';

export interface BillingLineItem {
  productId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  vendorId: number;
  vendorName: string;
}

export interface BillingTotals {
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface PaymentDecision {
  ok: boolean;
  status: PaymentOutcome;
  paymentStatus: 'PAID' | 'FAILED';
  failureReason: string | null;
}

export const FREE_SHIPPING_THRESHOLD = 50;
export const FLAT_SHIPPING_FEE = 5;

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateTotals(items: Array<{ quantity: number; unitPrice: number }>): BillingTotals {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantity), 0)
  );
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const tax = 0;
  const total = roundCurrency(subtotal + shipping + tax);
  return { subtotal, shipping, tax, total };
}

export function evaluatePaymentAttempt(params: {
  paymentMethod: string;
  total: number;
  cardLast4?: string;
  simulateOutcome?: string;
}): PaymentDecision {
  const normalizedMethod = String(params.paymentMethod || '').toLowerCase();
  const last4 = String(params.cardLast4 || '').replace(/\D/g, '').slice(-4);
  const simulate = String(params.simulateOutcome || '').toLowerCase();

  if (params.total <= 0) {
    return {
      ok: false,
      status: 'FAILED',
      paymentStatus: 'FAILED',
      failureReason: 'Invalid order total',
    };
  }

  if (simulate === 'insufficient_funds' || simulate === 'failed') {
    return {
      ok: false,
      status: 'FAILED',
      paymentStatus: 'FAILED',
      failureReason: 'Insufficient funds',
    };
  }

  if (normalizedMethod === 'card' && last4 === '0002') {
    return {
      ok: false,
      status: 'FAILED',
      paymentStatus: 'FAILED',
      failureReason: 'Insufficient funds',
    };
  }

  return {
    ok: true,
    status: 'COMPLETED',
    paymentStatus: 'PAID',
    failureReason: null,
  };
}

export function formatInvoiceNumber(orderId: number, issuedDate: Date = new Date()): string {
  const year = issuedDate.getUTCFullYear();
  const padded = String(Math.max(1, orderId)).padStart(5, '0');
  return `INV-${year}-${padded}`;
}

export function formatPaymentMethodLabel(method: string, cardLast4?: string): string {
  switch (String(method || '').toLowerCase()) {
    case 'card':
      return cardLast4 ? `Credit Card (•••• ${cardLast4})` : 'Credit Card';
    case 'mobile_money':
      return 'Mobile Money';
    case 'paypal':
      return 'PayPal';
    case 'bank':
      return 'Bank Transfer';
    default:
      return method || 'Unknown';
  }
}

export function buildSellerMessageContent(params: {
  orderId: number;
  invoiceNumber: string;
  buyerName: string;
  buyerEmail: string;
  vendorName: string;
  vendorTotal: number;
  itemCount: number;
  paymentMethodLabel: string;
  outcome: PaymentOutcome;
  failureReason?: string | null;
}): { subject: string; body: string; type: 'PAYMENT_COMPLETED' | 'PAYMENT_FAILED' } {
  const formattedTotal = `$${roundCurrency(params.vendorTotal).toFixed(2)}`;
  const itemLabel = params.itemCount === 1 ? '1 item' : `${params.itemCount} items`;

  if (params.outcome === 'COMPLETED') {
    return {
      type: 'PAYMENT_COMPLETED',
      subject: `Payment Completed — Order #${params.orderId} (${params.invoiceNumber})`,
      body: `Hello ${params.vendorName}, payment completed successfully for Order #${params.orderId} (${itemLabel}, ${formattedTotal}) paid by ${params.buyerName} (${params.buyerEmail}) via ${params.paymentMethodLabel}. Invoice ${params.invoiceNumber} has been automatically generated for the buyer.`,
    };
  }

  const reason = params.failureReason || 'Insufficient funds';
  return {
    type: 'PAYMENT_FAILED',
    subject: `Payment Failed (${reason}) — Order #${params.orderId}`,
    body: `Hello ${params.vendorName}, a payment attempt of ${formattedTotal} for Order #${params.orderId} (${itemLabel}) by ${params.buyerName} (${params.buyerEmail}) via ${params.paymentMethodLabel} failed due to: ${reason}. No funds were captured and the buyer's cart was preserved so they can retry. Reference: ${params.invoiceNumber}.`,
  };
}

export function buildBuyerMessageContent(params: {
  orderId: number;
  invoiceNumber: string;
  buyerName: string;
  total: number;
  paymentMethodLabel: string;
  outcome: PaymentOutcome;
  failureReason?: string | null;
}): { subject: string; body: string; type: 'INVOICE_ISSUED' | 'PAYMENT_FAILED' } {
  const formattedTotal = `$${roundCurrency(params.total).toFixed(2)}`;
  if (params.outcome === 'COMPLETED') {
    return {
      type: 'INVOICE_ISSUED',
      subject: `Invoice ${params.invoiceNumber} Ready — Order #${params.orderId}`,
      body: `Hi ${params.buyerName}, your payment of ${formattedTotal} via ${params.paymentMethodLabel} was completed. Invoice ${params.invoiceNumber} has been automatically generated and is ready to view or download.`,
    };
  }
  const reason = params.failureReason || 'Insufficient funds';
  return {
    type: 'PAYMENT_FAILED',
    subject: `Payment Failed (${reason}) — Order #${params.orderId}`,
    body: `Hi ${params.buyerName}, your payment attempt of ${formattedTotal} via ${params.paymentMethodLabel} could not be completed (${reason}). Your cart items are still saved so you can update your payment method and try again.`,
  };
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildPrintableInvoiceHtml(invoice: {
  invoiceNumber: string;
  orderId: number;
  status: string;
  issuedAt: string;
  buyerName: string;
  buyerEmail: string;
  shippingAddress: string;
  paymentMethodLabel: string;
  failureReason?: string | null;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  items: BillingLineItem[];
}): string {
  const isPaid = invoice.status === 'PAID';
  const rows = invoice.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 8px;border-bottom:1px solid #e5e7eb;">${escapeHtml(item.name)}<div style="font-size:11px;color:#6b7280;">Seller: ${escapeHtml(item.vendorName)}</div></td>
        <td style="padding:12px 8px;border-bottom:1px solid #e5e7eb;text-align:center;">${escapeHtml(item.quantity)}</td>
        <td style="padding:12px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">$${Number(item.unitPrice).toFixed(2)}</td>
        <td style="padding:12px 8px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:600;">$${Number(item.lineTotal).toFixed(2)}</td>
      </tr>`
    )
    .join('');

  const badgeBg = isPaid ? '#dcfce7' : '#fee2e2';
  const badgeFg = isPaid ? '#15803d' : '#b91c1c';
  const failureBanner = !isPaid && invoice.failureReason
    ? `<div style="margin:16px 0;padding:12px 16px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;color:#991b1b;font-size:13px;"><strong>Payment Failed:</strong> ${escapeHtml(invoice.failureReason)}. No funds were charged.</div>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(invoice.invoiceNumber)} - ShopVerse</title>
</head>
<body style="font-family:Inter,Arial,sans-serif;background:#f3f4f6;color:#111827;margin:0;padding:32px;">
  <div style="max-width:720px;margin:0 auto;background:#ffffff;border-radius:16px;padding:40px;box-shadow:0 4px 20px rgba(0,0,0,0.06);">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #f3f4f6;padding-bottom:24px;">
      <div>
        <div style="font-size:24px;font-weight:800;color:#111827;">ShopVerse <span style="font-size:11px;background:#eff6ff;color:#2563eb;padding:3px 6px;border-radius:4px;vertical-align:middle;">PRO</span></div>
        <div style="font-size:12px;color:#6b7280;margin-top:4px;">Global Multi-Vendor Marketplace</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:18px;font-weight:700;">${isPaid ? 'INVOICE' : 'PAYMENT ATTEMPT RECEIPT'}</div>
        <div style="font-size:13px;color:#2563eb;font-weight:700;margin-top:4px;">${escapeHtml(invoice.invoiceNumber)}</div>
        <span style="display:inline-block;margin-top:8px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;background:${badgeBg};color:${badgeFg};">${escapeHtml(invoice.status)}</span>
      </div>
    </div>
    ${failureBanner}
    <div style="display:flex;justify-content:space-between;gap:24px;margin:24px 0;font-size:13px;">
      <div>
        <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;">Billed To</div>
        <div style="font-weight:700;margin-top:4px;">${escapeHtml(invoice.buyerName)}</div>
        <div style="color:#4b5563;">${escapeHtml(invoice.buyerEmail)}</div>
        <div style="color:#4b5563;margin-top:4px;">${escapeHtml(invoice.shippingAddress)}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;">Details</div>
        <div style="margin-top:4px;">Order ID: <strong>#${escapeHtml(invoice.orderId)}</strong></div>
        <div>Date: ${escapeHtml(new Date(invoice.issuedAt).toLocaleString())}</div>
        <div>Payment: ${escapeHtml(invoice.paymentMethodLabel)}</div>
      </div>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:16px;">
      <thead>
        <tr style="background:#f9fafb;color:#6b7280;font-size:11px;text-transform:uppercase;">
          <th style="padding:10px 8px;text-align:left;">Item</th>
          <th style="padding:10px 8px;text-align:center;">Qty</th>
          <th style="padding:10px 8px;text-align:right;">Unit Price</th>
          <th style="padding:10px 8px;text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div style="margin-top:24px;margin-left:auto;max-width:260px;font-size:13px;">
      <div style="display:flex;justify-content:space-between;padding:4px 0;color:#4b5563;"><span>Subtotal</span><span>$${Number(invoice.subtotal).toFixed(2)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:4px 0;color:#4b5563;"><span>Shipping</span><span>${Number(invoice.shipping) === 0 ? 'FREE' : `$${Number(invoice.shipping).toFixed(2)}`}</span></div>
      <div style="display:flex;justify-content:space-between;padding:10px 0 0;margin-top:8px;border-top:2px solid #111827;font-size:16px;font-weight:800;"><span>Total</span><span>$${Number(invoice.total).toFixed(2)}</span></div>
    </div>
    <div style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:11px;color:#6b7280;text-align:center;">
      Thank you for shopping with ShopVerse. This invoice was generated automatically.
    </div>
  </div>
</body>
</html>`;
}

export function extractCardLast4(rawInput: string): string {
  const digits = String(rawInput || '').replace(/\D/g, '');
  if (digits.length >= 4) {
    return digits.slice(-4);
  }
  return '';
}

export function calculateRevenueMetrics(
  transactions: Array<{ status: string; paymentStatus?: string; totalAmount: number }>
): {
  totalRevenue: number;
  completedCount: number;
  failedCount: number;
  pendingCount: number;
  avgOrderValue: number;
} {
  let totalRevenue = 0;
  let completedCount = 0;
  let failedCount = 0;
  let pendingCount = 0;

  for (const tx of transactions) {
    const isFailed = tx.status === 'FAILED' || tx.paymentStatus === 'FAILED';
    const isCompleted = tx.status === 'COMPLETED' || tx.paymentStatus === 'PAID';
    if (isFailed) {
      failedCount += 1;
    } else if (isCompleted) {
      completedCount += 1;
      totalRevenue += Number(tx.totalAmount || 0);
    } else {
      pendingCount += 1;
    }
  }

  totalRevenue = roundCurrency(totalRevenue);
  const avgOrderValue = completedCount > 0 ? roundCurrency(totalRevenue / completedCount) : 0;

  return { totalRevenue, completedCount, failedCount, pendingCount, avgOrderValue };
}
