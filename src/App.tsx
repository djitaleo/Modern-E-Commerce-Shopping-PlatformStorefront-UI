/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { SidebarFilters } from './components/SidebarFilters';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AuthModal } from './components/AuthModal';
import { VendorDashboard } from './components/VendorDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ContactView } from './components/ContactView';
import { TransactionDashboard } from './components/TransactionDashboard';
import { InvoicesView } from './components/InvoicesView';
import { Footer } from './components/Footer';

const MainContent: React.FC = () => {
  const { activeTab, toastMessage } = useShop();

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#111827] flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      <Navbar />

      <main className="flex-1">
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#111827] text-white px-6 py-3 rounded-2xl shadow-2xl animate-in fade-in slide-in-from-bottom-5 text-sm font-medium flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-[#2563EB] animate-pulse" />
            {toastMessage}
          </div>
        )}

        {activeTab === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <aside className="lg:col-span-1">
                <SidebarFilters />
              </aside>
              <section className="lg:col-span-3">
                <ProductGrid />
              </section>
            </div>
          </div>
        )}

        {activeTab === 'offers' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-3xl p-8 sm:p-12 mb-8 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-3">
                <span className="px-3 py-1 bg-white/20 text-white text-xs font-bold uppercase tracking-widest rounded-lg">
                  Special Limited Time
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Summer Sale &amp; Discounts</h1>
                <p className="text-sm text-blue-100 max-w-lg">
                  Save up to 40% on top electronics, urban sneakers, accessories, and home essentials. Free shipping on orders over $50!
                </p>
              </div>
              <div className="bg-white text-[#111827] p-6 rounded-2xl shadow-xl text-center">
                <p className="text-xs text-[#6B7280] font-medium uppercase">Use Promo Code</p>
                <p className="text-xl font-extrabold text-[#2563EB] mt-1">SUMMER2026</p>
                <p className="text-[10px] text-[#6B7280] mt-1">Extra 15% off at checkout</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <aside className="lg:col-span-1">
                <SidebarFilters />
              </aside>
              <section className="lg:col-span-3">
                <ProductGrid />
              </section>
            </div>
          </div>
        )}

        {activeTab === 'new-arrivals' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-3xl p-8 mb-8 shadow-xs border border-gray-100">
              <h1 className="text-3xl font-bold tracking-tight text-[#111827]">New Arrivals</h1>
              <p className="text-sm text-[#6B7280] mt-1">Explore the freshest products added to ShopVerse this week.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <aside className="lg:col-span-1">
                <SidebarFilters />
              </aside>
              <section className="lg:col-span-3">
                <ProductGrid />
              </section>
            </div>
          </div>
        )}

        {activeTab === 'contact' && <ContactView />}
        {activeTab === 'transactions' && <TransactionDashboard />}
        {activeTab === 'invoices' && <InvoicesView />}
        {activeTab === 'vendor' && <VendorDashboard />}
        {activeTab === 'admin' && <AdminDashboard />}

        <ProductDetailModal />
        <CartDrawer />
        <CheckoutModal />
        <AuthModal />
      </main>

      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <ShopProvider>
      <MainContent />
    </ShopProvider>
  );
}
