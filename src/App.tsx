/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import {
  FurniroHero,
  BrowseTheRange,
  RoomInspiration,
  FurniroTrustStrip,
  FurniroPageBanner,
} from './components/FurniroHomeSections';
import { ProductCard } from './components/ProductCard';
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

const HomeShowcase: React.FC = () => {
  const { allProducts, setActiveTab, updateFilter } = useShop();
  const featuredProducts = allProducts.slice(0, 8);

  const handleShowMore = () => {
    updateFilter('category', 'All Products');
    setActiveTab('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <FurniroHero />
      <BrowseTheRange />

      {/* Our Products Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-[40px] font-bold text-[#3A3A3A]">
            Our Products
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-8">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="text-center mt-10">
          <button
            onClick={handleShowMore}
            className="px-16 py-3 border border-[#B88E2F] text-[#B88E2F] hover:bg-[#B88E2F] hover:text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Show More
          </button>
        </div>
      </section>

      <RoomInspiration />
    </>
  );
};

const MainContent: React.FC = () => {
  const { activeTab, toastMessage } = useShop();

  return (
    <div className="min-h-screen bg-white text-[#333333] flex flex-col justify-between selection:bg-[#B88E2F] selection:text-white">
      <Navbar />

      <main className="flex-1">
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#3A3A3A] text-white px-6 py-3 shadow-2xl text-sm font-medium flex items-center gap-3">
            {toastMessage}
          </div>
        )}

        {activeTab === 'home' && <HomeShowcase />}

        {activeTab === 'shop' && (
          <>
            <FurniroPageBanner title="Shop" />
            <ProductGrid />
          </>
        )}

        {activeTab === 'offers' && (
          <>
            <FurniroPageBanner
              title="Offers"
              subtitle="Save up to 40% with promo code SUMMER2026 at checkout."
            />
            <ProductGrid />
          </>
        )}

        {activeTab === 'new-arrivals' && (
          <>
            <FurniroPageBanner
              title="New Arrivals"
              subtitle="Explore the freshest additions curated for ShopVerse."
            />
            <ProductGrid />
          </>
        )}

        {activeTab === 'contact' && (
          <>
            <FurniroPageBanner title="Contact" />
            <ContactView />
          </>
        )}

        {activeTab === 'transactions' && (
          <>
            <FurniroPageBanner title="Transactions" />
            <TransactionDashboard />
          </>
        )}

        {activeTab === 'invoices' && (
          <>
            <FurniroPageBanner title="My Invoices" />
            <InvoicesView />
          </>
        )}

        {activeTab === 'vendor' && (
          <>
            <FurniroPageBanner title="Vendor Portal" />
            <VendorDashboard />
          </>
        )}

        {activeTab === 'admin' && (
          <>
            <FurniroPageBanner title="Admin Panel" />
            <AdminDashboard />
          </>
        )}

        <ProductDetailModal />
        <CartDrawer />
        <CheckoutModal />
        <AuthModal />
      </main>

      <FurniroTrustStrip />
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
