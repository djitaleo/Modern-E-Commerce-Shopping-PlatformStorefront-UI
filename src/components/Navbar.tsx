import React, { useState } from 'react';
import { ShoppingCart, Heart, Search, User as UserIcon, Menu, X, Shield, Store, LogOut, FileText } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const Navbar: React.FC = () => {
  const { 
    user, logout, cart, wishlist, filters, updateFilter, 
    setIsCartOpen, setIsAuthOpen, activeTab, setActiveTab 
  } = useShop();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(filters.search);

  const cartItemCount = cart?.CartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const wishlistCount = wishlist.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter('search', searchInput);
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-xs">
      {/* A. Top Announcement Bar */}
      <div className="bg-[#111827] text-white text-xs py-2 px-4 text-center font-medium tracking-wide">
        Free shipping on orders over $50.00
      </div>

      {/* B. Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Company Logo */}
          <div className="flex items-center gap-8">
            <button 
              onClick={() => { setActiveTab('shop'); updateFilter('category', 'All Products'); }}
              className="flex items-center gap-3 cursor-pointer text-left focus:outline-hidden group"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#2563EB] to-indigo-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
                S
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-extrabold tracking-tight text-[#111827]">ShopVerse</span>
                  <span className="px-1.5 py-0.5 bg-blue-50 text-[#2563EB] text-[9px] font-bold rounded uppercase tracking-wider">PRO</span>
                </div>
                <span className="block text-[10px] text-[#6B7280] font-semibold uppercase tracking-wider">Global Marketplace</span>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              <button 
                onClick={() => { setActiveTab('shop'); updateFilter('category', 'All Products'); }}
                className={`text-sm font-medium transition-colors cursor-pointer ${activeTab === 'shop' && filters.category === 'All Products' ? 'text-[#2563EB] font-semibold' : 'text-[#111827] hover:text-[#2563EB]'}`}
              >
                Home
              </button>
              <button 
                onClick={() => { setActiveTab('shop'); }}
                className={`text-sm font-medium transition-colors cursor-pointer ${activeTab === 'shop' ? 'text-[#2563EB] font-semibold' : 'text-[#111827] hover:text-[#2563EB]'}`}
              >
                Shop
              </button>
              <button 
                onClick={() => { setActiveTab('offers'); updateFilter('category', 'All Products'); }}
                className={`text-sm font-medium transition-colors cursor-pointer ${activeTab === 'offers' ? 'text-[#2563EB] font-semibold' : 'text-[#111827] hover:text-[#2563EB]'}`}
              >
                Offers
              </button>
              <button 
                onClick={() => { setActiveTab('new-arrivals'); }}
                className={`text-sm font-medium transition-colors cursor-pointer ${activeTab === 'new-arrivals' ? 'text-[#2563EB] font-semibold' : 'text-[#111827] hover:text-[#2563EB]'}`}
              >
                New Arrivals
              </button>
              <button 
                onClick={() => { setActiveTab('contact'); }}
                className={`text-sm font-medium transition-colors cursor-pointer ${activeTab === 'contact' ? 'text-[#2563EB] font-semibold' : 'text-[#111827] hover:text-[#2563EB]'}`}
              >
                Contact
              </button>
              <button 
                onClick={() => { setActiveTab('transactions'); }}
                className={`text-sm font-medium transition-colors cursor-pointer flex items-center gap-1 ${activeTab === 'transactions' ? 'text-[#2563EB] font-semibold' : 'text-[#111827] hover:text-[#2563EB]'}`}
              >
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Transactions
              </button>
            </nav>
          </div>

          {/* Search bar & Action Icons */}
          <div className="flex items-center gap-4">
            <form onSubmit={handleSearchSubmit} className="hidden lg:flex items-center relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                className="w-64 pl-9 pr-4 py-2 text-sm bg-[#F3F4F6] border border-transparent rounded-full focus:outline-hidden focus:border-[#2563EB] focus:bg-white transition-all"
              />
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-3" />
            </form>

            {/* Wishlist Icon */}
            <button 
              onClick={() => { setActiveTab('shop'); }}
              className="relative p-2 text-[#111827] hover:text-[#2563EB] transition-colors cursor-pointer"
              title="Wishlist"
              aria-label="Wishlist"
            >
              <Heart className="w-6 h-6" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 bg-[#EF4444] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Cart Icon with dynamic item counter */}
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 bg-[#F3F4F6] hover:bg-blue-50 text-[#111827] hover:text-[#2563EB] rounded-full transition-all cursor-pointer flex items-center gap-2 px-3"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5 text-[#2563EB]" />
              <span className="text-xs font-semibold hidden sm:inline">Cart</span>
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#2563EB] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* User Account Dropdown / Login */}
            <div className="relative">
              {user ? (
                <div>
                  <button 
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-full hover:bg-[#F3F4F6] transition-colors cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#2563EB] text-white font-bold flex items-center justify-center text-sm">
                      {user.name.charAt(0)}
                    </div>
                    <span className="text-sm font-medium hidden md:inline">{user.name.split(' ')[0]}</span>
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs text-[#6B7280]">Signed in as</p>
                        <p className="text-sm font-semibold text-[#111827] truncate">{user.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 bg-blue-50 text-[#2563EB] text-[10px] font-bold rounded uppercase">
                          {user.role}
                        </span>
                      </div>

                      <button 
                        onClick={() => { setActiveTab('invoices'); setUserDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-[#111827] hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                      >
                        <FileText className="w-4 h-4 text-[#2563EB]" /> My Invoices
                      </button>

                      {user.role === 'VENDOR' && (
                        <button 
                          onClick={() => { setActiveTab('vendor'); setUserDropdownOpen(false); }}
                          className="w-full text-left px-4 py-2 text-sm text-[#111827] hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                        >
                          <Store className="w-4 h-4 text-[#2563EB]" /> Vendor Dashboard
                        </button>
                      )}

                      {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
                        <button 
                          onClick={() => { setActiveTab('admin'); setUserDropdownOpen(false); }}
                          className="w-full text-left px-4 py-2 text-sm text-[#111827] hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                        >
                          <Shield className="w-4 h-4 text-[#2563EB]" /> Admin Control Panel
                        </button>
                      )}

                      <button 
                        onClick={() => { logout(); setUserDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-[#EF4444] hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button 
                  onClick={() => setIsAuthOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-full text-sm font-medium transition-colors cursor-pointer shadow-sm"
                >
                  <UserIcon className="w-4 h-4" /> Sign In
                </button>
              )}
            </div>

            {/* Mobile menu button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#111827] hover:text-[#2563EB] cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pt-2 pb-4 space-y-2 shadow-lg">
          <form onSubmit={handleSearchSubmit} className="relative mb-3">
            <input
              type="text"
              placeholder="Search products..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-[#F3F4F6] rounded-full"
            />
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-3" />
          </form>
          <button 
            onClick={() => { setActiveTab('shop'); setMobileMenuOpen(false); }}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#111827] rounded-lg hover:bg-gray-50"
          >
            Home / Shop
          </button>
          <button 
            onClick={() => { setActiveTab('offers'); setMobileMenuOpen(false); }}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#111827] rounded-lg hover:bg-gray-50"
          >
            Offers
          </button>
          <button 
            onClick={() => { setActiveTab('new-arrivals'); setMobileMenuOpen(false); }}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#111827] rounded-lg hover:bg-gray-50"
          >
            New Arrivals
          </button>
          <button 
            onClick={() => { setActiveTab('contact'); setMobileMenuOpen(false); }}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#111827] rounded-lg hover:bg-gray-50"
          >
            Contact
          </button>
          <button 
            onClick={() => { setActiveTab('transactions'); setMobileMenuOpen(false); }}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#111827] rounded-lg hover:bg-gray-50"
          >
            Transactions
          </button>
          {user && (
            <button 
              onClick={() => { setActiveTab('invoices'); setMobileMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 text-sm font-medium text-[#111827] rounded-lg hover:bg-gray-50"
            >
              My Invoices
            </button>
          )}
        </div>
      )}
    </header>
  );
};
