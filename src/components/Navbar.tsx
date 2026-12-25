import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingCart,
  Heart,
  Search,
  User as UserIcon,
  Menu,
  X,
  Shield,
  Store,
  LogOut,
  FileText,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const Navbar: React.FC = () => {
  const {
    user,
    logout,
    cart,
    wishlist,
    filters,
    updateFilter,
    setIsCartOpen,
    setIsAuthOpen,
    activeTab,
    setActiveTab,
  } = useShop();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(filters.search);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const cartItemCount = cart?.CartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const wishlistCount = wishlist.length;

  const navigateTo = (tab: string, resetCategory = false) => {
    setActiveTab(tab);
    if (resetCategory) updateFilter('category', 'All Products');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter('search', searchInput);
    setActiveTab('shop');
    setSearchOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Shop' },
    { id: 'offers', label: 'Offers' },
    { id: 'contact', label: 'Contact' },
    { id: 'transactions', label: 'Transactions' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Brand Logo */}
          <button
            onClick={() => navigateTo('home', true)}
            className="flex items-center gap-2.5 cursor-pointer text-left shrink-0 focus:outline-hidden group"
          >
            <svg
              viewBox="0 0 36 32"
              className="w-9 h-8 shrink-0 text-[#B88E2F] group-hover:text-[#9F7A26] transition-colors"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M18 3L3 28H12L18 17.5L24 28H33L18 3Z"
                fill="currentColor"
              />
              <path
                d="M12.5 28L18 18.5L23.5 28H12.5Z"
                fill="#E2C07D"
              />
            </svg>
            <span className="text-2xl font-bold tracking-tight text-[#000000] whitespace-nowrap">
              ShopVerse
            </span>
          </button>

          {/* Desktop Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 lg:gap-11">
            {navItems.map(item => {
              const isActive =
                activeTab === item.id ||
                (item.id === 'shop' && activeTab === 'new-arrivals');
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id, item.id === 'home' || item.id === 'offers')}
                  className={`relative py-1 text-sm lg:text-[15px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'text-[#B88E2F]'
                      : 'text-[#000000] hover:text-[#B88E2F]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#B88E2F]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {/* Account */}
            <div className="relative" ref={dropdownRef}>
              {user ? (
                <>
                  <button
                    onClick={() => setUserDropdownOpen(prev => !prev)}
                    className="p-1.5 text-[#000000] hover:text-[#B88E2F] transition-colors cursor-pointer flex items-center gap-1.5"
                    aria-label="Account menu"
                    title={user.name}
                  >
                    <UserIcon className="w-[22px] h-[22px]" strokeWidth={1.75} />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-3 w-60 bg-white border border-gray-200 shadow-xl py-2 z-50">
                      <div className="px-4 py-3 border-b border-gray-100 bg-[#FCF8F3]">
                        <p className="text-[11px] text-[#666666]">Signed in as</p>
                        <p className="text-sm font-semibold text-[#333333] truncate">{user.name}</p>
                        <p className="text-xs text-[#898989] truncate">{user.email}</p>
                        <span className="inline-block mt-1.5 px-2 py-0.5 bg-[#F9F1E7] text-[#B88E2F] text-[10px] font-semibold uppercase tracking-wider">
                          {user.role}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          navigateTo('invoices');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-[#333333] hover:bg-[#FCF8F3] hover:text-[#B88E2F] flex items-center gap-2.5 cursor-pointer transition-colors"
                      >
                        <FileText className="w-4 h-4" /> My Invoices
                      </button>

                      {user.role === 'VENDOR' && (
                        <button
                          onClick={() => {
                            navigateTo('vendor');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-[#333333] hover:bg-[#FCF8F3] hover:text-[#B88E2F] flex items-center gap-2.5 cursor-pointer transition-colors"
                        >
                          <Store className="w-4 h-4" /> Vendor Dashboard
                        </button>
                      )}

                      {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
                        <button
                          onClick={() => {
                            navigateTo('admin');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-[#333333] hover:bg-[#FCF8F3] hover:text-[#B88E2F] flex items-center gap-2.5 cursor-pointer transition-colors"
                        >
                          <Shield className="w-4 h-4" /> Admin Control Panel
                        </button>
                      )}

                      <button
                        onClick={() => {
                          logout();
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-[#E97171] hover:bg-red-50 flex items-center gap-2.5 cursor-pointer border-t border-gray-100 mt-1 transition-colors"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <button
                  onClick={() => setIsAuthOpen(true)}
                  className="p-1.5 text-[#000000] hover:text-[#B88E2F] transition-colors cursor-pointer flex items-center gap-1.5"
                  aria-label="Sign in"
                  title="Sign in"
                >
                  <UserIcon className="w-[22px] h-[22px]" strokeWidth={1.75} />
                </button>
              )}
            </div>

            {/* Search Toggle */}
            <button
              onClick={() => setSearchOpen(prev => !prev)}
              className="p-1.5 text-[#000000] hover:text-[#B88E2F] transition-colors cursor-pointer"
              aria-label="Search products"
              title="Search"
            >
              <Search className="w-[22px] h-[22px]" strokeWidth={1.75} />
            </button>

            {/* Wishlist */}
            <button
              onClick={() => navigateTo('shop')}
              className="relative p-1.5 text-[#000000] hover:text-[#B88E2F] transition-colors cursor-pointer"
              title="Wishlist"
              aria-label="Wishlist"
            >
              <Heart className="w-[22px] h-[22px]" strokeWidth={1.75} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-1 bg-[#B88E2F] text-white text-[10px] font-semibold min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Cart */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-1.5 text-[#000000] hover:text-[#B88E2F] transition-colors cursor-pointer"
              title="Shopping Cart"
              aria-label={`Shopping Cart (${cartItemCount} items)`}
            >
              <ShoppingCart className="w-[22px] h-[22px]" strokeWidth={1.75} />
              {cartItemCount > 0 && (
                <span className="absolute -top-0.5 -right-1 bg-[#B88E2F] text-white text-[10px] font-semibold min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center tabular-nums">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="md:hidden p-1.5 text-[#000000] hover:text-[#B88E2F] cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-gray-100 bg-[#FCF8F3]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#898989] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search products, categories, or brands..."
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 text-sm text-[#333333] focus:outline-hidden focus:border-[#B88E2F]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#B88E2F] hover:bg-[#9F7A26] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-2.5 text-[#666666] hover:text-[#000000] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pt-3 pb-5 space-y-1 shadow-lg">
          <form onSubmit={handleSearchSubmit} className="relative mb-3">
            <input
              type="text"
              placeholder="Search products..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F9F1E7] text-[#333333] focus:outline-hidden"
            />
            <Search className="w-4 h-4 text-[#898989] absolute left-3 top-1/2 -translate-y-1/2" />
          </form>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => navigateTo(item.id, item.id === 'home')}
              className={`block w-full text-left px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === item.id
                  ? 'text-[#B88E2F] bg-[#FCF8F3]'
                  : 'text-[#333333] hover:bg-[#FCF8F3]'
              }`}
            >
              {item.label}
            </button>
          ))}
          {user && (
            <button
              onClick={() => navigateTo('invoices')}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#333333] hover:bg-[#FCF8F3] cursor-pointer"
            >
              My Invoices
            </button>
          )}
        </div>
      )}
    </header>
  );
};
