import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowRight,
  ChevronRight,
  Layers,
  FlaskConical,
  FileText,
  Sparkles,
  PackageCheck,
} from 'lucide-react';
import { useCategories, useProducts } from '../../features/products/hooks';
import ProductCard from '../../components/product/ProductCard';
import ProductFilters from '../../components/product/ProductFilters';
import MobileFilterSheet from '../../components/product/MobileFilterSheet';
import UnlistedSourcingBanner from '../../components/common/UnlistedSourcingBanner';
import Button from '../../components/ui/Button';
import WhatsAppIcon from '../../components/common/WhatsAppIcon';

const PRIORITY_CATEGORY_SLUGS = [
  'herbal-powder',
  'spices-and-seasoning',
  'dehydrated-vegetables-and-fruit',
  'superfoods',
  'personal-care-raw-materials',
  'pulses-rice-and-agriculture',
  'animal-feed',
  'nutraceutical-raw-materials',
  'fresh-fruit-and-vegetables',
  'others',
];

const FOOD_DIVISION_SLUGS = new Set([
  'herbal-powder',
  'spices-and-seasoning',
  'dehydrated-vegetables-and-fruit',
  'superfoods',
  'pulses-rice-and-agriculture',
  'fresh-fruit-and-vegetables',
  'others',
]);

const CATEGORY_ALIAS_MAP = {
  'spices-seasoning': 'spices-and-seasoning',
  'dehydrated-fruits-vegetables': 'dehydrated-vegetables-and-fruit',
  'dehydrated-vegetables-fruit': 'dehydrated-vegetables-and-fruit',
  'pulses-rice-agriculture-commodities': 'pulses-rice-and-agriculture',
  'pulses-grains-agri-commodities': 'pulses-rice-and-agriculture',
  'fresh-fruits-vegetables': 'fresh-fruit-and-vegetables',
  'fresh-fruit-vegetables': 'fresh-fruit-and-vegetables',
};

const CATEGORY_PRESENTATION = {
  'herbal-powder': {
    number: '01',
    forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'],
    summary:
      'Clean-processed botanicals sorted by demand for wellness teas, functional blends, and herbal manufacturers.',
  },
  'spices-and-seasoning': {
    number: '02',
    forms: ['Whole', 'Ground', 'Blends', 'Seeds'],
    summary:
      'High-aroma Indian spices, culinary seeds, and custom-milled seasoning grades packed to international hygiene standards.',
  },
  'dehydrated-vegetables-and-fruit': {
    number: '03',
    forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'],
    summary:
      'Air-dried and spray-dried vegetables and fruit ingredients tailored for food processors, spice houses, and ready-meal lines.',
  },
  superfoods: {
    number: '04',
    summary:
      'Nutrient-dense oilseeds, husks, grains, and puffed functional crops prepared for clean-label health brands.',
  },
  'personal-care-raw-materials': {
    number: '05',
    summary:
      'Carrier vegetable oils, steam-distilled essential oils, herbal extracts, and formulation chemical bases.',
    subBoxes: [
      {
        slug: 'personal-care-raw-materials-vegetable-oils',
        badge: 'Sub-Category Box 1',
        title: '1. Vegetable Oils',
        summary: 'Cold-pressed and refined fixed carrier oils (1.1 Castor Oil to 1.7 Black Seed Oil).',
      },
      {
        slug: 'personal-care-raw-materials-essential-oils',
        badge: 'Sub-Category Box 2',
        title: '2. Essential Oils',
        summary: 'Steam-distilled and cold-pressed aromatic essential oils (2.1 Peppermint to 2.6 Garlic).',
      },
      {
        slug: 'personal-care-raw-materials-chemical-raw-material',
        badge: 'Sub-Category Box 3',
        title: 'Chemical Raw Material',
        summary: 'Functional formulation bases and stabilizers (Isopropyl Alcohol, Guar Gum).',
      },
    ],
  },
  'pulses-rice-and-agriculture': {
    number: '06',
    summary:
      'Sortex-cleaned pulses, stone-milled flours, Basmati and Non-Basmati rice grades, and agricultural staples.',
    subBoxes: [
      {
        slug: 'pulses-rice-and-agriculture-basmati-rice',
        badge: 'Sub-Category Box 1',
        title: '1. Basmati Rice',
        summary: 'Aged and long-grain aromatic varieties (1.1 1211 Sella, 1.2 1509 Basmati, 1.3 Pusa Basmati).',
      },
      {
        slug: 'pulses-rice-and-agriculture-non-basmati-rice',
        badge: 'Sub-Category Box 2',
        title: '2. Non-Basmati Rice',
        summary: 'High-volume IR64 parboiled and raw non-basmati export lots.',
      },
    ],
  },
  'animal-feed': {
    number: '07',
    summary:
      'Graded feed grains, grits, and oilseed meals sourced for commercial poultry, dairy, and aquaculture nutrition.',
  },
  'nutraceutical-raw-materials': {
    number: '08',
    isCustomSourcing: true,
    summary:
      'Custom standardized botanical extracts, actives, and formulation specifications sourced directly against buyer COA requirements.',
  },
  'fresh-fruit-and-vegetables': {
    number: '09',
    summary:
      'Farm-fresh perishable produce graded, pre-cooled, and dispatched in temperature-controlled export shipments.',
  },
  others: {
    number: '10',
    summary: 'Raw bulk honey and aseptic tropical fruit pulps supplied for food and beverage manufacturing.',
  },
};

const SUB_ALIAS_MAP = {
  'vegetable-oils': 'personal-care-raw-materials-vegetable-oils',
  'essential-oils': 'personal-care-raw-materials-essential-oils',
  'chemical-raw-material': 'personal-care-raw-materials-chemical-raw-material',
  'basmati-rice': 'pulses-rice-and-agriculture-basmati-rice',
  'non-basmati-rice': 'pulses-rice-and-agriculture-non-basmati-rice',
};

const getSubSlug = (product) => product?.subCategory?.slug || product?.subcategory?.slug || '';

const matchesFormFilter = (product, activeForm) => {
  if (!activeForm) return true;
  if (!Array.isArray(product?.forms) || product.forms.length === 0) return false;
  const target = activeForm.toLowerCase();
  return product.forms.some((f) => String(f).toLowerCase().includes(target));
};

const renderOrderedGrid = (items) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 min-[1400px]:gap-6">
    {items.map((product) => (
      <ProductCard key={product._id || product.id || product.slug} product={product} />
    ))}
  </div>
);

export const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [categoryFormFilters, setCategoryFormFilters] = useState({});

  const rawCategory = searchParams.get('category') || '';
  const rawSub = searchParams.get('sub') || '';
  const selectedSub = SUB_ALIAS_MAP[rawSub] || rawSub;
  const urlSearch = searchParams.get('q') || '';
  const selectedSort = searchParams.get('sort') || 'priority';
  const urlForm = searchParams.get('form') || '';

  const isFoodDivisionFilter =
    rawCategory === 'food-food-ingredients' || rawCategory === 'food-ingredients';
  const normalizedCategory = useMemo(() => {
    if (!rawCategory || isFoodDivisionFilter) return rawCategory;
    return CATEGORY_ALIAS_MAP[rawCategory] || rawCategory;
  }, [rawCategory, isFoodDivisionFilter]);

  const [searchInput, setSearchInput] = useState(urlSearch);
  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  // Debounce URL query updates when typing in search box
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== urlSearch) {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          if (searchInput.trim()) next.set('q', searchInput.trim());
          else next.delete('q');
          return next;
        });
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, setSearchParams]);

  const { data: rawCategories = [], isLoading: categoriesLoading } = useCategories();

  // Strictly guarantee 1–10 priority category order without alphabetical sorting
  const categories = useMemo(() => {
    const bySlug = new Map(rawCategories.map((c) => [c.slug, c]));
    const ordered = [];
    for (const slug of PRIORITY_CATEGORY_SLUGS) {
      if (bySlug.has(slug)) {
        ordered.push(bySlug.get(slug));
      } else {
        // Fallback placeholder if backend hasn't synced yet
        ordered.push({
          id: slug,
          slug,
          name: slug
            .split('-')
            .map((w) => (w === 'and' ? '&' : w.charAt(0).toUpperCase() + w.slice(1)))
            .join(' '),
        });
      }
    }
    return ordered;
  }, [rawCategories]);

  const {
    data: productsData,
    isLoading: productsLoading,
    isError: productsError,
  } = useProducts({
    category: normalizedCategory || undefined,
    q: urlSearch || undefined,
    form: urlForm || undefined,
    sort: selectedSort || 'priority',
    limit: 200,
    page: 1,
  });

  // Preserve backend priorityOrder ASC sequence; exclude legacy non-Excel entries from grid
  const visibleProducts = useMemo(() => {
    const items = productsData?.items || [];
    return items.filter((item) => !item.attributes?.legacyCatalog);
  }, [productsData]);

  // Determine which top-level categories to display in stacked priority sections
  const displayedCategories = useMemo(() => {
    if (isFoodDivisionFilter) {
      return categories.filter((c) => FOOD_DIVISION_SLUGS.has(c.slug));
    }
    if (normalizedCategory) {
      const matched = categories.filter((c) => c.slug === normalizedCategory || c.name === normalizedCategory);
      if (matched.length > 0) return matched;
    }
    if (urlSearch || urlForm) {
      // Show categories that have matches (keep Nutraceutical searchable if user queries it)
      const catsWithHits = new Set(
        visibleProducts.map((p) => p.category?.slug || p.categoryId?.slug).filter(Boolean)
      );
      return categories.filter((c) => catsWithHits.has(c.slug));
    }
    return categories;
  }, [categories, isFoodDivisionFilter, normalizedCategory, urlSearch, urlForm, visibleProducts]);

  // Group items by parent category slug preserving exact priorityOrder sequence
  const productsByCategorySlug = useMemo(() => {
    const grouped = new Map();
    for (const slug of PRIORITY_CATEGORY_SLUGS) {
      grouped.set(slug, []);
    }
    for (const item of visibleProducts) {
      const catSlug = item.category?.slug || item.categoryId?.slug;
      if (catSlug && grouped.has(catSlug)) {
        grouped.get(catSlug).push(item);
      }
    }
    if (selectedSort === 'priority') {
      for (const [, list] of grouped.entries()) {
        list.sort((a, b) => (a.priorityOrder ?? 999) - (b.priorityOrder ?? 999) || (a.id ?? 0) - (b.id ?? 0));
      }
    }
    return grouped;
  }, [visibleProducts, selectedSort]);

  const handleSelectCategory = useCallback(
    (slug) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (slug) next.set('category', slug);
        else next.delete('category');
        next.delete('sub');
        return next;
      });
    },
    [setSearchParams]
  );

  const handleSelectSubCategory = useCallback(
    (catSlug, subSlug) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (catSlug) next.set('category', catSlug);
        if (subSlug && prev.get('sub') !== subSlug) {
          next.set('sub', subSlug);
        } else {
          next.delete('sub');
        }
        return next;
      });
    },
    [setSearchParams]
  );

  const handleSortChange = useCallback(
    (sortVal) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (sortVal && sortVal !== 'priority') next.set('sort', sortVal);
        else next.delete('sort');
        return next;
      });
    },
    [setSearchParams]
  );

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setCategoryFormFilters({});
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  const toggleCategoryForm = (catSlug, formLabel) => {
    setCategoryFormFilters((prev) => ({
      ...prev,
      [catSlug]: prev[catSlug] === formLabel ? '' : formLabel,
    }));
  };

  const brandName = import.meta.env.VITE_BRAND_NAME || 'JHS GLOBAL';
  const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || '+917202907720').replace(/[^0-9]/g, '');

  const hasActiveFilters = Boolean(normalizedCategory || selectedSub || urlSearch || urlForm || selectedSort !== 'priority');

  const renderSubBoxHeader = (catSlug, box, isActive) => (
    <button
      key={box.slug}
      type="button"
      onClick={() => handleSelectSubCategory(catSlug, box.slug)}
      className={`text-left rounded-xl p-4 sm:p-5 border transition-all duration-200 flex flex-col justify-between gap-3 ${
        isActive
          ? 'bg-primary-900 text-white border-primary-900 shadow-md ring-2 ring-accent-500/40'
          : 'bg-white text-neutral-900 border-surface-border hover:border-primary-700 hover:shadow-sm'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
              isActive
                ? 'bg-accent-500/20 text-accent-300 border border-accent-400/30'
                : 'bg-primary-50 text-primary-800 border border-primary-200'
            }`}
          >
            {box.badge}
          </span>
          <ChevronRight className={`w-4 h-4 shrink-0 ${isActive ? 'text-accent-400' : 'text-neutral-400'}`} />
        </div>
        <h3 className={`font-serif text-base sm:text-lg font-bold ${isActive ? 'text-white' : 'text-neutral-900'}`}>
          {box.title}
        </h3>
        <p className={`mt-1 text-xs leading-relaxed ${isActive ? 'text-neutral-200' : 'text-neutral-600'}`}>
          {box.summary}
        </p>
      </div>
      <span
        className={`text-xs font-semibold inline-flex items-center gap-1 ${
          isActive ? 'text-accent-300' : 'text-primary-800'
        }`}
      >
        <span>{isActive ? 'Viewing Sub-Category (Click to Show All)' : 'Open Sub-Category List'}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </span>
    </button>
  );

  const renderPersonalCareSection = (cat, items) => {
    const meta = CATEGORY_PRESENTATION[cat.slug];
    const subBoxes = meta.subBoxes || [];
    const subBoxSlugs = new Set(subBoxes.map((b) => b.slug));

    const directHerbalExtracts = items.filter((p) => !getSubSlug(p) || !subBoxSlugs.has(getSubSlug(p)));
    const activeBoxes = selectedSub ? subBoxes.filter((b) => b.slug === selectedSub) : subBoxes;

    return (
      <div className="space-y-8">
        {/* Interactive Sub-Category Selector Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {subBoxes.map((box) => renderSubBoxHeader(cat.slug, box, selectedSub === box.slug))}
        </div>

        {/* Ordered Sub-Category Boxes */}
        {activeBoxes.map((box) => {
          const boxItems = items.filter((p) => getSubSlug(p) === box.slug);
          if (boxItems.length === 0) return null;
          return (
            <div
              key={box.slug}
              id={`sub-${box.slug}`}
              className="rounded-2xl border border-surface-border bg-white/80 p-5 sm:p-6 shadow-2xs space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-surface-border">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-accent-700">
                    {box.badge}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-neutral-900 mt-0.5">{box.title}</h3>
                </div>
                {selectedSub === box.slug && (
                  <button
                    type="button"
                    onClick={() => handleSelectSubCategory(cat.slug, '')}
                    className="text-xs font-semibold text-primary-800 hover:text-primary-950 underline self-start sm:self-center"
                  >
                    Show All Personal Care Sub-Categories
                  </button>
                )}
              </div>
              {renderOrderedGrid(boxItems)}
            </div>
          );
        })}

        {/* Direct Herbal Extracts item between Essential Oils and Chemical Raw Material when unfiltered */}
        {!selectedSub && directHerbalExtracts.length > 0 && (
          <div className="rounded-2xl border border-surface-border bg-white/80 p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="pb-4 border-b border-surface-border">
              <span className="text-[11px] font-bold uppercase tracking-widest text-primary-800">
                Botanical Formulations
              </span>
              <h3 className="font-serif text-xl font-bold text-neutral-900 mt-0.5">Herbal Extracts</h3>
            </div>
            {renderOrderedGrid(directHerbalExtracts)}
          </div>
        )}
      </div>
    );
  };

  const renderPulsesRiceSection = (cat, items) => {
    const meta = CATEGORY_PRESENTATION[cat.slug];
    const subBoxes = meta.subBoxes || [];
    const basmatiSlug = 'pulses-rice-and-agriculture-basmati-rice';
    const nonBasmatiSlug = 'pulses-rice-and-agriculture-non-basmati-rice';

    const directBeforeRice = items.filter(
      (p) => !getSubSlug(p) && (p.priorityOrder ?? 0) < 614
    );
    const basmatiItems = items.filter((p) => getSubSlug(p) === basmatiSlug);
    const nonBasmatiItems = items.filter((p) => getSubSlug(p) === nonBasmatiSlug);
    const directAfterRice = items.filter(
      (p) => !getSubSlug(p) && (p.priorityOrder ?? 0) >= 618
    );

    const activeBoxes = selectedSub ? subBoxes.filter((b) => b.slug === selectedSub) : subBoxes;

    return (
      <div className="space-y-8">
        {/* Clickable Rice Sub-Category Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subBoxes.map((box) => renderSubBoxHeader(cat.slug, box, selectedSub === box.slug))}
        </div>

        {/* Direct Items 1–13 (Peanut .. Black Lentil) */}
        {!selectedSub && directBeforeRice.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary-800" />
              <h3 className="font-serif text-lg font-bold text-neutral-900">
                Pulses, Oilseeds &amp; Milled Flours
              </h3>
            </div>
            {renderOrderedGrid(directBeforeRice)}
          </div>
        )}

        {/* Rice Sub-Category Box 1 & 2 */}
        {activeBoxes.map((box) => {
          const boxItems = box.slug === basmatiSlug ? basmatiItems : nonBasmatiItems;
          if (boxItems.length === 0) return null;
          return (
            <div
              key={box.slug}
              id={`sub-${box.slug}`}
              className="rounded-2xl border border-surface-border bg-white/80 p-5 sm:p-6 shadow-2xs space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-surface-border">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-accent-700">
                    {box.badge}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-neutral-900 mt-0.5">{box.title}</h3>
                </div>
                {selectedSub === box.slug && (
                  <button
                    type="button"
                    onClick={() => handleSelectSubCategory(cat.slug, '')}
                    className="text-xs font-semibold text-primary-800 hover:text-primary-950 underline self-start sm:self-center"
                  >
                    Show All Pulses &amp; Rice Items
                  </button>
                )}
              </div>
              {renderOrderedGrid(boxItems)}
            </div>
          );
        })}

        {/* Additional Direct Item after Rice sub-categories: Refined Wheat Flour (Maida) */}
        {!selectedSub && directAfterRice.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-bold text-neutral-900">
              Additional Bakery &amp; Milled Staple
            </h3>
            {renderOrderedGrid(directAfterRice)}
          </div>
        )}
      </div>
    );
  };

  const renderNutraceuticalCustomCard = () => {
    const waMsg = encodeURIComponent(
      'Hello JHS GLOBAL Trade Desk, I would like specification sheets and bulk availability for Nutraceutical Raw Materials.'
    );
    return (
      <div className="rounded-2xl border border-primary-200 bg-gradient-to-br from-primary-50/90 via-white to-accent-50/40 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-900 text-accent-400 text-xs font-semibold uppercase tracking-wider">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Custom Formulation &amp; Specification Sourcing</span>
            </div>
            <h3 className="font-serif text-2xl font-bold text-neutral-900">
              Bespoke Nutraceutical Extracts &amp; Standardized Actives
            </h3>
            <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
              Our nutraceutical desk sources standardized botanical actives, herbal extracts, amino blends, and
              custom potency ingredients directly to your Certificate of Analysis (COA), heavy-metal, and
              microbial compliance limits.
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-medium text-neutral-700 pt-1">
              <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-surface-border">
                <FileText className="w-3.5 h-3.5 text-primary-800" />
                <span>HPLC / UV Assay &amp; Third-Party COA</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-surface-border">
                <PackageCheck className="w-3.5 h-3.5 text-primary-800" />
                <span>25 kg HDPE Drums &amp; Custom Batch Sizes</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <Button
              as={Link}
              to="/contact?subject=Nutraceutical%20Specification%20%26%20Availability"
              variant="cta"
              className="whitespace-nowrap px-6 py-3"
            >
              <span>Request Specification &amp; Availability</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${waMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-neutral-50 border border-surface-border text-neutral-900 text-sm font-semibold transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-accent-700" />
              <span>Consult Trade Desk</span>
            </a>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>Export Product Catalogue | {brandName}</title>
        <meta
          name="description"
          content="Demand-prioritized Indian export catalogue covering Herbal Powder, Spices and Seasoning, Dehydrated Vegetables & Fruit, Superfoods, Personal Care Raw Materials, Pulses & Rice, Animal Feed, Nutraceuticals, and Fresh Produce."
        />
      </Helmet>

      <div className="min-h-screen bg-surface-canvas pb-16">
        {/* Top Catalogue Header Banner */}
        <section className="bg-primary-950 text-white py-10 sm:py-14 border-b border-primary-800/50">
          <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-900 border border-primary-800 text-accent-400 text-xs font-semibold uppercase tracking-wider mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Direct Origin Export Supply</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                  Global Export Product Catalogue
                </h1>
                <p className="mt-3 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl">
                  Structured strictly by global buyer demand across our core export lines, with form grades,
                  container-ready packaging options, and direct quotation support.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button as={Link} to="/contact" variant="cta" size="md">
                  <span>Request Custom Quote</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Sticky Priority Category Navigation Bar (Exact 1–10 Demand Order) */}
        <div className="sticky top-[64px] lg:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-surface-border shadow-2xs">
          <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => handleSelectCategory('')}
                className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all border ${
                  !normalizedCategory
                    ? 'bg-primary-900 text-white border-primary-900 shadow-xs'
                    : 'bg-surface-canvas text-neutral-700 border-surface-border hover:border-primary-700 hover:text-primary-900'
                }`}
              >
                All Categories
              </button>

              {categories.map((cat) => {
                const meta = CATEGORY_PRESENTATION[cat.slug] || {};
                const isSelected = normalizedCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => handleSelectCategory(isSelected ? '' : cat.slug)}
                    className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all border inline-flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-primary-900 text-white border-primary-900 shadow-xs'
                        : 'bg-surface-canvas text-neutral-700 border-surface-border hover:border-primary-700 hover:text-primary-900'
                    }`}
                  >
                    {meta.number && (
                      <span
                        className={`font-mono text-[10px] ${
                          isSelected ? 'text-accent-300' : 'text-neutral-500'
                        }`}
                      >
                        {meta.number}
                      </span>
                    )}
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Workspace: Desktop Filter Sidebar + Priority Category Sections */}
        <div id="catalog-content" className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          {/* Mobile Search & Filter Trigger Row */}
          <div className="lg:hidden mb-6 flex items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search raw material or HS code..."
                aria-label="Search export products"
                className="w-full min-h-[44px] pl-10 pr-8 py-2 text-sm rounded-xl border border-surface-border bg-white focus:outline-none focus:ring-2 focus:ring-primary-800"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 p-1"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsMobileFiltersOpen(true)}
              className="shrink-0 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-surface-border text-neutral-900 text-xs font-bold inline-flex items-center gap-2 shadow-2xs"
            >
              <SlidersHorizontal className="w-4 h-4 text-primary-800" />
              <span>Filters</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[316px_minmax(0,1fr)] xl:grid-cols-[336px_minmax(0,1fr)] min-[1400px]:grid-cols-[376px_minmax(0,1fr)] gap-7 xl:gap-8 min-[1400px]:gap-9 items-start">
            {/* Desktop Sticky Sidebar */}
            <aside className="hidden lg:block sticky top-[136px] max-h-[calc(100vh-152px)] overflow-y-auto no-scrollbar rounded-xl">
              <ProductFilters
                categories={categories}
                selectedCategory={normalizedCategory}
                onSelectCategory={handleSelectCategory}
                searchQuery={searchInput}
                onSearchChange={setSearchInput}
                selectedSort={selectedSort}
                onSortChange={handleSortChange}
                onResetFilters={handleResetFilters}
                totalResults={visibleProducts.length}
              />
            </aside>

            {/* Right Priority-Ordered Sections */}
            <main className="min-w-0 space-y-12">
              {/* Active Division / Filter Notice Bar */}
              {(isFoodDivisionFilter || hasActiveFilters) && (
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-surface-border shadow-2xs">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-700">
                    <span className="font-semibold text-neutral-900">Active View:</span>
                    {isFoodDivisionFilter && (
                      <span className="px-2.5 py-1 rounded-full bg-primary-50 text-primary-900 font-semibold border border-primary-200">
                        Food &amp; Food Ingredients
                      </span>
                    )}
                    {normalizedCategory && !isFoodDivisionFilter && (
                      <span className="px-2.5 py-1 rounded-full bg-primary-50 text-primary-900 font-semibold border border-primary-200">
                        {categories.find((c) => c.slug === normalizedCategory)?.name || normalizedCategory}
                      </span>
                    )}
                    {selectedSub && (
                      <span className="px-2.5 py-1 rounded-full bg-accent-50 text-accent-800 font-semibold border border-accent-200">
                        {selectedSub.replace(/^.*?-/, '').replace(/-/g, ' ')}
                      </span>
                    )}
                    {urlSearch && (
                      <span className="px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-800 font-medium">
                        Search: &ldquo;{urlSearch}&rdquo;
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-semibold text-primary-800 hover:text-primary-950 underline"
                  >
                    View Complete Priority Catalogue
                  </button>
                </div>
              )}

              {/* Loading State */}
              {(categoriesLoading || productsLoading) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-surface-border bg-white overflow-hidden animate-pulse"
                    >
                      <div className="aspect-[4/3] bg-neutral-200" />
                      <div className="p-5 space-y-3">
                        <div className="h-3 w-24 bg-neutral-200 rounded" />
                        <div className="h-5 w-3/4 bg-neutral-200 rounded" />
                        <div className="h-3 w-full bg-neutral-100 rounded" />
                        <div className="h-9 w-full bg-neutral-200 rounded-lg mt-4" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Error State */}
              {!productsLoading && productsError && (
                <div className="rounded-2xl border border-red-200 bg-red-50/70 p-8 text-center">
                  <h2 className="font-serif text-xl font-bold text-neutral-900">
                    Unable to Load Export Catalogue
                  </h2>
                  <p className="mt-2 text-sm text-neutral-700">
                    Please refresh the page or contact our trade desk directly for immediate product availability.
                  </p>
                  <div className="mt-4">
                    <Button as={Link} to="/contact" variant="cta" size="sm">
                      Contact Trade Desk
                    </Button>
                  </div>
                </div>
              )}

              {/* Priority Ordered Category Sections */}
              {!categoriesLoading && !productsLoading && !productsError && displayedCategories.length === 0 && (
                <div className="rounded-2xl border border-surface-border bg-white p-10 text-center space-y-4">
                  <h2 className="font-serif text-2xl font-bold text-neutral-900">
                    No matching items found in this filter
                  </h2>
                  <p className="text-sm text-neutral-600 max-w-md mx-auto">
                    Reset filters to browse the full 10-category export lineup, or submit your target
                    specification to our procurement team.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={handleResetFilters}>
                      Reset Filters
                    </Button>
                    <Button as={Link} to="/contact" variant="cta">
                      Request Custom Sourcing
                    </Button>
                  </div>
                </div>
              )}

              {!categoriesLoading &&
                !productsLoading &&
                !productsError &&
                displayedCategories.map((cat) => {
                  const meta = CATEGORY_PRESENTATION[cat.slug] || {};
                  const catItems = productsByCategorySlug.get(cat.slug) || [];
                  const activeForm = categoryFormFilters[cat.slug] || '';
                  const filteredItems =
                    meta.forms && activeForm
                      ? catItems.filter((item) => matchesFormFilter(item, activeForm))
                      : catItems;

                  return (
                    <section
                      key={cat.slug}
                      id={`cat-${cat.slug}`}
                      aria-labelledby={`heading-${cat.slug}`}
                      className="scroll-mt-36 space-y-6"
                    >
                      {/* Category Section Header */}
                      <div className="flex flex-col gap-3 pb-4 border-b border-surface-border">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            {meta.number && (
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary-900 text-accent-400 font-mono text-xs font-bold shrink-0">
                                {meta.number}
                              </span>
                            )}
                            <h2
                              id={`heading-${cat.slug}`}
                              className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight"
                            >
                              {cat.name}
                            </h2>
                          </div>

                          {normalizedCategory && !isFoodDivisionFilter && (
                            <button
                              type="button"
                              onClick={() => handleSelectCategory('')}
                              className="text-xs font-semibold text-primary-800 hover:text-primary-950 underline"
                            >
                              Back to All Categories
                            </button>
                          )}
                        </div>

                        {(cat.description || meta.summary) && (
                          <p className="text-sm text-neutral-600 max-w-3xl leading-relaxed">
                            {cat.description || meta.summary}
                          </p>
                        )}

                        {/* Interactive Form Types Badges for Categories 1, 2, 3 */}
                        {Array.isArray(meta.forms) && meta.forms.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mr-1">
                              Form Types:
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleCategoryForm(cat.slug, '')}
                              className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                                !activeForm
                                  ? 'bg-primary-900 text-white border-primary-900'
                                  : 'bg-white text-neutral-700 border-surface-border hover:border-primary-700'
                              }`}
                            >
                              All Forms
                            </button>
                            {meta.forms.map((formLabel) => {
                              const isFormActive = activeForm === formLabel;
                              return (
                                <button
                                  key={formLabel}
                                  type="button"
                                  onClick={() => toggleCategoryForm(cat.slug, formLabel)}
                                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                                    isFormActive
                                      ? 'bg-accent-700 text-white border-accent-700 shadow-2xs'
                                      : 'bg-white text-neutral-800 border-surface-border hover:border-primary-700 hover:text-primary-900'
                                  }`}
                                >
                                  {formLabel}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Category Body */}
                      {meta.isCustomSourcing ? (
                        renderNutraceuticalCustomCard()
                      ) : cat.slug === 'personal-care-raw-materials' ? (
                        renderPersonalCareSection(cat, filteredItems)
                      ) : cat.slug === 'pulses-rice-and-agriculture' ? (
                        renderPulsesRiceSection(cat, filteredItems)
                      ) : filteredItems.length > 0 ? (
                        renderOrderedGrid(filteredItems)
                      ) : (
                        <div className="rounded-xl border border-surface-border bg-white p-6 text-sm text-neutral-600">
                          No products matched the selected form filter in {cat.name}.{' '}
                          <button
                            type="button"
                            onClick={() => toggleCategoryForm(cat.slug, '')}
                            className="font-semibold text-primary-800 underline ml-1"
                          >
                            Show all items
                          </button>
                        </div>
                      )}
                    </section>
                  );
                })}

              {/* End of Catalogue Clean Marker & Custom Sourcing Banner */}
              {!productsLoading && !productsError && (
                <div className="pt-4 space-y-8">
                  <div className="text-center border-t border-surface-border pt-6">
                    <p className="text-xs font-medium uppercase tracking-widest text-neutral-500">
                      Complete priority-ordered export catalogue
                    </p>
                  </div>
                  <UnlistedSourcingBanner />
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      <MobileFilterSheet
        isOpen={isMobileFiltersOpen}
        onClose={() => setIsMobileFiltersOpen(false)}
        categories={categories}
        selectedCategory={normalizedCategory}
        onSelectCategory={(slug) => {
          handleSelectCategory(slug);
          setIsMobileFiltersOpen(false);
        }}
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        selectedSort={selectedSort}
        onSortChange={handleSortChange}
        onResetFilters={() => {
          handleResetFilters();
          setIsMobileFiltersOpen(false);
        }}
        totalResults={visibleProducts.length}
      />
    </>
  );
};

export default ProductsPage;
