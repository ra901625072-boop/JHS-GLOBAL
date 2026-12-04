import React, { useState } from 'react';
import { Search, X, Filter, Sparkles, Loader2 } from 'lucide-react';
import { runSmartSearch } from '../../features/ai/api';

export const ProductFilters = ({
  categories = [],
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  selectedSort,
  onSortChange,
  onResetFilters,
  totalResults = 0,
}) => {
  const [smartQuery, setSmartQuery] = useState('');
  const [isSmartSearching, setIsSmartSearching] = useState(false);
  const [smartResult, setSmartResult] = useState(null);
  const [smartError, setSmartError] = useState(null);

  const handleRunSmartSearch = async (e) => {
    if (e) e.preventDefault();
    const queryToRun = smartQuery.trim() || searchQuery.trim();
    if (!queryToRun) return;

    setIsSmartSearching(true);
    setSmartError(null);
    try {
      const data = await runSmartSearch(queryToRun);
      setSmartResult(data);
      if (data.keyword) {
        onSearchChange(data.keyword);
      }
      if (data.categorySlug) {
        // Find best match in categories
        const match = categories.find(
          (c) => c.slug === data.categorySlug || c.name.toLowerCase() === data.categorySlug.toLowerCase()
        );
        if (match) {
          onSelectCategory(match.slug);
        }
      }
    } catch (err) {
      console.warn('Smart search fallback:', err);
      setSmartError(err.message || 'AI search busy. Applied standard keyword query.');
      // Fallback: standard query search
      onSearchChange(queryToRun);
    } finally {
      setIsSmartSearching(false);
    }
  };

  const handleClearSmartSearch = () => {
    setSmartResult(null);
    setSmartQuery('');
    setSmartError(null);
    onResetFilters();
  };

  return (
    <div className="bg-surface-card p-4 rounded-xl border border-surface-border shadow-subtle space-y-3.5">
      {/* Header & Reset */}
      <div className="flex items-center justify-between border-b border-surface-border pb-2.5">
        <div className="flex items-center gap-2 text-neutral-900">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-primary-50 border border-primary-200/70 text-primary-800 shrink-0">
            <Filter className="w-3.5 h-3.5" />
          </span>
          <h2 className="font-sans text-[14px] font-bold tracking-tight text-neutral-900">
            Filter Catalogue
          </h2>
        </div>
        {(selectedCategory || searchQuery || smartResult || (selectedSort && selectedSort !== 'priority')) ? (
          <button
            type="button"
            onClick={() => {
              setSmartResult(null);
              setSmartQuery('');
              onResetFilters();
            }}
            className="text-xs text-cta-600 hover:text-cta-700 font-semibold flex items-center gap-1 min-h-[28px] px-2 -mr-1 rounded-md hover:bg-cta-50 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        ) : (
          totalResults > 0 && (
            <span className="text-[11px] font-semibold text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-full tabular-nums">
              {totalResults} items
            </span>
          )
        )}
      </div>

      {/* AI Smart Search Box */}
      <div className="p-2.5 rounded-lg bg-primary-50/55 border border-primary-200/75 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-tight text-primary-950">
            <Sparkles className="w-3.5 h-3.5 text-accent-700 shrink-0" />
            <span>Smart Natural Search</span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary-100/90 text-primary-800">
            AI Filter
          </span>
        </div>
        <form onSubmit={handleRunSmartSearch} className="flex items-center gap-1.5">
          <div className="relative flex-1 min-w-0">
            <input
              type="text"
              value={smartQuery}
              onChange={(e) => setSmartQuery(e.target.value)}
              placeholder="e.g. 10 MT Castor oil or SLES"
              aria-label="Smart natural search"
              className="w-full text-xs text-neutral-900 rounded-md border border-primary-200/90 bg-white px-2.5 py-1.5 pr-7 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-800/15 focus:border-primary-800 transition-colors"
              maxLength={500}
            />
            {smartQuery && (
              <button
                type="button"
                onClick={() => setSmartQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                aria-label="Clear smart search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isSmartSearching || !smartQuery.trim()}
            aria-label="Apply Smart Filters"
            title="Apply Smart Filters"
            className="shrink-0 text-xs font-semibold py-1.5 px-2.5 rounded-md bg-primary-800 hover:bg-primary-900 text-white disabled:bg-primary-800/45 disabled:text-white/90 transition-colors inline-flex items-center justify-center gap-1 shadow-2xs whitespace-nowrap"
          >
            {isSmartSearching ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Parsing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3 text-accent-300" />
                <span>Apply</span>
              </>
            )}
          </button>
        </form>

        {smartError && (
          <p className="type-caption text-amber-800 bg-amber-50 p-1.5 rounded border border-amber-200">
            {smartError}
          </p>
        )}

        {/* Parsed Result Summary Badges */}
        {smartResult && (
          <div className="mt-2 pt-2 border-t border-primary-200/60 type-caption text-neutral-700 space-y-1 bg-white/70 p-2 rounded">
            <div className="flex items-center justify-between font-semibold text-primary-900">
              <span>Parsed Intent:</span>
              <button
                type="button"
                onClick={handleClearSmartSearch}
                className="text-neutral-500 hover:text-neutral-700"
                title="Clear AI Filters"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            {smartResult.keyword && (
              <div className="flex items-center gap-1">
                <span className="text-neutral-600">Keyword:</span>
                <span className="font-medium text-neutral-900">{smartResult.keyword}</span>
              </div>
            )}
            {smartResult.origin && (
              <div className="flex items-center gap-1">
                <span className="text-neutral-600">Origin:</span>
                <span className="font-medium text-neutral-900">{smartResult.origin}</span>
              </div>
            )}
            {smartResult.quantity && (
              <div className="flex items-center gap-1">
                <span className="text-neutral-600">Volume:</span>
                <span className="font-medium text-neutral-900">
                  {smartResult.quantity} {smartResult.unit || ''}
                </span>
              </div>
            )}
            {smartResult.packing && (
              <div className="flex items-center gap-1">
                <span className="text-neutral-600">Packing:</span>
                <span className="font-medium text-neutral-900">{smartResult.packing}</span>
              </div>
            )}
            {smartResult.summary && (
              <p className="type-caption text-neutral-600 italic mt-1">{smartResult.summary}</p>
            )}
          </div>
        )}
      </div>

      {/* Standard Search Input */}
      <div>
        <label
          htmlFor="search-products"
          className="block text-[11px] font-bold uppercase tracking-[0.06em] text-neutral-500 mb-1.5"
        >
          Raw Material or HS Code
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="search-products"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Name or HS code"
            className="w-full pl-9 pr-8 py-2 text-[13px] text-neutral-900 rounded-lg border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary-800/15 focus:border-primary-800 transition-colors placeholder:text-neutral-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-1"
              aria-label="Clear search query"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Categories Filter (2-column centered grid for balanced scan & compact height) */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-neutral-500">
            Export Categories
          </span>
          <span className="text-[11px] font-medium text-neutral-400 tabular-nums">
            {categories.length} lines
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onSelectCategory('')}
            className={`col-span-2 text-center px-3 py-2 rounded-lg text-[12.5px] font-semibold tracking-tight leading-snug transition-all flex items-center justify-center border ${
              !selectedCategory
                ? 'bg-primary-900 text-white border-primary-900 shadow-xs'
                : 'bg-white text-neutral-800 border-neutral-200 hover:bg-primary-50/40 hover:border-primary-700/45 hover:text-primary-950'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug || selectedCategory === cat.name;
            return (
              <button
                key={cat._id || cat.id || cat.slug}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                className={`w-full min-h-[40px] text-center px-2 py-1.5 rounded-lg text-[11.5px] leading-[1.28] tracking-[-0.005em] transition-all flex items-center justify-center border ${
                  isSelected
                    ? 'bg-primary-900 text-white border-primary-900 font-semibold shadow-xs'
                    : 'bg-surface-canvas text-neutral-700 border-neutral-200/90 font-medium hover:bg-white hover:border-primary-700/45 hover:text-primary-950'
                }`}
              >
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Order Mode (Strict Demand Priority Default - No Alphabetical Sorting) */}
      <div className="pt-3 border-t border-surface-border flex items-center justify-between gap-3">
        <label
          htmlFor="sort-order"
          className="text-[11px] font-bold uppercase tracking-[0.06em] text-neutral-500 shrink-0"
        >
          Display Order
        </label>
        <select
          id="sort-order"
          value={selectedSort || 'priority'}
          onChange={(e) => onSortChange(e.target.value)}
          className="flex-1 min-w-0 h-9 px-2.5 text-xs font-medium rounded-lg border border-neutral-200 bg-white hover:border-neutral-300 focus:outline-none focus:ring-2 focus:ring-primary-800/15 focus:border-primary-800 text-neutral-800 transition-colors"
        >
          <option value="priority">Priority Catalogue Order</option>
          <option value="views">Most Inquired</option>
          <option value="-createdAt">Recently Added</option>
        </select>
      </div>
    </div>
  );
};

export default ProductFilters;
