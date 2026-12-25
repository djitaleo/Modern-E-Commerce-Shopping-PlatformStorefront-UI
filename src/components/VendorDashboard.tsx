import React, { useMemo, useState } from 'react';
import { Store, Plus, Package, DollarSign, AlertCircle, MessageSquare } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { Invoice } from '../types';
import { SellerMessagesPanel } from './SellerMessagesPanel';
import { InvoiceModal } from './InvoiceModal';
import { resolveProductImage } from '../utils/productImage';

export const VendorDashboard: React.FC = () => {
  const {
    allProducts,
    vendors,
    invoices,
    messages: allMessages,
    getVendorStats,
    addProduct,
    markMessageRead,
    markAllMessagesRead,
    showToast,
  } = useShop();

  const vendorId = 1;
  const vendor = vendors.find(v => v.id === vendorId);
  const stats = getVendorStats(vendorId);

  const vendorProducts = useMemo(
    () => allProducts.filter(p => Number(p.vendorId) === vendorId),
    [allProducts, vendorId]
  );

  const messages = useMemo(
    () => allMessages.filter(m => m.recipientRole === 'VENDOR' && Number(m.vendorId) === vendorId),
    [allMessages, vendorId]
  );

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: 49.99,
    originalPrice: 69.99,
    status: 'NEW',
    stock: 50,
    categoryId: 1,
    brandId: 1,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
  });

  const handleMarkRead = (id: number) => {
    markMessageRead(id);
  };

  const handleMarkAllRead = () => {
    markAllMessagesRead({ recipientRole: 'VENDOR', vendorId });
    showToast('All seller messages marked as read');
  };

  const handleViewInvoiceByNumber = (invoiceNumber: string) => {
    const found = invoices.find(inv => inv.invoiceNumber === invoiceNumber) || null;
    if (found) {
      setSelectedInvoice(found);
    } else {
      showToast('Invoice record not found');
    }
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct({ ...newProduct, vendorId });
    showToast('Product created successfully!');
    setIsAddingProduct(false);
    setNewProduct({
      name: '',
      description: '',
      price: 49.99,
      originalPrice: 69.99,
      status: 'NEW',
      stock: 50,
      categoryId: 1,
      brandId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Vendor Header */}
      <div className="bg-white rounded-lg p-8 shadow-xs border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-md bg-[#F9F1E7] text-[#B88E2F] flex items-center justify-center font-bold text-2xl shadow-inner">
            <Store className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-[#3A3A3A]">{vendor?.storeName || 'TechPro Official Store'}</h1>
              <span className="px-2.5 py-0.5 bg-green-50 text-[#16A34A] text-xs font-bold rounded-full uppercase">
                Active Vendor
              </span>
            </div>
            <p className="text-sm text-[#666666]">Manage your catalog, inventory, and track sales revenue.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAddingProduct(true)}
          className="px-6 py-3 bg-[#B88E2F] hover:bg-[#9F7A26] text-white rounded-md text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-md transition-all"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-md p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-sm bg-[#F9F1E7] text-[#B88E2F] flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#666666] font-medium">Total Products</p>
            <p className="text-2xl font-bold text-[#3A3A3A]">{stats.productsCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-md p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-sm bg-green-50 text-[#16A34A] flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#666666] font-medium">Collected Sales</p>
            <p className="text-2xl font-bold text-[#3A3A3A]">${Number(stats.totalSales || 0).toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white rounded-md p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-sm bg-red-50 text-[#EF4444] flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#666666] font-medium">Failed (Insufficient Funds)</p>
            <p className="text-2xl font-bold text-[#EF4444]">{stats.failedOrdersCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-md p-6 shadow-xs border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-sm bg-[#F9F1E7] text-[#B88E2F] flex items-center justify-center">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-[#666666] font-medium">Unread Messages</p>
            <p className="text-2xl font-bold text-[#3A3A3A]">{stats.unreadMessagesCount}</p>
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
          <div className="bg-white rounded-lg max-w-lg w-full p-8 shadow-2xl space-y-6">
            <h3 className="text-xl font-bold text-[#3A3A3A]">Add New Store Product</h3>
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#666666] mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={newProduct.name}
                  onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#666666] mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newProduct.price}
                    onChange={e => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#666666] mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    value={newProduct.stock}
                    onChange={e => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#666666] mb-1">Image URL (Unsplash)</label>
                <input
                  type="text"
                  required
                  value={newProduct.imageUrl}
                  onChange={e => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#666666] mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={newProduct.description}
                  onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm text-sm"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingProduct(false)}
                  className="flex-1 py-3 border border-gray-200 rounded-sm text-sm font-semibold text-[#3A3A3A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#B88E2F] hover:bg-[#9F7A26] text-white rounded-sm text-sm font-semibold cursor-pointer shadow-md"
                >
                  Publish Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Products Table */}
      <div className="bg-white rounded-lg p-6 shadow-xs border border-gray-100 space-y-6">
        <h3 className="text-lg font-bold text-[#3A3A3A]">Your Store Products ({vendorProducts.length})</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-[#666666] font-semibold uppercase">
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
                    <img src={resolveProductImage(p.imageUrl)} alt={p.name} referrerPolicy="no-referrer" className="w-10 h-10 object-cover bg-[#F4F5F7]" />
                    <span className="font-semibold text-[#3A3A3A]">{p.name}</span>
                  </td>
                  <td className="py-4 px-4 font-bold text-[#B88E2F]">${p.price.toFixed(2)}</td>
                  <td className="py-4 px-4 text-[#666666]">{p.stock} units</td>
                  <td className="py-4 px-4 text-[#3A3A3A]">{p.rating} / 5</td>
                  <td className="py-4 px-4">
                    <span className="px-2.5 py-1 bg-[#F9F1E7] text-[#B88E2F] text-xs font-bold rounded-lg uppercase">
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
