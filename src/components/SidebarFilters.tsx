import React from 'react';
import { Star, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const SidebarFilters: React.FC = () => {
  const { categories, brands, filters, updateFilter } = useShop();

  const handleReset = () => {
    updateFilter('category', 'All Products');
    updateFilter('brand', 'All');
    updateFilter('minPrice', 0);
    updateFilter('maxPrice', 500);
    updateFilter('rating', 0);
    updateFilter('search', '');
  };

  return (
    <div className="bg-[#FCF8F3] border border-[#E8DFD3] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {/* Header row spanning full width on larger screens */}
      <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between border-b border-[#E8DFD3] pb-3 -mb-2">
        <h3 className="text-sm font-semibold text-[#333333] uppercase tracking-wider flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#B88E2F]" /> Refine Products
        </h3>
        <button
          onClick={handleReset}
          className="text-xs text-[#B88E2F] hover:text-[#9F7A26] hover:underline flex items-center gap-1 font-medium cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset All
        </button>
      </div>

      {/* Categories */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#333333]">Categories</h4>
        <div className="space-y-1">
          {categories.map(cat => {
            const active = filters.category === cat.name || filters.category === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => updateFilter('category', cat.name)}
                className={`w-full text-left px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#B88E2F] text-white font-medium'
                    : 'text-[#666666] hover:bg-[#F9F1E7] hover:text-[#333333]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#333333]">Brands</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 text-sm text-[#666666] hover:text-[#333333] cursor-pointer">
            <input
              type="radio"
              name="brand"
              checked={filters.brand === 'All'}
              onChange={() => updateFilter('brand', 'All')}
              className="accent-[#B88E2F]"
            />
            <span>All Brands</span>
          </label>
          {brands.map(brand => (
            <label
              key={brand.id}
              className="flex items-center gap-2.5 text-sm text-[#666666] hover:text-[#333333] cursor-pointer"
            >
              <input
                type="radio"
                name="brand"
                checked={filters.brand === brand.name}
                onChange={() => updateFilter('brand', brand.name)}
                className="accent-[#B88E2F]"
              />
              <span>{brand.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#333333]">Max Price</h4>
        <div className="space-y-3 pt-1">
          <input
            type="range"
            min="0"
            max="500"
            value={filters.maxPrice}
            onChange={e => updateFilter('maxPrice', Number(e.target.value))}
            className="w-full accent-[#B88E2F] cursor-pointer"
          />
          <div className="flex justify-between text-xs font-medium text-[#333333] tabular-nums">
            <span>${filters.minPrice}</span>
            <span className="text-[#B88E2F]">Up to ${filters.maxPrice}</span>
          </div>
        </div>
      </div>

      {/* Ratings */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#333333]">Customer Rating</h4>
        <div className="space-y-1.5">
          {[5, 4, 3, 2, 1].map(stars => (
            <button
              key={stars}
              onClick={() => updateFilter('rating', filters.rating === stars ? 0 : stars)}
              className={`w-full flex items-center gap-1.5 px-2.5 py-1.5 text-sm transition-colors cursor-pointer ${
                filters.rating === stars
                  ? 'bg-[#F9F1E7] text-[#333333] font-medium border border-[#B88E2F]/40'
                  : 'hover:bg-[#F9F1E7] text-[#666666]'
              }`}
            >
              <div className="flex items-center gap-0.5 text-[#FFC700]">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${i < stars ? 'fill-current' : 'text-gray-300'}`}
                  />
                ))}
              </div>
              <span className="text-xs text-[#666666]">&amp; up</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
