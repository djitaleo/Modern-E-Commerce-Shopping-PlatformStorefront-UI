import React, { useState, useEffect, useCallback } from 'react';
import { Store, Plus, Package, DollarSign, AlertCircle, MessageSquare } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { Invoice, NotificationMessage, Product } from '../types';
import { SellerMessagesPanel } from './SellerMessagesPanel';
import { InvoiceModal } from './InvoiceModal';

interface VendorStats {
  productsCount: number;
  totalSales: number;
  completedOrdersCount: number;
  failedOrdersCount: number;
  pendingOrdersCount: number;
  unreadMessagesCount: number;
  rating: number;
}

export const VendorDashboard: React.FC = () => {
  const { showToast } = useShop();
  const vendorId = 1;
  const [stats, setStats] = useState<VendorStats>({
    productsCount: 0,
    totalSales: 0,
    completedOrdersCount: 0,
    failedOrdersCount: 0,
    pendingOrdersCount: 0,
    unreadMessagesCount: 0,
    rating: 4.85,
  });
  const [vendorProducts, setVendorProducts] = useState<Product[]>([]);
  const [messages, setMessages] = useState<NotificationMessage[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: 49.99,
    originalPrice: 69.99,
    status: 'NEW' as const,
    stock: 50,
    categoryId: 1,
    brandId: 1,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'
  });

  const fetchVendorProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products?limit=24');
      const data = await res.json();
      setVendorProducts(data.products || []);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const fetchVendorActivity = useCallback(async () => {
    try {
      const [statsRes, msgRes, invRes] = await Promise.all([
        fetch(`/api/vendor/stats/${vendorId}`),
        fetch(`/api/messages?recipientRole=VENDOR&vendorId=${vendorId}`),
        fetch('/api/invoices'),
      ]);
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
      if (msgRes.ok) {
        const msgData = await msgRes.json();
        setMessages(Array.isArray(msgData) ? msgData : []);
      }
      if (invRes.ok) {
        const invData = await invRes.json();
        setInvoices(Array.isArray(invData) ? invData : []);
      }
    } catch (e) {
      console.error('Failed to fetch vendor activity:', e);
    }
  }, [vendorId]);

  useEffect(() => {
    fetchVendorProducts();
    fetchVendorActivity();
    const interval = setInterval(fetchVendorActivity, 5000);
    return () => clearInterval(interval);
  }, [fetchVendorProducts, fetchVendorActivity]);

  const handleMarkRead = async (id: number) => {
    try {
      const res = await fetch(`/api/messages/${id}/read`, { method: 'PATCH' });
      if (res.ok) {
        setMessages(prev => prev.map(m => (m.id === id ? { ...m, read: true } : m)));
        fetchVendorActivity();
      }
    } catch (e) {
      showToast('Failed to mark message as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch('/api/messages/read-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientRole: 'VENDOR', vendorId }),
      });
      if (res.ok) {
        setMessages(prev => prev.map(m => ({ ...m, read: true })));
        fetchVendorActivity();
        showToast('All seller messages marked as read');
      }
    } catch (e) {
      showToast('Failed to update messages');
    }
  };

  const handleViewInvoiceByNumber = (invoiceNumber: string) => {
    const found = invoices.find(inv => inv.invoiceNumber === invoiceNumber) || null;
    if (found) {
      setSelectedInvoice(found);
    } else {
      showToast('Invoice record not found');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newProduct, vendorId: 1 })
      });
      if (res.ok) {
        showToast('Product created successfully!');
        setIsAddingProduct(false);
        fetchVendorProducts();
      }
    } catch (e) {
      showToast('Failed to create product');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Vendor Header */}
      <div className="bg-white rounded-3xl p-8 shadow-xs border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold text-2xl shadow-inner">
            <Store className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-[#111827]">TechPro Official Store</h1>
              <span className="px-2.5 py-0.5 bg-green-50 text-[#16A34A] text-xs font-bold rounded-full uppercase">
                Active Vendor
              </span>
            </div>
            <p className="text-sm text-[#6B7280]">Manage your catalog, inventory, and track sales revenue.</p>
          </div>
        </div>

        <button
          onClick={() => setIsAddingProduct(true)}
          className="px-6 py-3 bg-[#2563EB] hover:bg-blue-700 text-white rounded-2xl text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-md transition-all"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Total Products</p>
            <p className="text-2xl font-bold text-[#111827]">{stats.productsCount || vendorProducts.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-[#16A34A] flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Collected Sales</p>
            <p className="text-2xl font-bold text-[#111827]">${Number(stats.totalSales || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-[#EF4444] flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Failed (Insufficient Funds)</p>
            <p className="text-2xl font-bold text-[#EF4444]">{stats.failedOrdersCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#6B7280] font-medium">Unread Messages</p>
            <p className="text-2xl font-bold text-[#111827]">{stats.unreadMessagesCount}</p>
          </div>
        </div>
      </div>

      {/* Real-Time Seller Messages Inbox */}
      <SellerMessagesPanel
        messages={messages}
        title="Seller Order & Payment Messages"
        subtitle="Automatic alerts for completed payments and failed (insufficient funds) transactions."
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
        onViewInvoiceByNumber={handleViewInvoiceByNumber}
      />

      {/* Add Product Modal */}
      {isAddingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl space-y-6">
            <h3 className="text-xl font-bold text-[#111827]">Add New Store Product</h3>
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={newProduct.name}
                  onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newProduct.price}
                    onChange={e => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    value={newProduct.stock}
                    onChange={e => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">Image URL (Unsplash)</label>
                <input
                  type="text"
                  required
                  value={newProduct.imageUrl}
                  onChange={e => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={newProduct.description}
                  onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingProduct(false)}
                  className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-[#111827] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-sm font-semibold cursor-pointer shadow-md"
                >
                  Publish Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Products Table */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100 space-y-6">
        <h3 className="text-lg font-bold text-[#111827]">Your Store Products</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-[#6B7280] font-semibold uppercase">
                <th className="pb-3 px-4">Product</th>
                <th className="pb-3 px-4">Price</th>
                <th className="pb-3 px-4">Stock</th>
                <th className="pb-3 px-4">Rating</th>
                <th className="pb-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {vendorProducts.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="py-4 px-4 flex items-center gap-3">
                    <img src={p.imageUrl} alt={p.name} className="w-10 h-10 object-cover rounded-lg bg-gray-100" />
                    <span className="font-semibold text-[#111827]">{p.name}</span>
                  </td>
                  <td className="py-4 px-4 font-bold text-[#2563EB]">${p.price.toFixed(2)}</td>
                  <td className="py-4 px-4 text-[#6B7280]">{p.stock} units</td>
                  <td className="py-4 px-4 text-[#111827]">{p.rating} / 5</td>
                  <td className="py-4 px-4">
                    <span className="px-2.5 py-1 bg-blue-50 text-[#2563EB] text-xs font-bold rounded-lg uppercase">
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <InvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
};
