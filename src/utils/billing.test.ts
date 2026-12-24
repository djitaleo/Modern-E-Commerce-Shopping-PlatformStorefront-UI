import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTotals,
  evaluatePaymentAttempt,
  formatInvoiceNumber,
  formatPaymentMethodLabel,
  buildSellerMessageContent,
  buildBuyerMessageContent,
  buildPrintableInvoiceHtml,
  extractCardLast4,
  calculateRevenueMetrics,
  escapeHtml,
} from './billing';

test('calculateTotals applies free shipping at $50 threshold', () => {
  assert.deepEqual(calculateTotals([{ quantity: 1, unitPrice: 40 }]), {
    subtotal: 40,
    shipping: 5,
    tax: 0,
    total: 45,
  });

  assert.deepEqual(calculateTotals([{ quantity: 2, unitPrice: 25 }]), {
    subtotal: 50,
    shipping: 0,
    tax: 0,
    total: 50,
  });
});

test('evaluatePaymentAttempt approves valid payments and declines insufficient funds', () => {
  const approved = evaluatePaymentAttempt({
    paymentMethod: 'card',
    total: 89.99,
    cardLast4: '4242',
    simulateOutcome: 'success',
  });
  assert.equal(approved.ok, true);
  assert.equal(approved.status, 'COMPLETED');
  assert.equal(approved.paymentStatus, 'PAID');
  assert.equal(approved.failureReason, null);

  const declinedSimulated = evaluatePaymentAttempt({
    paymentMethod: 'mobile_money',
    total: 89.99,
    simulateOutcome: 'insufficient_funds',
  });
  assert.equal(declinedSimulated.ok, false);
  assert.equal(declinedSimulated.status, 'FAILED');
  assert.equal(declinedSimulated.paymentStatus, 'FAILED');
  assert.equal(declinedSimulated.failureReason, 'Insufficient funds');

  const declinedCard = evaluatePaymentAttempt({
    paymentMethod: 'card',
    total: 50,
    cardLast4: '0002',
  });
  assert.equal(declinedCard.ok, false);
  assert.equal(declinedCard.failureReason, 'Insufficient funds');
});

test('formatInvoiceNumber formats consistently', () => {
  const date = new Date('2026-12-24T12:00:00Z');
  assert.equal(formatInvoiceNumber(1, date), 'INV-2026-00001');
  assert.equal(formatInvoiceNumber(42, date), 'INV-2026-00042');
});

test('buildSellerMessageContent generates completed and failed insufficient-funds notices', () => {
  const successMsg = buildSellerMessageContent({
    orderId: 7,
    invoiceNumber: 'INV-2026-00007',
    buyerName: 'John Doe',
    buyerEmail: 'john@example.com',
    vendorName: 'TechPro Official Store',
    vendorTotal: 89.99,
    itemCount: 1,
    paymentMethodLabel: formatPaymentMethodLabel('card', '4242'),
    outcome: 'COMPLETED',
  });
  assert.equal(successMsg.type, 'PAYMENT_COMPLETED');
  assert.match(successMsg.subject, /Payment Completed/);
  assert.match(successMsg.body, /INV-2026-00007/);

  const failedMsg = buildSellerMessageContent({
    orderId: 8,
    invoiceNumber: 'INV-2026-00008',
    buyerName: 'John Doe',
    buyerEmail: 'john@example.com',
    vendorName: 'TechPro Official Store',
    vendorTotal: 89.99,
    itemCount: 2,
    paymentMethodLabel: 'Mobile Money',
    outcome: 'FAILED',
    failureReason: 'Insufficient funds',
  });
  assert.equal(failedMsg.type, 'PAYMENT_FAILED');
  assert.match(failedMsg.subject, /Insufficient funds/);
  assert.match(failedMsg.body, /failed due to: Insufficient funds/i);
});

test('buildBuyerMessageContent covers invoice issued and failure', () => {
  const okMsg = buildBuyerMessageContent({
    orderId: 3,
    invoiceNumber: 'INV-2026-00003',
    buyerName: 'Alice',
    total: 120,
    paymentMethodLabel: 'PayPal',
    outcome: 'COMPLETED',
  });
  assert.equal(okMsg.type, 'INVOICE_ISSUED');
  assert.match(okMsg.body, /automatically generated/);

  const failMsg = buildBuyerMessageContent({
    orderId: 4,
    invoiceNumber: 'INV-2026-00004',
    buyerName: 'Alice',
    total: 120,
    paymentMethodLabel: 'PayPal',
    outcome: 'FAILED',
    failureReason: 'Insufficient funds',
  });
  assert.equal(failMsg.type, 'PAYMENT_FAILED');
  assert.match(failMsg.body, /Insufficient funds/);
});

test('buildPrintableInvoiceHtml safely escapes HTML special characters', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  const html = buildPrintableInvoiceHtml({
    invoiceNumber: 'INV-2026-00010',
    orderId: 10,
    status: 'FAILED',
    issuedAt: '2026-12-24T12:00:00Z',
    buyerName: '<b>Evil</b>',
    buyerEmail: 'evil@example.com',
    shippingAddress: '123 St',
    paymentMethodLabel: 'Credit Card (•••• 0002)',
    failureReason: 'Insufficient funds',
    subtotal: 20,
    shipping: 5,
    tax: 0,
    total: 25,
    items: [
      {
        productId: 1,
        name: 'Item <img src=x onerror=alert(1)>',
        quantity: 1,
        unitPrice: 20,
        lineTotal: 20,
        vendorId: 1,
        vendorName: 'TechPro',
      },
    ],
  });
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('<img src=x'));
  assert.ok(html.includes('&lt;b&gt;Evil&lt;/b&gt;'));
  assert.ok(html.includes('Insufficient funds'));
});

test('extractCardLast4 returns last 4 digits only', () => {
  assert.equal(extractCardLast4('4242 •••• •••• 0002'), '0002');
  assert.equal(extractCardLast4('4242424242424242'), '4242');
  assert.equal(extractCardLast4(''), '');
});

test('calculateRevenueMetrics excludes failed transactions from revenue', () => {
  const metrics = calculateRevenueMetrics([
    { status: 'COMPLETED', paymentStatus: 'PAID', totalAmount: 100 },
    { status: 'FAILED', paymentStatus: 'FAILED', totalAmount: 250 },
    { status: 'COMPLETED', paymentStatus: 'PAID', totalAmount: 50 },
    { status: 'PENDING', paymentStatus: 'PENDING', totalAmount: 40 },
  ]);
  assert.deepEqual(metrics, {
    totalRevenue: 150,
    completedCount: 2,
    failedCount: 1,
    pendingCount: 1,
    avgOrderValue: 75,
  });
});
