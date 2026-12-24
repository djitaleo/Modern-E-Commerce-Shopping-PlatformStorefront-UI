import React from 'react';
import { Star, Filter, RotateCcw } from 'lucide-react';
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
    <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 space-y-8">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <h3 className="text-base font-bold text-[#111827] flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#2563EB]" /> Filters
        </h3>
        <button 
          onClick={handleReset}
          className="text-xs text-[#2563EB] hover:underline flex items-center gap-1 font-medium cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Reset All
        </button>
      </div>

      {/* Categories */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-[#111827]">Categories</h4>
        <div className="space-y-1">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => updateFilter('category', cat.name)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer flex items-center justify-between ${filters.category === cat.name || filters.category === cat.slug ? 'bg-blue-50 text-[#2563EB] font-semibold' : 'text-[#6B7280] hover:bg-gray-50 hover:text-[#111827]'}`}
            >
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filter by Price */}
      <div className="space-y-4">
        <h4 className="text-sm font-semibold text-[#111827]">Filter by Price</h4>
        <div className="space-y-3">
          <input 
            type="range"
            min="0"
            max="500"
            value={filters.maxPrice}
            onChange={e => updateFilter('maxPrice', Number(e.target.value))}
            className="w-full accent-[#2563EB] cursor-pointer"
          />
          <div className="flex justify-between text-xs text-[#6B7280]">
            <span>${filters.minPrice}</span>
            <span>${filters.maxPrice}</span>
          </div>
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-[#111827]">Brands</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-3 text-sm text-[#6B7280] cursor-pointer">
            <input 
              type="radio" 
              name="brand" 
              checked={filters.brand === 'All'}
              onChange={() => updateFilter('brand', 'All')}
              className="accent-[#2563EB]"
            />
            <span>All Brands</span>
          </label>
          {brands.map(brand => (
            <label key={brand.id} className="flex items-center gap-3 text-sm text-[#6B7280] cursor-pointer">
              <input 
                type="radio" 
                name="brand" 
                checked={filters.brand === brand.name}
                onChange={() => updateFilter('brand', brand.name)}
                className="accent-[#2563EB]"
              />
              <span>{brand.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Customer Ratings */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-[#111827]">Customer Ratings</h4>
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map(stars => (
            <button
              key={stars}
              onClick={() => updateFilter('rating', filters.rating === stars ? 0 : stars)}
              className={`w-full flex items-center justify-between p-2 rounded-lg text-sm transition-colors cursor-pointer ${filters.rating === stars ? 'bg-blue-50 text-[#2563EB] font-medium' : 'hover:bg-gray-50 text-[#6B7280]'}`}
            >
              <div className="flex items-center gap-1.5 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < stars ? 'fill-current' : 'text-gray-300'}`} 
                  />
                ))}
                <span className="text-xs text-[#111827] ml-1">&amp; above</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
