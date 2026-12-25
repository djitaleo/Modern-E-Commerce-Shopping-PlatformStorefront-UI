import React, { useState } from 'react';
import { X, Star, ShoppingCart, Heart, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { resolveProductImage } from '../utils/productImage';

export const ProductDetailModal: React.FC = () => {
  const { selectedProduct, setSelectedProduct, addToCart, toggleWishlist, isInWishlist } = useShop();
  const [quantity, setQuantity] = useState(1);

  if (!selectedProduct) return null;

  const inWishlist = isInWishlist(selectedProduct.id);

  const handleAddToCart = () => {
    addToCart(selectedProduct.id, quantity);
    setSelectedProduct(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 relative">
        <button
          onClick={() => setSelectedProduct(null)}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/80 hover:bg-gray-100 text-[#3A3A3A] transition-colors cursor-pointer shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Image Gallery */}
          <div className="bg-[#F4F5F7] p-8 flex items-center justify-center relative">
            <img 
              src={resolveProductImage(selectedProduct.imageUrl)} 
              alt={selectedProduct.name}
              referrerPolicy="no-referrer"
              className="max-h-96 w-full object-cover shadow-sm"
            />
            {selectedProduct.status && selectedProduct.status !== 'REGULAR' && (
              <span className="absolute top-6 left-6 px-3 py-1 bg-[#B88E2F] text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm">
                {selectedProduct.status}
              </span>
            )}
          </div>

          {/* Product Info & Actions */}
          <div className="p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#B88E2F] mb-1 block">
                  {selectedProduct.Category?.name || 'Electronics'} &bull; {selectedProduct.Brand?.name || 'TechPro'}
                </span>
                <h2 className="text-2xl font-bold text-[#3A3A3A]">{selectedProduct.name}</h2>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-2">
                <div className="flex items-center text-amber-500">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-sm font-bold text-[#3A3A3A] ml-1">{selectedProduct.rating}</span>
                </div>
                <span className="text-xs text-[#666666]">({selectedProduct.reviewsCount} customer reviews)</span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 tabular-nums">
                <span className="text-3xl font-bold text-[#3A3A3A]">
                  ${selectedProduct.price.toFixed(2)}
                </span>
                {selectedProduct.originalPrice && selectedProduct.originalPrice > selectedProduct.price && (
                  <span className="text-base text-[#898989] line-through">
                    ${selectedProduct.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>

              <p className="text-sm text-[#666666] leading-relaxed">
                {selectedProduct.description}
              </p>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs text-[#3A3A3A] bg-gray-50 p-2.5 rounded-sm">
                  <Truck className="w-4 h-4 text-[#B88E2F]" />
                  <span>Free Shipping over $50</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#3A3A3A] bg-gray-50 p-2.5 rounded-sm">
                  <RotateCcw className="w-4 h-4 text-[#B88E2F]" />
                  <span>30-Day Easy Returns</span>
                </div>
              </div>
            </div>

            {/* Quantity and Add to Cart */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-200 rounded-sm overflow-hidden">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 bg-gray-50 hover:bg-gray-100 text-[#3A3A3A] text-sm font-bold transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-2 text-sm font-bold text-[#3A3A3A]">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-2 bg-gray-50 hover:bg-gray-100 text-[#3A3A3A] text-sm font-bold transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-3 bg-[#B88E2F] hover:bg-[#9F7A26] text-white rounded-sm text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" /> Add to Cart
                </button>

                <button
                  onClick={() => toggleWishlist(selectedProduct.id)}
                  className={`p-3 rounded-sm border transition-colors cursor-pointer ${inWishlist ? 'bg-red-50 border-red-200 text-[#EF4444]' : 'border-gray-200 text-gray-600 hover:text-[#EF4444]'}`}
                  title="Wishlist"
                >
                  <Heart className={`w-5 h-5 ${inWishlist ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
