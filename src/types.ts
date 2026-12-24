export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
}

export interface Vendor {
  id: number;
  userId?: number;
  storeName: string;
  ownerEmail?: string;
  description?: string;
  logo?: string;
  status: string;
}

export interface ProductReview {
  id: number;
  productId: number;
  userId: number;
  userName: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  status: string;
  stock: number;
  rating: number;
  reviewsCount: number;
  categoryId: number;
  brandId: number;
  vendorId: number;
  imageUrl: string;
  createdAt?: string;
  Category?: Category;
  Brand?: Brand;
  Vendor?: Vendor;
  ProductReviews?: ProductReview[];
}

export interface CartItem {
  id: number;
  cartId: number;
  productId: number;
  quantity: number;
  Product: Product;
}

export interface Cart {
  id: number;
  userId: number;
  CartItems: CartItem[];
}

export interface WishlistItem {
  id: number;
  userId: number;
  productId: number;
  Product: Product;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'VENDOR' | 'CUSTOMER';
}

export interface FilterState {
  search: string;
  category: string;
  brand: string;
  minPrice: number;
  maxPrice: number;
  rating: number;
  sort: string;
  page: number;
  viewMode: 'grid' | 'list';
}

export interface InvoiceLineItem {
  productId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  vendorId: number;
  vendorName: string;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  orderId: number;
  userId: number;
  buyerName: string;
  buyerEmail: string;
  shippingAddress: string;
  paymentMethod: string;
  paymentMethodLabel: string;
  status: 'PAID' | 'FAILED' | 'UNPAID';
  failureReason: string | null;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  items: InvoiceLineItem[];
  issuedAt: string;
}

export interface NotificationMessage {
  id: number;
  orderId: number;
  invoiceId: number | null;
  invoiceNumber: string;
  recipientRole: 'VENDOR' | 'CUSTOMER' | 'ADMIN';
  vendorId?: number;
  userId?: number;
  recipientName: string;
  type: 'PAYMENT_COMPLETED' | 'PAYMENT_FAILED' | 'INVOICE_ISSUED';
  subject: string;
  body: string;
  amount: number;
  failureReason?: string | null;
  read: boolean;
  createdAt: string;
}

export interface OrderTransaction {
  id: number;
  userId: number;
  totalAmount: number;
  subtotal?: number;
  shippingFee?: number;
  status: string;
  paymentMethod: string;
  paymentMethodLabel?: string;
  paymentStatus: string;
  failureReason?: string | null;
  shippingAddress: string;
  invoiceId?: number | null;
  invoiceNumber?: string | null;
  createdAt: string;
  User?: { name: string; email: string };
  Invoice?: Invoice | null;
  items: Array<{
    id: number;
    quantity: number;
    price: number;
    Product?: { name: string; imageUrl: string };
  }>;
}

