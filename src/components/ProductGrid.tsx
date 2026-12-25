import React, { useState } from 'react';
import { LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { ProductCard } from './ProductCard';
import { SidebarFilters } from './SidebarFilters';

const PAGE_SIZE = 12;

export const ProductGrid: React.FC = () => {
  const { products, totalProducts, totalPages, loading, filters, updateFilter } = useShop();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const startItem = totalProducts === 0 ? 0 : (filters.page - 1) * PAGE_SIZE + 1;
  const endItem = totalProducts === 0 ? 0 : startItem + products.length - 1;
  const hasActiveFilter =
    filters.category !== 'All Products' ||
    filters.brand !== 'All' ||
    filters.rating > 0 ||
    filters.maxPrice < 500 ||
    Boolean(filters.search);

  const clearAllFilters = () => {
    updateFilter('category', 'All Products');
    updateFilter('brand', 'All');
    updateFilter('search', '');
    updateFilter('minPrice', 0);
    updateFilter('maxPrice', 500);
    updateFilter('rating', 0);
  };

  return (
    <div className="space-y-8">
      {/* Furniro #F9F1E7 Shop Filter Toolbar */}
      <div className="w-full bg-[#F9F1E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <button
              onClick={() => setFiltersOpen(prev => !prev)}
              className="inline-flex items-center gap-2 text-base font-medium text-[#000000] hover:text-[#B88E2F] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-5 h-5" />
              <span>Filter</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => updateFilter('viewMode', 'grid')}
                className={`p-1.5 transition-colors cursor-pointer ${
                  filters.viewMode === 'grid'
                    ? 'text-[#000000]'
                    : 'text-[#898989] hover:text-[#000000]'
                }`}
                title="Grid View"
                aria-label="Grid View"
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
              <button
                onClick={() => updateFilter('viewMode', 'list')}
                className={`p-1.5 transition-colors cursor-pointer ${
                  filters.viewMode === 'list'
                    ? 'text-[#000000]'
                    : 'text-[#898989] hover:text-[#000000]'
                }`}
                title="List View"
                aria-label="List View"
              >
                <List className="w-5 h-5" />
              </button>
            </div>

            <span className="hidden sm:inline-block h-7 w-px bg-[#9F9F9F]" aria-hidden="true" />

            <p className="text-sm text-[#000000] tabular-nums">
              Showing {startItem}–{endItem} of {totalProducts} results
            </p>

            {hasActiveFilter && (
              <button
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#B88E2F] hover:underline cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Clear filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span className="text-sm text-[#000000]">Show</span>
              <span className="w-12 h-11 bg-white flex items-center justify-center text-sm text-[#9F9F9F] tabular-nums">
                {PAGE_SIZE}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <label htmlFor="sort-select" className="text-sm text-[#000000]">
                Sort by
              </label>
              <select
                id="sort-select"
                value={filters.sort}
                onChange={e => updateFilter('sort', e.target.value)}
                className="h-11 px-4 text-sm bg-white text-[#666666] focus:outline-hidden focus:ring-1 focus:ring-[#B88E2F] cursor-pointer"
              >
                <option value="best-selling">Default</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 pb-14">
        {/* Expandable Filter Panel */}
        {filtersOpen && <SidebarFilters />}

        {/* Product Listing */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 animate-pulse">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-[#F4F5F7] h-[380px]" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-[#FCF8F3] border border-[#E8DFD3] py-16 px-6 text-center space-y-4">
            <h3 className="text-xl font-semibold text-[#333333]">No products found</h3>
            <p className="text-sm text-[#666666] max-w-md mx-auto">
              Try adjusting your search criteria or clearing active filters.
            </p>
            <button
              onClick={clearAllFilters}
              className="px-8 py-3 bg-[#B88E2F] hover:bg-[#9F7A26] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div
            className={`grid gap-7 lg:gap-8 ${
              filters.viewMode === 'grid'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                : 'grid-cols-1'
            }`}
          >
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                listMode={filters.viewMode === 'list'}
              />
            ))}
          </div>
        )}

        {/* Furniro Square Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 pt-6">
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(pageNum => (
              <button
                key={pageNum}
                onClick={() => {
                  updateFilter('page', pageNum);
                  window.scrollTo({ top: 240, behavior: 'smooth' });
                }}
                className={`w-12 h-12 rounded-[10px] text-base font-medium transition-colors cursor-pointer tabular-nums ${
                  filters.page === pageNum
                    ? 'bg-[#B88E2F] text-white'
                    : 'bg-[#F9F1E7] text-[#000000] hover:bg-[#B88E2F]/20'
                }`}
              >
                {pageNum}
              </button>
            ))}

            {filters.page < totalPages && (
              <button
                onClick={() => {
                  updateFilter('page', Math.min(totalPages, filters.page + 1));
                  window.scrollTo({ top: 240, behavior: 'smooth' });
                }}
                className="px-7 h-12 rounded-[10px] bg-[#F9F1E7] hover:bg-[#B88E2F] text-[#000000] hover:text-white text-base font-light transition-colors cursor-pointer"
              >
                Next
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
