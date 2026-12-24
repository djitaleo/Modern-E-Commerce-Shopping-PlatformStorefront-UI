import React from 'react';
import { LayoutGrid, List, ChevronLeft, ChevronRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { ProductCard } from './ProductCard';

export const ProductGrid: React.FC = () => {
  const { products, totalProducts, totalPages, loading, filters, updateFilter } = useShop();

  const startItem = totalProducts === 0 ? 0 : (filters.page - 1) * 8 + 1;
  const endItem = Math.min(filters.page * 8, 24);

  return (
    <div className="space-y-6">
      {/* Title & Sorting Controls Header */}
      <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Shop</h1>
          <p className="text-sm text-[#6B7280]">Discover our products</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Sort selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#6B7280] font-medium">Sort by:</span>
            <select
              value={filters.sort}
              onChange={e => updateFilter('sort', e.target.value)}
              className="px-3 py-2 text-xs bg-[#F3F4F6] text-[#111827] font-medium rounded-xl border border-transparent focus:border-[#2563EB] cursor-pointer"
            >
              <option value="best-selling">Best Selling</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          {/* Grid / List view toggles */}
          <div className="flex items-center bg-[#F3F4F6] p-1 rounded-xl">
            <button
              onClick={() => updateFilter('viewMode', 'grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${filters.viewMode === 'grid' ? 'bg-[#2563EB] text-white shadow-xs' : 'text-[#6B7280] hover:text-[#111827]'}`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => updateFilter('viewMode', 'list')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${filters.viewMode === 'list' ? 'bg-[#2563EB] text-white shadow-xs' : 'text-[#6B7280] hover:text-[#111827]'}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Product Listing Section */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-2xl h-80"></div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 space-y-4">
          <div className="w-16 h-16 bg-blue-50 text-[#2563EB] rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
            0
          </div>
          <h3 className="text-lg font-bold text-[#111827]">No products found</h3>
          <p className="text-sm text-[#6B7280] max-w-md mx-auto">
            Try adjusting your search criteria or filters.
          </p>
          <button
            onClick={() => {
              updateFilter('category', 'All Products');
              updateFilter('brand', 'All');
              updateFilter('search', '');
              updateFilter('minPrice', 0);
              updateFilter('maxPrice', 500);
            }}
            className="px-6 py-2.5 bg-[#2563EB] text-white rounded-full text-xs font-semibold cursor-pointer shadow-sm hover:bg-blue-700 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className={`grid gap-6 ${filters.viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination & Counter */}
      {!loading && (
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#6B7280]">
            Showing <span className="font-semibold text-[#111827]">{startItem}–{endItem}</span> of 24 products
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => updateFilter('page', Math.max(1, filters.page - 1))}
              disabled={filters.page === 1}
              className="p-2 border border-gray-200 rounded-xl text-[#111827] hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1">
              {[1, 2, 3].map(pageNum => (
                <button
                  key={pageNum}
                  onClick={() => updateFilter('page', pageNum)}
                  className={`w-9 h-9 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${filters.page === pageNum ? 'bg-[#2563EB] text-white shadow-sm' : 'text-[#6B7280] hover:bg-gray-100'}`}
                >
                  {pageNum}
                </button>
              ))}
            </div>

            <button
              onClick={() => updateFilter('page', Math.min(3, filters.page + 1))}
              disabled={filters.page === 3}
              className="p-2 border border-gray-200 rounded-xl text-[#111827] hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
