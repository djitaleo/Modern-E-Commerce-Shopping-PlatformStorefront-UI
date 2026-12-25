import React, { useState } from 'react';
import { Heart, Share2, Eye, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { useShop } from '../context/ShopContext';
import { resolveProductImage } from '../utils/productImage';

interface ProductCardProps {
  product: Product;
  listMode?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, listMode = false }) => {
  const { addToCart, toggleWishlist, isInWishlist, setSelectedProduct, showToast } = useShop();
  const [imgFailed, setImgFailed] = useState(false);
  const inWishlist = isInWishlist(product.id);

  const isNew = product.status === 'NEW' || product.status === 'NUEVO';
  const badgeLabel = isNew ? 'New' : product.status;
  const badgeBg = isNew ? 'bg-[#2EC1AC]' : 'bg-[#E97171]';

  const subtitle = product.Category?.name || product.Brand?.name || 'Curated Essential';

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast(`Copied link for ${product.name}`);
  };

  if (listMode) {
    return (
      <article className="bg-[#F4F5F7] flex flex-col sm:flex-row overflow-hidden group transition-colors hover:bg-[#EFEFF2]">
        <div
          onClick={() => setSelectedProduct(product)}
          className="relative w-full sm:w-56 aspect-square shrink-0 overflow-hidden bg-[#EAEAEA] cursor-pointer"
        >
          {!imgFailed ? (
            <img
              src={resolveProductImage(product.imageUrl)}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#F9F1E7] text-[#B88E2F]">
              <ShoppingBag className="w-10 h-10" strokeWidth={1.3} />
            </div>
          )}

          {product.status && (
            <span
              className={`absolute top-4 right-4 w-11 h-11 rounded-full ${badgeBg} text-white text-xs font-medium flex items-center justify-center`}
            >
              {badgeLabel}
            </span>
          )}
        </div>

        <div className="p-6 flex flex-col justify-between flex-1 gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#898989] uppercase tracking-wider">
              {subtitle}
            </p>
            <h3
              onClick={() => setSelectedProduct(product)}
              className="text-lg font-semibold text-[#3A3A3A] hover:text-[#B88E2F] transition-colors cursor-pointer"
            >
              {product.name}
            </h3>
            <p className="text-sm text-[#666666] line-clamp-2 max-w-2xl">
              {product.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-xl font-semibold text-[#3A3A3A]">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-[#B0B0B0] line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => addToCart(product.id)}
                className="px-7 py-2.5 bg-[#B88E2F] hover:bg-[#9F7A26] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Add to cart
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`p-2.5 bg-white border border-gray-200 hover:border-[#B88E2F] transition-colors cursor-pointer ${
                  inWishlist ? 'text-[#E97171]' : 'text-[#3A3A3A]'
                }`}
              >
                <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={() => setSelectedProduct(product)}
                aria-label="Quick view"
                className="p-2.5 bg-white border border-gray-200 hover:border-[#B88E2F] text-[#3A3A3A] transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-[#F4F5F7] flex flex-col relative group overflow-hidden">
      {/* Square Product Image */}
      <div
        onClick={() => setSelectedProduct(product)}
        className="relative aspect-square w-full overflow-hidden bg-[#EAEAEA] cursor-pointer"
      >
        {!imgFailed ? (
          <img
            src={resolveProductImage(product.imageUrl)}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#F9F1E7] text-[#B88E2F]">
            <ShoppingBag className="w-12 h-12" strokeWidth={1.3} />
          </div>
        )}

        {/* Furniro circular corner badge */}
        {product.status && (
          <span
            className={`absolute top-5 right-5 w-12 h-12 rounded-full ${badgeBg} text-white text-sm font-medium flex items-center justify-center`}
          >
            {badgeLabel}
          </span>
        )}
      </div>

      {/* Info Footer Block (#F4F5F7) */}
      <div className="px-4 pt-4 pb-6 flex-1 flex flex-col justify-between">
        <div>
          <h3
            onClick={() => setSelectedProduct(product)}
            className="text-lg font-semibold text-[#3A3A3A] leading-snug line-clamp-1 hover:text-[#B88E2F] transition-colors cursor-pointer mb-1"
          >
            {product.name}
          </h3>
          <p className="text-sm font-medium text-[#898989] mb-2">{subtitle}</p>
        </div>

        <div className="flex items-baseline justify-between gap-2 tabular-nums">
          <span className="text-lg font-semibold text-[#3A3A3A]">
            ${product.price.toFixed(2)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-sm text-[#B0B0B0] line-through">
              ${product.originalPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>

      {/* Furniro Hover Overlay */}
      <div className="absolute inset-0 bg-[#3A3A3A]/72 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center px-4 gap-5">
        <button
          onClick={e => {
            e.stopPropagation();
            addToCart(product.id);
          }}
          className="px-10 py-3 bg-white hover:bg-[#B88E2F] text-[#B88E2F] hover:text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Add to cart
        </button>

        <div className="flex items-center gap-4 text-white text-sm font-semibold">
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1 hover:text-[#FFF3E3] transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" /> Share
          </button>
          <button
            onClick={e => {
              e.stopPropagation();
              setSelectedProduct(product);
            }}
            className="inline-flex items-center gap-1 hover:text-[#FFF3E3] transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" /> View
          </button>
          <button
            onClick={e => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
              inWishlist ? 'text-[#E97171]' : 'hover:text-[#FFF3E3]'
            }`}
          >
            <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} /> Like
          </button>
        </div>
      </div>
    </article>
  );
};
