import React, { useState } from 'react';
import { X, User as UserIcon, Lock, Mail, Store } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const AuthModal: React.FC = () => {
  const { isAuthOpen, setIsAuthOpen, login, register, showToast } = useShop();
  const [isLogin, setIsLogin] = useState(true);
  
  const [email, setEmail] = useState('john@example.com');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [storeName, setStoreName] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isAuthOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password, role, storeName);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 relative p-8">
        <button
          onClick={() => setIsAuthOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-[#3A3A3A] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <svg
            viewBox="0 0 36 32"
            className="w-11 h-10 mx-auto mb-3 text-[#B88E2F]"
            fill="none"
            aria-hidden="true"
          >
            <path d="M18 3L3 28H12L18 17.5L24 28H33L18 3Z" fill="currentColor" />
            <path d="M12.5 28L18 18.5L23.5 28H12.5Z" fill="#E2C07D" />
          </svg>
          <h2 className="text-2xl font-bold text-[#3A3A3A]">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <p className="text-xs text-[#666666] mt-1">
            {isLogin ? 'Sign in to access your cart, wishlist, and orders' : 'Join ShopVerse as a customer or vendor'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-[#EF4444] text-xs rounded-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-[#666666] mb-1">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm text-sm focus:border-[#B88E2F]"
                />
                <UserIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#666666] mb-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm text-sm focus:border-[#B88E2F]"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#666666] mb-1">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm text-sm focus:border-[#B88E2F]"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            </div>
          </div>

          {!isLogin && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#666666] mb-1">Account Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm text-sm focus:border-[#B88E2F]"
                >
                  <option value="CUSTOMER">Customer (Shopper)</option>
                  <option value="VENDOR">Vendor (Seller)</option>
                </select>
              </div>

              {role === 'VENDOR' && (
                <div>
                  <label className="block text-xs font-semibold text-[#666666] mb-1">Store Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="My Store Name"
                      value={storeName}
                      onChange={e => setStoreName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-sm text-sm focus:border-[#B88E2F]"
                    />
                    <Store className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  </div>
                </div>
              )}
            </>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-[#B88E2F] hover:bg-[#9F7A26] text-white rounded-md text-sm font-semibold transition-all shadow-md cursor-pointer mt-2"
          >
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* Quick demo login shortcuts */}
        <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
          <p className="text-[10px] text-center text-[#666666] uppercase tracking-wider font-semibold">Demo Quick Login</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => { setEmail('john@example.com'); setPassword('password123'); login('john@example.com', 'password123'); }}
              className="py-1.5 px-2 bg-gray-100 hover:bg-[#F9F1E7] text-gray-700 hover:text-[#B88E2F] text-[11px] font-medium rounded-lg transition-colors cursor-pointer"
            >
              Customer
            </button>
            <button
              onClick={() => { setEmail('vendor@techpro.com'); setPassword('password123'); login('vendor@techpro.com', 'password123'); }}
              className="py-1.5 px-2 bg-gray-100 hover:bg-[#F9F1E7] text-gray-700 hover:text-[#B88E2F] text-[11px] font-medium rounded-lg transition-colors cursor-pointer"
            >
              Vendor
            </button>
            <button
              onClick={() => { setEmail('admin@shopverse.com'); setPassword('password123'); login('admin@shopverse.com', 'password123'); }}
              className="py-1.5 px-2 bg-gray-100 hover:bg-[#F9F1E7] text-gray-700 hover:text-[#B88E2F] text-[11px] font-medium rounded-lg transition-colors cursor-pointer"
            >
              Admin
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs text-[#B88E2F] hover:underline font-medium cursor-pointer"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};
