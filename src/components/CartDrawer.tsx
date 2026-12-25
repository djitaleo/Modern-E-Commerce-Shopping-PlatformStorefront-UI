import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { resolveProductImage } from '../utils/productImage';

export const CartDrawer: React.FC = () => {
  const { cart, isCartOpen, setIsCartOpen, updateCartQuantity, removeFromCart, setIsCheckoutOpen } = useShop();

  if (!isCartOpen) return null;

  const items = cart?.CartItems || [];
  const subtotal = items.reduce((sum, item) => sum + (item.Product?.price || 0) * item.quantity, 0);
  const freeShippingThreshold = 50.0;
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity" onClick={() => setIsCartOpen(false)} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#B88E2F]" />
              <h2 className="text-lg font-bold text-[#3A3A3A]">Shopping Cart ({items.length})</h2>
            </div>
            <button 
              onClick={() => setIsCartOpen(false)}
              className="p-2 rounded-full hover:bg-gray-100 text-[#3A3A3A] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          <div className="bg-[#F9F1E7] p-4 border-b border-[#E8DFD3]">
            <div className="flex justify-between text-xs font-semibold text-[#B88E2F] mb-1.5">
              <span>{remainingForFreeShipping === 0 ? 'You unlocked Free Shipping!' : `Add $${remainingForFreeShipping.toFixed(2)} more for Free Shipping`}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-[#E8DFD3] h-2 rounded-full overflow-hidden">
              <div className="bg-[#B88E2F] h-full rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 bg-gray-100 text-[#666666] rounded-full flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-[#3A3A3A]">Your cart is empty</h3>
                <p className="text-sm text-[#666666]">Discover our products and add items to your cart.</p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-6 py-2.5 bg-[#B88E2F] text-white rounded-full text-xs font-semibold cursor-pointer shadow-sm hover:bg-[#9F7A26] transition-colors"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              items.map(item => (
                <div key={item.id} className="flex gap-4 p-4 bg-gray-50 rounded-md border border-gray-100 items-center">
                  <img 
                    src={resolveProductImage(item.Product?.imageUrl)} 
                    alt={item.Product?.name} 
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-cover bg-white"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-[#3A3A3A] truncate">{item.Product?.name}</h4>
                    <p className="text-sm font-bold text-[#B88E2F] mt-0.5">${(item.Product?.price || 0).toFixed(2)}</p>

                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border border-gray-200 bg-white rounded-lg overflow-hidden">
                        <button 
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          className="px-2 py-1 text-xs font-bold text-[#3A3A3A] hover:bg-gray-100 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="px-3 py-1 text-xs font-bold text-[#3A3A3A]">{item.quantity}</span>
                        <button 
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-1 text-xs font-bold text-[#3A3A3A] hover:bg-gray-100 cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-500 hover:text-red-700 p-1 cursor-pointer transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Subtotal & Checkout */}
          {items.length > 0 && (
            <div className="p-6 border-t border-gray-100 bg-white space-y-4 shadow-lg">
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-[#666666]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#3A3A3A]">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-[#666666]">
                  <span>Shipping</span>
                  <span className="font-semibold text-[#16A34A]">{subtotal >= 50 ? 'FREE' : '$5.00'}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#3A3A3A] pt-2 border-t border-gray-100">
                  <span>Total</span>
                  <span className="text-xl text-[#B88E2F]">${(subtotal + (subtotal >= 50 ? 0 : 5)).toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }}
                className="w-full py-3.5 bg-[#B88E2F] hover:bg-[#9F7A26] text-white rounded-md text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
