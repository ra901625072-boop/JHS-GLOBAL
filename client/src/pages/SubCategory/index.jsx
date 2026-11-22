import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  PackageOpen,
  ChevronRight,
  Filter,
  Search,
  X,
  SlidersHorizontal,
  ArrowUpDown,
  Sparkles,
  ShieldCheck,
  Package,
} from 'lucide-react';
import { useProducts, useCategories } from '../../features/products/hooks';
import ProductCard from '../../components/product/ProductCard';
import Button from '../../components/ui/Button';
import Reveal from '../../components/ui/Reveal';
import PageHeader from '../../components/layout/PageHeader';
import UnlistedSourcingBanner from '../../components/common/UnlistedSourcingBanner';
import JsonLd, { createBreadcrumbSchema } from '../../components/seo/JsonLd';

const FOOD_SUBCATEGORIES = [
  {
    name: 'Herbal Powder',
    slug: 'herbal-powder',
    dbSlug: 'food-food-ingredients-herbal-powder',
    forms: ['Whole', 'Cut/Sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'],
    description: 'Bulk single-origin herbal and botanical powders manufactured under strict hygiene controls.',
  },
  {
    name: 'Spices and Seasoning',
    slug: 'spices-seasoning',
    dbSlug: 'food-food-ingredients-spices-seasoning',
    forms: ['Whole', 'Ground', 'Blends', 'Seeds'],
    description: 'Whole and ground Indian spices sourced directly from growing belts with verified moisture and purity parameters.',
  },
  {
    name: 'Superfoods',
    slug: 'superfoods',
    dbSlug: 'food-food-ingredients-superfoods',
    forms: ['Seeds', 'Husk', 'Flakes', 'Whole'],
    description: 'High-purity dietary seeds, grains, and nutritional commodities for global food processors.',
  },
  {
    name: 'Pulses, Rice & Agriculture Commodities',
    slug: 'pulses-rice-agriculture-commodities',
    dbSlug: 'food-food-ingredients-pulses-grains-agri-commodities',
    aliases: ['pulses-grains-agri-commodities'],
    forms: ['Whole', 'Split', 'Polished', 'Flour'],
    description: 'Export-grade Indian rice, pulses, and grain commodities packed to international ocean shipping standards.',
  },
  {
    name: 'Fresh Fruit & Vegetables',
    slug: 'fresh-fruit-vegetables',
    dbSlug: 'food-food-ingredients-fresh-fruits-vegetables',
    aliases: ['fresh-fruits-vegetables'],
    forms: ['Fresh / Graded', 'Whole'],
    description: 'Cold-chain managed fresh agricultural produce for fast ocean freight container dispatch.',
  },
  {
    name: 'Dehydrated Vegetables & Fruit',
    slug: 'dehydrated-vegetables-fruit',
    dbSlug: 'food-food-ingredients-dehydrated-fruits-vegetables',
    aliases: ['dehydrated-fruits-vegetables'],
    forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'],
    description: 'Dehydrated fruits and vegetables processed for long shelf-life commercial ingredients applications.',
  },
  {
    name: 'Others',
    slug: 'others',
    dbSlug: 'food-food-ingredients-others',
    forms: ['Liquid', 'Pulp', 'Bulk Containers'],
    description: 'Specialty Indian food exports including raw pure honey and commercial fruit pulps.',
  },
];

export const SubCategoryPage = () => {
  const { categorySlug: rawCatSlug, subCategorySlug: rawSubSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);

  // Normalize category slug
  const normalizedCatSlug = useMemo(() => {
    if (!rawCatSlug || rawCatSlug === 'food-ingredients' || rawCatSlug === 'food-food-ingredients') {
      return 'food-food-ingredients';
    }
    return rawCatSlug;
  }, [rawCatSlug]);

  // Find subcategory meta
  const currentSubMeta = useMemo(() => {
    const targetSlug = (rawSubSlug || '').toLowerCase();
    const cleanSlug = targetSlug.replace(/^food-food-ingredients-|^food-ingredients-/, '');

    const found = FOOD_SUBCATEGORIES.find(
      (s) =>
        s.slug === cleanSlug ||
        s.dbSlug === targetSlug ||
        s.dbSlug.endsWith(cleanSlug) ||
        (s.aliases && s.aliases.includes(cleanSlug))
    );

    return (
      found || {
        name: cleanSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        slug: cleanSlug,
        dbSlug: `food-food-ingredients-${cleanSlug}`,
        forms: [],
        description: 'Manufacturer-grade ingredients meeting international export specifications.',
      }
    );
  }, [rawSubSlug]);

  // Filters from query params
  const initialQ = searchParams.get('q') || '';
  const initialSort = searchParams.get('sort') || '-createdAt';
  const initialForm = searchParams.get('form') || '';

  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [selectedSort, setSelectedSort] = useState(initialSort);
  const [selectedForm, setSelectedForm] = useState(initialForm);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    updateParam('q', val.trim());
  };

  const handleSortChange = (val) => {
    setSelectedSort(val);
    updateParam('sort', val);
  };

  const handleFormChange = (val) => {
    setSelectedForm(val);
    updateParam('form', val);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedSort('-createdAt');
    setSelectedForm('');
    setSearchParams({});
  };

  // Query products for this subcategory
  const { data, isLoading, isError, error, refetch } = useProducts({
    category: normalizedCatSlug,
    sub: currentSubMeta.slug,
    q: searchQuery,
    sort: selectedSort,
    form: selectedForm,
    limit: 100,
  });

  const products = data?.items || [];
  const meta = data?.meta || { total: 0 };
  const siteUrl = import.meta.env.VITE_CLIENT_URL || (typeof window !== 'undefined' ? window.location.origin : '');

  const breadcrumbs = [
    { name: 'Home', url: `${siteUrl}/` },
    { name: 'Catalogue', url: `${siteUrl}/products` },
    { name: 'Food / Food Ingredients', url: `${siteUrl}/products?category=food-food-ingredients` },
    { name: currentSubMeta.name, url: `${siteUrl}/products/food-ingredients/${currentSubMeta.slug}` },
  ];

  return (
    <>
      <JsonLd data={createBreadcrumbSchema(breadcrumbs)} />
      <Helmet>
        <title>{`${currentSubMeta.name} — Food & Food Ingredients Exporter | JHS GLOBAL`}</title>
        <meta
          name="description"
          content={`Procure bulk container-load ${currentSubMeta.name} from India. Export grade with formal proforma quote within 48h from JHS GLOBAL.`}
        />
      </Helmet>

      {/* Header */}
      <PageHeader
        eyebrow="Food & Food Ingredients Division"
        title={currentSubMeta.name}
        description={currentSubMeta.description}
      />

      {/* Breadcrumb Navigation */}
      <div className="bg-surface-subtle border-b border-surface-border py-3 px-4 sm:px-6 lg:px-8 text-xs text-neutral-500">
        <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-primary-800 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-neutral-400 shrink-0" />
          <Link to="/products" className="hover:text-primary-800 transition-colors">
            Catalogue
          </Link>
          <ChevronRight className="w-3 h-3 text-neutral-400 shrink-0" />
          <Link
            to="/products?category=food-food-ingredients"
            className="hover:text-primary-800 transition-colors font-medium text-neutral-700"
          >
            Food & Food Ingredients
          </Link>
          <ChevronRight className="w-3 h-3 text-neutral-400 shrink-0" />
          <span className="text-neutral-900 font-semibold">{currentSubMeta.name}</span>
        </div>
      </div>

      {/* Horizontal Subcategory Tab Switcher */}
      <div className="bg-white border-b border-surface-border sticky top-16 lg:top-20 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto py-3 no-scrollbar">
            <Link
              to="/products?category=food-food-ingredients"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-neutral-300 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 shrink-0 transition-colors whitespace-nowrap"
            >
              All Food Ingredients
            </Link>
            {FOOD_SUBCATEGORIES.map((sub) => {
              const isActive = sub.slug === currentSubMeta.slug;
              return (
                <Link
                  key={sub.slug}
                  to={`/products/food-ingredients/${sub.slug}`}
                  className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg shrink-0 transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'bg-primary-900 text-white shadow-xs'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80 hover:text-neutral-900'
                  }`}
                >
                  {sub.name}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Body */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Filter Sidebar (Sticky) */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-36 space-y-6 bg-surface-card p-5 rounded-xl border border-surface-border shadow-subtle">
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <span className="font-semibold text-xs uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-primary-800" />
                  <span>Subcategory Filters</span>
                </span>
                {(searchQuery || selectedForm || selectedSort !== '-createdAt') && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs text-cta-600 hover:underline flex items-center gap-1 font-medium"
                  >
                    <X className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              {/* Search */}
              <div>
                <label
                  htmlFor="sub-search"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1.5"
                >
                  Search in {currentSubMeta.name}
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="sub-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search product name, form..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-neutral-300 bg-surface-canvas focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary-800 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Form Chips (where available) */}
              {currentSubMeta.forms && currentSubMeta.forms.length > 0 && (
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                    Available Forms
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleFormChange('')}
                      className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors ${
                        !selectedForm
                          ? 'bg-primary-900 text-white'
                          : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                      }`}
                    >
                      All Forms
                    </button>
                    {currentSubMeta.forms.map((form) => (
                      <button
                        key={form}
                        type="button"
                        onClick={() => handleFormChange(form === selectedForm ? '' : form)}
                        className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors ${
                          selectedForm === form
                            ? 'bg-primary-900 text-white'
                            : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                        }`}
                      >
                        {form}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sort Order */}
              <div>
                <label
                  htmlFor="sub-sort"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-1.5"
                >
                  Sort Order
                </label>
                <select
                  id="sub-sort"
                  value={selectedSort}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-300 bg-surface-canvas focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary-800"
                >
                  <option value="-createdAt">Newest Listed</option>
                  <option value="name">Product Name (A–Z)</option>
                  <option value="-name">Product Name (Z–A)</option>
                </select>
              </div>

              {/* Quality & Packing Assurance */}
              <div className="pt-3 border-t border-surface-border text-[11px] text-neutral-500 space-y-2">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-accent-600 shrink-0 mt-0.5" />
                  <span>Direct origin procurement across India's key growing belts.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Package className="w-3.5 h-3.5 text-accent-600 shrink-0 mt-0.5" />
                  <span>Custom export packing & multi-commodity consolidation.</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <main className="lg:col-span-3 space-y-6">
            {/* Mobile Filter & Search Bar */}
            <div className="lg:hidden space-y-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder={`Search ${currentSubMeta.name}...`}
                    className="w-full pl-10 pr-9 py-2.5 text-xs rounded-xl border border-neutral-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary-800 min-h-[44px]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-1 min-h-[36px] min-w-[36px] flex items-center justify-center"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsFilterSheetOpen(!isFilterSheetOpen)}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 min-h-[44px] shrink-0 transition-colors ${
                    selectedForm || selectedSort !== '-createdAt'
                      ? 'bg-primary-900 text-white border-primary-900 shadow-sm'
                      : 'bg-white text-neutral-800 border-neutral-300 hover:bg-neutral-50'
                  }`}
                  aria-label="Open subcategory filters"
                >
                  <Filter className="w-4 h-4" />
                  <span>Filters</span>
                  {(selectedForm || selectedSort !== '-createdAt') && (
                    <span className="w-2 h-2 rounded-full bg-accent-400" />
                  )}
                </button>
              </div>

              {/* Mobile Filter Sheet Drawer (inline toggleable sheet) */}
              {isFilterSheetOpen && (
                <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50 space-y-4 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                    <span className="text-xs font-bold text-neutral-900">Filter Options</span>
                    <button
                      type="button"
                      onClick={() => setIsFilterSheetOpen(false)}
                      className="text-neutral-400 hover:text-neutral-700 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {currentSubMeta.forms && currentSubMeta.forms.length > 0 && (
                    <div>
                      <span className="block text-[11px] font-semibold text-neutral-600 mb-1.5">
                        Form:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleFormChange('')}
                          className={`text-xs px-2.5 py-1 rounded ${
                            !selectedForm ? 'bg-primary-900 text-white' : 'bg-white border text-neutral-700'
                          }`}
                        >
                          All
                        </button>
                        {currentSubMeta.forms.map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => handleFormChange(f === selectedForm ? '' : f)}
                            className={`text-xs px-2.5 py-1 rounded ${
                              selectedForm === f ? 'bg-primary-900 text-white' : 'bg-white border text-neutral-700'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <span className="block text-[11px] font-semibold text-neutral-600 mb-1.5">
                      Sort:
                    </span>
                    <select
                      value={selectedSort}
                      onChange={(e) => handleSortChange(e.target.value)}
                      className="w-full text-xs p-2 rounded border bg-white"
                    >
                      <option value="-createdAt">Newest</option>
                      <option value="name">Name (A–Z)</option>
                      <option value="-name">Name (Z–A)</option>
                    </select>
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-xs px-3 py-1.5 rounded border bg-white text-neutral-700"
                    >
                      Reset All
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFilterSheetOpen(false)}
                      className="text-xs px-4 py-1.5 rounded bg-primary-900 text-white font-semibold"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Results Counter Bar */}
            <div className="flex items-center justify-between text-xs text-neutral-600 bg-neutral-50 px-4 py-2.5 rounded-lg border border-surface-border">
              <span>
                Showing <strong className="text-neutral-900">{products.length}</strong> export commodities in{' '}
                <strong className="text-neutral-900">{currentSubMeta.name}</strong>
              </span>
              {(searchQuery || selectedForm) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-cta-600 font-semibold hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Product Grid / Empty State / Loading */}
            {isLoading ? (
              <div
                aria-busy="true"
                aria-label="Loading commodities"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div key={i} className="h-80 rounded-xl bg-neutral-200 animate-pulse" />
                ))}
              </div>
            ) : isError ? (
              <div className="p-12 rounded-xl border border-status-error/30 bg-red-50 text-center">
                <p className="text-sm font-semibold text-neutral-900">Catalogue query unavailable</p>
                <p className="text-xs text-neutral-600 mt-1">{error?.message || 'Please retry in a moment.'}</p>
                <Button variant="primary" size="sm" onClick={() => refetch()} className="mt-4">
                  Retry Query
                </Button>
              </div>
            ) : products.length === 0 ? (
              <div className="p-16 rounded-xl border border-surface-border bg-surface-card text-center space-y-4">
                <PackageOpen className="w-14 h-14 text-neutral-300 mx-auto" />
                <div>
                  <h3 className="font-serif text-xl font-bold text-neutral-900">
                    Custom Sourcing Available Upon Request
                  </h3>
                  <p className="text-sm text-neutral-600 mt-2 max-w-md mx-auto">
                    We supply custom specifications, specialized particle sizes, and bespoke packaging for global commercial buyers. Submit your target specification to our trade desk.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Button variant="outline" size="sm" onClick={handleResetFilters}>
                    Clear Filter Criteria
                  </Button>
                  <Link to="/contact">
                    <Button variant="cta" size="sm">
                      Submit Custom RFQ
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id || product.slug || product._id} product={product} />
                ))}
              </div>
            )}
          </main>
        </div>

        {/* Unlisted Sourcing Banner */}
        <div className="mt-16">
          <UnlistedSourcingBanner />
        </div>
      </section>
    </>
  );
};

export default SubCategoryPage;
