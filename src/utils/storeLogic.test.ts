import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HARDCODED_BRANDS,
  HARDCODED_CATEGORIES,
  HARDCODED_INVOICES,
  HARDCODED_MESSAGES,
  HARDCODED_PRODUCTS,
  HARDCODED_TRANSACTIONS,
  HARDCODED_USERS,
  HARDCODED_VENDORS,
} from '../data/hardcodedData';
import {
  computeVendorStats,
  createHardcodedCheckout,
  queryHardcodedProducts,
} from './storeLogic';

test('queryHardcodedProducts filters by category, price, and search', () => {
  const all = queryHardcodedProducts(
    HARDCODED_PRODUCTS,
    HARDCODED_CATEGORIES,
    HARDCODED_BRANDS,
    HARDCODED_VENDORS,
    {
      search: '',
      category: 'All Products',
      brand: 'All',
      minPrice: 0,
      maxPrice: 200,
      rating: 0,
      sort: 'best-selling',
      page: 1,
      viewMode: 'grid',
    },
    12
  );
  assert.ok(all.total > 0);
  assert.equal(all.products.length, 12);
  assert.ok(all.products[0].Category);
  assert.ok(all.products[0].Brand);
  assert.ok(all.products[0].Vendor);

  const searchRes = queryHardcodedProducts(
    HARDCODED_PRODUCTS,
    HARDCODED_CATEGORIES,
    HARDCODED_BRANDS,
    HARDCODED_VENDORS,
    {
      search: 'Protective Phone Case',
      category: 'All Products',
      brand: 'All',
      minPrice: 0,
      maxPrice: 500,
      rating: 0,
      sort: 'best-selling',
      page: 1,
      viewMode: 'grid',
    },
    12
  );
  assert.equal(searchRes.total, 1);
  assert.equal(searchRes.products[0].id, 5);
});

test('createHardcodedCheckout creates PAID invoice and seller completed message on success', () => {
  const buyer = HARDCODED_USERS.find(u => u.id === 3)!;
  const result = createHardcodedCheckout(
    {
      user: buyer,
      buyerName: 'John Doe',
      paymentMethod: 'card',
      cardLast4: '4242',
      simulateOutcome: 'success',
      shippingAddress: '123 Market St, SF, CA',
      items: [{ productId: 1, quantity: 1 }],
    },
    {
      products: HARDCODED_PRODUCTS,
      vendors: HARDCODED_VENDORS,
      orders: HARDCODED_TRANSACTIONS,
      invoices: HARDCODED_INVOICES,
      messages: HARDCODED_MESSAGES,
    },
    new Date('2026-12-24T12:00:00Z')
  );

  assert.equal(result.success, true);
  assert.equal(result.invoice.status, 'PAID');
  assert.equal(result.invoice.total, 89.99);
  assert.equal(result.sellerMessages.length, 1);
  assert.equal(result.sellerMessages[0].type, 'PAYMENT_COMPLETED');
  assert.equal(result.buyerMessage.type, 'INVOICE_ISSUED');
});

test('createHardcodedCheckout creates FAILED receipt and insufficient-funds seller message', () => {
  const buyer = HARDCODED_USERS.find(u => u.id === 3)!;
  const result = createHardcodedCheckout(
    {
      user: buyer,
      buyerName: 'John Doe',
      paymentMethod: 'card',
      cardLast4: '0002',
      simulateOutcome: 'success',
      shippingAddress: '123 Market St, SF, CA',
      items: [{ productId: 21, quantity: 1 }],
    },
    {
      products: HARDCODED_PRODUCTS,
      vendors: HARDCODED_VENDORS,
      orders: HARDCODED_TRANSACTIONS,
      invoices: HARDCODED_INVOICES,
      messages: HARDCODED_MESSAGES,
    },
    new Date('2026-12-24T12:00:00Z')
  );

  assert.equal(result.success, false);
  assert.equal(result.failureReason, 'Insufficient funds');
  assert.equal(result.invoice.status, 'FAILED');
  assert.equal(result.invoice.total, 23.99);
  assert.equal(result.sellerMessages[0].type, 'PAYMENT_FAILED');
  assert.match(result.sellerMessages[0].body, /Insufficient funds/);
  assert.equal(result.buyerMessage.type, 'PAYMENT_FAILED');
});

test('computeVendorStats excludes failed orders from sales revenue', () => {
  const stats = computeVendorStats(
    1,
    HARDCODED_PRODUCTS,
    HARDCODED_TRANSACTIONS,
    HARDCODED_MESSAGES
  );
  assert.equal(stats.totalSales, 164.98);
  assert.equal(stats.failedOrdersCount, 1);
  assert.equal(stats.unreadMessagesCount, 2);
});
