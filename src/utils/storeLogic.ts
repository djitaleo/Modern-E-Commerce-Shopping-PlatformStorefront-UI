import {
  Brand,
  Category,
  FilterState,
  Invoice,
  NotificationMessage,
  OrderTransaction,
  Product,
  User,
  Vendor,
} from '../types';
import {
  BillingLineItem,
  buildBuyerMessageContent,
  buildSellerMessageContent,
  calculateRevenueMetrics,
  calculateTotals,
  evaluatePaymentAttempt,
  formatInvoiceNumber,
  formatPaymentMethodLabel,
} from './billing';

export interface ProductQueryResult {
  products: Product[];
  total: number;
  totalPages: number;
  currentPage: number;
}

export function attachProductRelations(
  products: Product[],
  categories: Category[],
  brands: Brand[],
  vendors: Vendor[]
): Product[] {
  return products.map(p => ({
    ...p,
    Category: categories.find(c => c.id === p.categoryId),
    Brand: brands.find(b => b.id === p.brandId),
    Vendor: vendors.find(v => v.id === p.vendorId),
  }));
}

export function queryHardcodedProducts(
  allProducts: Product[],
  categories: Category[],
  brands: Brand[],
  vendors: Vendor[],
  filters: FilterState,
  limit = 12
): ProductQueryResult {
  let list = attachProductRelations(allProducts, categories, brands, vendors);

  if (filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }
  if (filters.category && filters.category !== 'All Products') {
    list = list.filter(p => p.Category && p.Category.slug === filters.category);
  }
  if (filters.brand && filters.brand !== 'All') {
    list = list.filter(p => p.Brand && p.Brand.name === filters.brand);
  }
  list = list.filter(p => p.price >= filters.minPrice && p.price <= filters.maxPrice);
  if (filters.rating > 0) {
    list = list.filter(p => p.rating >= filters.rating);
  }

  switch (filters.sort) {
    case 'price-low':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      list.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
      list.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
      break;
    case 'best-selling':
    default:
      list.sort((a, b) => b.reviewsCount - a.reviewsCount);
      break;
  }

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(Math.max(1, filters.page), totalPages);
  const start = (currentPage - 1) * limit;

  return {
    products: list.slice(start, start + limit),
    total,
    totalPages,
    currentPage,
  };
}

export interface CheckoutPayload {
  user: User;
  buyerName: string;
  paymentMethod: 'card' | 'mobile_money' | 'paypal' | 'bank';
  cardLast4?: string;
  simulateOutcome?: 'success' | 'insufficient_funds';
  shippingAddress: string;
  items: Array<{ productId: number; quantity: number }>;
}

export interface CheckoutResult {
  success: boolean;
  failureReason: string | null;
  orderId: number;
  transaction: OrderTransaction;
  invoice: Invoice;
  sellerMessages: NotificationMessage[];
  buyerMessage: NotificationMessage;
}

export function createHardcodedCheckout(
  payload: CheckoutPayload,
  state: {
    products: Product[];
    vendors: Vendor[];
    orders: OrderTransaction[];
    invoices: Invoice[];
    messages: NotificationMessage[];
  },
  now: Date = new Date()
): CheckoutResult {
  if (!payload.items.length) {
    throw new Error('Order must contain at least one item');
  }
  const cleanAddress = payload.shippingAddress.trim();
  if (!cleanAddress) {
    throw new Error('Shipping address is required');
  }

  const lineItems: BillingLineItem[] = payload.items.map(reqItem => {
    const product = state.products.find(p => p.id === reqItem.productId);
    if (!product) {
      throw new Error(`Product #${reqItem.productId} not found`);
    }
    const vendor = state.vendors.find(v => v.id === product.vendorId) || {
      id: 1,
      storeName: 'TechPro Official Store',
    };
    const qty = Math.max(1, Math.floor(reqItem.quantity));
    const unitPrice = Number(product.price);
    return {
      productId: product.id,
      name: product.name,
      quantity: qty,
      unitPrice,
      lineTotal: Math.round((unitPrice * qty + Number.EPSILON) * 100) / 100,
      vendorId: vendor.id,
      vendorName: vendor.storeName,
    };
  });

  const totals = calculateTotals(lineItems);
  const safeLast4 = String(payload.cardLast4 || '').replace(/\D/g, '').slice(-4);
  const paymentMethodLabel = formatPaymentMethodLabel(payload.paymentMethod, safeLast4);
  const decision = evaluatePaymentAttempt({
    paymentMethod: payload.paymentMethod,
    total: totals.total,
    cardLast4: safeLast4,
    simulateOutcome: payload.simulateOutcome,
  });

  const nowIso = now.toISOString();
  const nextOrderId = state.orders.reduce((max, o) => Math.max(max, o.id), 0) + 1;
  const nextInvoiceId = state.invoices.reduce((max, inv) => Math.max(max, inv.id), 0) + 1;
  let nextMsgId = state.messages.reduce((max, m) => Math.max(max, m.id), 0) + 1;
  const invoiceNumber = formatInvoiceNumber(nextOrderId, now);
  const buyerName = payload.buyerName.trim() || payload.user.name;

  const invoice: Invoice = {
    id: nextInvoiceId,
    invoiceNumber,
    orderId: nextOrderId,
    userId: payload.user.id,
    buyerName,
    buyerEmail: payload.user.email,
    shippingAddress: cleanAddress,
    paymentMethod: payload.paymentMethod,
    paymentMethodLabel,
    status: decision.ok ? 'PAID' : 'FAILED',
    failureReason: decision.failureReason,
    subtotal: totals.subtotal,
    shipping: totals.shipping,
    tax: totals.tax,
    total: totals.total,
    items: lineItems,
    issuedAt: nowIso,
  };

  const transaction: OrderTransaction = {
    id: nextOrderId,
    userId: payload.user.id,
    subtotal: totals.subtotal,
    shippingFee: totals.shipping,
    totalAmount: totals.total,
    status: decision.status,
    paymentMethod: payload.paymentMethod,
    paymentMethodLabel,
    paymentStatus: decision.paymentStatus,
    failureReason: decision.failureReason,
    shippingAddress: cleanAddress,
    invoiceId: invoice.id,
    invoiceNumber,
    createdAt: nowIso,
    User: { name: buyerName, email: payload.user.email },
    Invoice: invoice,
    items: lineItems.map((li, idx) => {
      const product = state.products.find(p => p.id === li.productId);
      return {
        id: nextOrderId * 100 + idx + 1,
        quantity: li.quantity,
        price: li.unitPrice,
        Product: product ? { name: product.name, imageUrl: product.imageUrl } : undefined,
      };
    }),
  };

  const vendorBuckets = new Map<number, { vendorName: string; total: number; itemCount: number }>();
  for (const li of lineItems) {
    const current = vendorBuckets.get(li.vendorId) || {
      vendorName: li.vendorName,
      total: 0,
      itemCount: 0,
    };
    current.total += li.lineTotal;
    current.itemCount += li.quantity;
    vendorBuckets.set(li.vendorId, current);
  }

  const sellerMessages: NotificationMessage[] = [];
  for (const [vendorId, bucket] of vendorBuckets.entries()) {
    const content = buildSellerMessageContent({
      orderId: nextOrderId,
      invoiceNumber,
      buyerName,
      buyerEmail: payload.user.email,
      vendorName: bucket.vendorName,
      vendorTotal: bucket.total,
      itemCount: bucket.itemCount,
      paymentMethodLabel,
      outcome: decision.status,
      failureReason: decision.failureReason,
    });

    sellerMessages.push({
      id: nextMsgId++,
      orderId: nextOrderId,
      invoiceId: invoice.id,
      invoiceNumber,
      recipientRole: 'VENDOR',
      vendorId,
      recipientName: bucket.vendorName,
      type: content.type,
      subject: content.subject,
      body: content.body,
      amount: Math.round((bucket.total + Number.EPSILON) * 100) / 100,
      failureReason: decision.failureReason,
      read: false,
      createdAt: nowIso,
    });
  }

  const buyerContent = buildBuyerMessageContent({
    orderId: nextOrderId,
    invoiceNumber,
    buyerName,
    total: totals.total,
    paymentMethodLabel,
    outcome: decision.status,
    failureReason: decision.failureReason,
  });

  const buyerMessage: NotificationMessage = {
    id: nextMsgId++,
    orderId: nextOrderId,
    invoiceId: invoice.id,
    invoiceNumber,
    recipientRole: 'CUSTOMER',
    userId: payload.user.id,
    recipientName: buyerName,
    type: buyerContent.type,
    subject: buyerContent.subject,
    body: buyerContent.body,
    amount: totals.total,
    failureReason: decision.failureReason,
    read: false,
    createdAt: nowIso,
  };

  return {
    success: decision.ok,
    failureReason: decision.failureReason,
    orderId: nextOrderId,
    transaction,
    invoice,
    sellerMessages,
    buyerMessage,
  };
}

export function computeVendorStats(
  vendorId: number,
  products: Product[],
  transactions: OrderTransaction[],
  messages: NotificationMessage[]
) {
  const productsCount = products.filter(p => Number(p.vendorId) === vendorId).length;
  const metrics = calculateRevenueMetrics(transactions);
  const unreadMessagesCount = messages.filter(
    m => m.recipientRole === 'VENDOR' && Number(m.vendorId) === vendorId && !m.read
  ).length;

  return {
    productsCount,
    totalSales: metrics.totalRevenue,
    completedOrdersCount: metrics.completedCount,
    failedOrdersCount: metrics.failedCount,
    pendingOrdersCount: metrics.pendingCount,
    unreadMessagesCount,
    rating: 4.85,
  };
}
