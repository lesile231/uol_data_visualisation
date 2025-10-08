'use client';

import { useState, useEffect } from 'react';

export default function Filters({ filters, setFilters, data }) {
  const [localFilters, setLocalFilters] = useState(filters);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleApply = () => {
    setFilters(localFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      priceRange: [0, 25],
      pageRange: [0, 2000],
      minSales: 0
    };
    setLocalFilters(resetFilters);
    setFilters(resetFilters);
  };

  if (!data || data.length === 0) {
    return null;
  }

  const maxPrice = Math.max(...data.map(d => d.avg_price));
  const maxPages = Math.max(...data.map(d => d.num_pages));
  const maxSales = Math.max(...data.map(d => d.books_sold));

  return (
    <div className="bg-white border border-gray-300 p-8 mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-serif font-semibold text-gray-900 tracking-tight">Data Filters</h2>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-gray-700 hover:text-gray-900 font-medium uppercase tracking-wider"
        >
          {isExpanded ? '▲ Collapse' : '▼ Expand'}
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-8 pt-6 border-t border-gray-300">
          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Price Range: ${localFilters.priceRange[0].toFixed(2)} - ${localFilters.priceRange[1].toFixed(2)}
            </label>
            <div className="flex gap-4 items-center">
              <input
                type="range"
                min="0"
                max={maxPrice}
                step="0.5"
                value={localFilters.priceRange[0]}
                onChange={(e) => setLocalFilters({
                  ...localFilters,
                  priceRange: [parseFloat(e.target.value), localFilters.priceRange[1]]
                })}
                className="flex-1"
              />
              <input
                type="range"
                min="0"
                max={maxPrice}
                step="0.5"
                value={localFilters.priceRange[1]}
                onChange={(e) => setLocalFilters({
                  ...localFilters,
                  priceRange: [localFilters.priceRange[0], parseFloat(e.target.value)]
                })}
                className="flex-1"
              />
            </div>
          </div>

          {/* Page Range */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Page Range: {localFilters.pageRange[0]} - {localFilters.pageRange[1]}
            </label>
            <div className="flex gap-4 items-center">
              <input
                type="range"
                min="0"
                max={maxPages}
                step="10"
                value={localFilters.pageRange[0]}
                onChange={(e) => setLocalFilters({
                  ...localFilters,
                  pageRange: [parseInt(e.target.value), localFilters.pageRange[1]]
                })}
                className="flex-1"
              />
              <input
                type="range"
                min="0"
                max={maxPages}
                step="10"
                value={localFilters.pageRange[1]}
                onChange={(e) => setLocalFilters({
                  ...localFilters,
                  pageRange: [localFilters.pageRange[0], parseInt(e.target.value)]
                })}
                className="flex-1"
              />
            </div>
          </div>

          {/* Minimum Sales */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Minimum Sales: {localFilters.minSales}
            </label>
            <input
              type="range"
              min="0"
              max={maxSales}
              step="1"
              value={localFilters.minSales}
              onChange={(e) => setLocalFilters({
                ...localFilters,
                minSales: parseInt(e.target.value)
              })}
              className="w-full"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-6">
            <button
              onClick={handleApply}
              className="flex-1 bg-gray-900 text-white py-3 px-6 hover:bg-gray-800 transition-colors font-medium uppercase tracking-wider text-sm"
            >
              Apply Filters
            </button>
            <button
              onClick={handleReset}
              className="flex-1 bg-white border-2 border-gray-900 text-gray-900 py-3 px-6 hover:bg-gray-50 transition-colors font-medium uppercase tracking-wider text-sm"
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
