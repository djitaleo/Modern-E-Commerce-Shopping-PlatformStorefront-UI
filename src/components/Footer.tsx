import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';

export const Footer: React.FC = () => {
  const { setActiveTab, updateFilter, showToast } = useShop();
  const [email, setEmail] = useState('');

  const navigateTo = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'home' || tab === 'shop') {
      updateFilter('category', 'All Products');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Subscribed to ShopVerse updates');
    setEmail('');
  };

  return (
    <footer className="bg-white border-t border-gray-200 pt-12 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-gray-200">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <h2 className="text-2xl font-bold text-[#000000]">ShopVerse.</h2>
            <p className="text-sm text-[#9F9F9F] leading-relaxed max-w-xs">
              400 University Drive Suite 200 Coral Gables,
              <br />
              FL 33134 USA
            </p>
          </div>

          {/* Links Column */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-sm font-medium text-[#9F9F9F]">Links</h3>
            <ul className="space-y-4 text-sm font-medium text-[#000000]">
              <li>
                <button
                  onClick={() => navigateTo('home')}
                  className="hover:text-[#B88E2F] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('shop')}
                  className="hover:text-[#B88E2F] transition-colors cursor-pointer"
                >
                  Shop
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('offers')}
                  className="hover:text-[#B88E2F] transition-colors cursor-pointer"
                >
                  Offers
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('contact')}
                  className="hover:text-[#B88E2F] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Help Column */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-sm font-medium text-[#9F9F9F]">Help</h3>
            <ul className="space-y-4 text-sm font-medium text-[#000000]">
              <li>
                <button
                  onClick={() => navigateTo('transactions')}
                  className="hover:text-[#B88E2F] transition-colors cursor-pointer"
                >
                  Transactions
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('invoices')}
                  className="hover:text-[#B88E2F] transition-colors cursor-pointer"
                >
                  My Invoices
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('contact')}
                  className="hover:text-[#B88E2F] transition-colors cursor-pointer"
                >
                  Returns
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('contact')}
                  className="hover:text-[#B88E2F] transition-colors cursor-pointer"
                >
                  Privacy Policies
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-4 space-y-6">
            <h3 className="text-sm font-medium text-[#9F9F9F]">Newsletter</h3>
            <form onSubmit={handleSubscribe} className="flex flex-wrap sm:flex-nowrap items-end gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter Your Email Address"
                className="flex-1 min-w-[180px] pb-1.5 border-b border-[#000000] text-sm text-[#333333] placeholder:text-[#9F9F9F] focus:outline-hidden focus:border-[#B88E2F] bg-transparent"
              />
              <button
                type="submit"
                className="pb-1.5 border-b border-[#000000] hover:border-[#B88E2F] text-sm font-medium text-[#000000] hover:text-[#B88E2F] uppercase tracking-wide cursor-pointer transition-colors shrink-0"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="pt-8 text-sm text-[#000000]">
          2026 ShopVerse. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
