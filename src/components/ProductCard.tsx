import React from 'react';
import { Star, Heart, ShoppingCart } from 'lucide-react';
import { Product } from '../types';
import { useShop } from '../context/ShopContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist, setSelectedProduct } = useShop();
  const inWishlist = isInWishlist(product.id);

  const getBadgeColor = (status: string) => {
    switch (status) {
      case 'NUEVO': case 'NEW': return 'bg-[#2563EB] text-white';
      case '-20%': case 'SALE': return 'bg-[#16A34A] text-white';
      case '-15%': case '-10%': case '-25%': case 'DISCOUNT': return 'bg-[#EF4444] text-white';
      default: return 'bg-[#2563EB] text-white';
    }
  };

  const formatPrice = (price: number) => {
    return price.toFixed(2);
  };

  return (
    <div className="bg-white rounded-2xl p-4 shadow-xs hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col justify-between group relative">
      <div>
        {/* Top badges & Wishlist */}
        <div className="relative mb-4 overflow-hidden rounded-xl bg-[#F3F4F6] aspect-square flex items-center justify-center">
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 cursor-pointer"
            onClick={() => setSelectedProduct(product)}
          />
          
          {product.status && (
            <span className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] font-bold tracking-wider rounded-md uppercase shadow-xs ${getBadgeColor(product.status)}`}>
              {product.status}
            </span>
          )}

          <button
            onClick={() => toggleWishlist(product.id)}
            className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-colors cursor-pointer shadow-xs ${inWishlist ? 'bg-red-50 text-[#EF4444]' : 'bg-white/80 text-gray-600 hover:text-[#EF4444]'}`}
            title="Wishlist"
          >
            <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Product Name */}
        <h4 
          onClick={() => setSelectedProduct(product)}
          className="font-semibold text-sm text-[#111827] line-clamp-2 hover:text-[#2563EB] cursor-pointer transition-colors mb-2 min-h-[40px]"
        >
          {product.name}
        </h4>

        {/* Customer Star Rating & Reviews */}
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex items-center text-amber-500">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span className="text-xs font-bold text-[#111827] ml-1">{product.rating}</span>
          </div>
          <span className="text-xs text-[#6B7280]">({product.reviewsCount})</span>
        </div>
      </div>

      {/* Pricing & Add to Cart */}
      <div className="pt-3 border-t border-gray-100 space-y-3 mt-auto">
        <div className="flex items-baseline gap-2">
          <span className="text-base font-bold text-[#111827]">
            ${formatPrice(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-[#6B7280] line-through">
              ${formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          onClick={() => addToCart(product.id)}
          className="w-full py-2.5 bg-blue-50 hover:bg-[#2563EB] text-[#2563EB] hover:text-white rounded-xl transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2 text-xs font-semibold"
        >
          <ShoppingCart className="w-4 h-4" /> Add to Cart
        </button>
      </div>
    </div>
  );
};
