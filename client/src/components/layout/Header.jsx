import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag, ShieldCheck, ArrowRight, Clock, ChevronDown } from 'lucide-react';
import { useQuoteBasket } from '../../features/quoteBasket/context';
import { useSafeQueryClient, prefetchRouteData } from '../../utils/prefetch';
import MobileMenuDrawer from './MobileMenuDrawer';

export const Header = () => {
  const queryClient = useSafeQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const productsMenuRef = useRef(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [badgeBump, setBadgeBump] = useState(false);
  const { totalItemCount, setIsDrawerOpen } = useQuoteBasket();
  const location = useLocation();
  const activeCategorySlug = new URLSearchParams(location.search).get('category') || '';

  const brandName = import.meta.env.VITE_BRAND_NAME || 'JHS GLOBAL';

  const closeProductsMenu = () => {
    setProductsMenuOpen(false);
    if (
      document.activeElement &&
      productsMenuRef.current?.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
  };

  // Automatically close menus on route or category query changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setProductsMenuOpen(false);
  }, [location.pathname, location.search]);

  // Track scroll position to subtly adjust header elevation and backdrop blur
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 20);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Tactile feedback when items are added to quote basket
  useEffect(() => {
    if (totalItemCount > 0) {
      setBadgeBump(true);
      const timer = setTimeout(() => setBadgeBump(false), 250);
      return () => clearTimeout(timer);
    }
  }, [totalItemCount]);

  const navLinks = [
    { name: 'Home', path: '/', end: true },
    { name: 'About Us', path: '/about-us' },
    { name: 'Products', path: '/products' },
    { name: 'Quality & Certifications', path: '/quality' },
    { name: 'Export Process', path: '/export-process' },
    { name: 'FAQ', path: '/faq' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 transform-gpu ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-neutral-200/90 shadow-card'
          : 'bg-white backdrop-blur-sm border-b border-neutral-200/60 shadow-subtle'
      }`}
      style={{ transitionTimingFunction: 'var(--ease-standard)' }}
    >
      {/* Top Utility / Trust Bar */}
      <div className="bg-primary-950 text-white text-[10.5px] xl:text-xs py-1.5 px-4 hidden sm:block border-b border-primary-900/60">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-3 tracking-normal">
          <div className="flex items-center gap-2.5 xl:gap-4 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-accent-400 font-semibold whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>FSSAI • APEDA • FIEO • Spices Board Certified Exporter</span>
            </span>
            <span className="text-primary-400 select-none hidden xl:inline">•</span>
            <span className="text-neutral-300 whitespace-nowrap hidden xl:inline">
              Complete Indian Supply Chain Management
            </span>
          </div>
          <div className="flex items-center gap-2.5 xl:gap-4 text-neutral-300 shrink-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-accent-400 shrink-0" />
              <span>Guaranteed 48h RFQ Turnaround</span>
            </span>
            <span className="text-primary-400 select-none hidden lg:inline">•</span>
            <span className="text-accent-400 font-medium whitespace-nowrap hidden lg:inline">
              Multi-Commodity Export Sourcing
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6 xl:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20 gap-2 xl:gap-8">
          {/* Brand Logo & Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-3 group focus:outline-none shrink-0"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-neutral-200 shadow-2xs flex items-center justify-center p-0.5 group-hover:scale-105 group-hover:shadow-xs transition-all duration-200 transform-gpu shrink-0 relative overflow-hidden">
              <img
                src="/images/logo/logo-mark.png"
                alt="JHS GLOBAL Logo"
                className="w-full h-full object-contain"
                width="44"
                height="44"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-serif font-bold text-lg sm:text-xl text-neutral-900 tracking-tight leading-none whitespace-nowrap group-hover:text-primary-900 transition-colors duration-150">
                {brandName}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-accent-700 font-sans font-semibold whitespace-nowrap mt-1 leading-none">
                INDIA • TO THE WORLD
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links (Home, About Us, Products, Quality, Process, FAQ, Contact) */}
          <nav className="hidden lg:flex items-center gap-3 xl:gap-6 2xl:gap-8">
            {navLinks.map((link) => {
              if (link.name === 'Products') {
                return (
                  <div
                    key={link.name}
                    ref={productsMenuRef}
                    className="relative"
                    onMouseEnter={() => setProductsMenuOpen(true)}
                    onMouseLeave={() => setProductsMenuOpen(false)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        closeProductsMenu();
                      }
                    }}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) {
                        setProductsMenuOpen(false);
                      }
                    }}
                  >
                    <NavLink
                      to={link.path}
                      end={link.end}
                      onClick={closeProductsMenu}
                      onPointerEnter={() => prefetchRouteData(link.path, queryClient)}
                      onFocus={() => {
                        prefetchRouteData(link.path, queryClient);
                        setProductsMenuOpen(true);
                      }}
                      aria-expanded={productsMenuOpen}
                      aria-haspopup="true"
                      className={({ isActive }) =>
                        `relative py-2 text-[13px] xl:text-[15px] transition-colors duration-150 whitespace-nowrap inline-flex items-center gap-1 group font-medium ${
                          isActive
                            ? 'text-primary-950 font-semibold'
                            : 'text-neutral-700 hover:text-primary-900'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span>{link.name}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${
                              productsMenuOpen ? 'rotate-180 text-primary-900' : ''
                            }`}
                          />
                          {isActive && (
                            <span
                              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-7 h-[2.5px] bg-[#c59b27] rounded-full animate-in fade-in zoom-in-75 duration-200"
                              aria-hidden="true"
                            />
                          )}
                        </>
                      )}
                    </NavLink>

                    {/* Rich Category Dropdown */}
                    <div
                      className={`absolute top-full left-0 pt-2 transition-all duration-200 transform-gpu z-50 ${
                        productsMenuOpen
                          ? 'opacity-100 visible translate-y-0 pointer-events-auto'
                          : 'opacity-0 invisible -translate-y-1 pointer-events-none'
                      }`}
                    >
                      <div className="w-80 bg-white rounded-xl border border-neutral-200 shadow-xl p-3 space-y-1">
                        <div className="type-label-eyebrow text-neutral-600 px-3.5 py-1.5">
                          Export Divisions
                        </div>
                        <Link
                          to="/products?category=food-food-ingredients"
                          onClick={closeProductsMenu}
                          className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold transition-colors group/item ${
                            activeCategorySlug === 'food-food-ingredients'
                              ? 'bg-primary-50 text-primary-900'
                              : 'text-neutral-800 hover:bg-neutral-50 hover:text-primary-900'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
                                activeCategorySlug === 'food-food-ingredients'
                                  ? 'bg-accent-500'
                                  : 'bg-neutral-300 group-hover/item:bg-accent-500'
                              }`}
                            />
                            <span className="leading-snug">Food & Food Ingredients</span>
                          </div>
                          <span className="type-meta text-neutral-600 group-hover/item:text-primary-800 shrink-0">
                            7 Subs
                          </span>
                        </Link>
                        <Link
                          to="/products?category=personal-care-raw-materials"
                          onClick={closeProductsMenu}
                          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold transition-colors group/item ${
                            activeCategorySlug === 'personal-care-raw-materials'
                              ? 'bg-primary-50 text-primary-900'
                              : 'text-neutral-800 hover:bg-neutral-50 hover:text-primary-900'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
                              activeCategorySlug === 'personal-care-raw-materials'
                                ? 'bg-accent-500'
                                : 'bg-neutral-300 group-hover/item:bg-accent-500'
                            }`}
                          />
                          <span className="leading-snug">Personal Care Raw Materials</span>
                        </Link>
                        <Link
                          to="/products?category=nutraceutical-raw-materials"
                          onClick={closeProductsMenu}
                          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold transition-colors group/item ${
                            activeCategorySlug === 'nutraceutical-raw-materials'
                              ? 'bg-primary-50 text-primary-900'
                              : 'text-neutral-800 hover:bg-neutral-50 hover:text-primary-900'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
                              activeCategorySlug === 'nutraceutical-raw-materials'
                                ? 'bg-accent-500'
                                : 'bg-neutral-300 group-hover/item:bg-accent-500'
                            }`}
                          />
                          <span className="leading-snug">Nutraceutical Raw Materials</span>
                        </Link>
                        <Link
                          to="/products?category=animal-feed"
                          onClick={closeProductsMenu}
                          className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold transition-colors group/item ${
                            activeCategorySlug === 'animal-feed'
                              ? 'bg-primary-50 text-primary-900'
                              : 'text-neutral-800 hover:bg-neutral-50 hover:text-primary-900'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
                              activeCategorySlug === 'animal-feed'
                                ? 'bg-accent-500'
                                : 'bg-neutral-300 group-hover/item:bg-accent-500'
                            }`}
                          />
                          <span className="leading-snug">Animal Feed & Meals</span>
                        </Link>
                        <div className="pt-2 mt-1 border-t border-neutral-100 flex items-center justify-between px-3.5 py-1.5 text-xs">
                          <Link
                            to="/products"
                            onClick={closeProductsMenu}
                            className="text-primary-800 font-semibold hover:underline flex items-center gap-1.5"
                          >
                            <span>Browse All 115+ Commodities</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <NavLink
                  key={link.name}
                  to={link.path}
                  end={link.end}
                  onPointerEnter={() => prefetchRouteData(link.path, queryClient)}
                  onFocus={() => prefetchRouteData(link.path, queryClient)}
                  className={({ isActive }) =>
                    `relative py-2 text-[13px] xl:text-[15px] transition-colors duration-150 whitespace-nowrap inline-flex flex-col items-center group font-medium ${
                      isActive
                        ? 'text-primary-950 font-semibold'
                        : 'text-neutral-700 hover:text-primary-900'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{link.name}</span>
                      {isActive && (
                        <span
                          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-7 h-[2.5px] bg-[#c59b27] rounded-full animate-in fade-in zoom-in-75 duration-200"
                          aria-hidden="true"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5 xl:gap-3.5 shrink-0">
            {/* Quote Basket Trigger with Settle Feedback Badge */}
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="relative p-2.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 active:scale-[0.96] text-neutral-700 hover:text-primary-800 transition-all duration-150 shadow-2xs focus:ring-2 focus:ring-primary-800 focus:outline-none flex items-center justify-center shrink-0 min-h-[44px] min-w-[44px]"
              aria-label={`View Quote Basket (${totalItemCount} items)`}
            >
              <ShoppingBag className="w-4 h-4 xl:w-5 xl:h-5 transition-transform duration-150 group-hover:scale-105" />
              {totalItemCount > 0 && (
                <span
                  className={`absolute -top-1.5 -right-1.5 bg-[#c59b27] text-primary-950 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow-xs ring-2 ring-white transition-transform duration-200 transform-gpu ${
                    badgeBump ? 'scale-125' : 'scale-100'
                  }`}
                  style={{ transitionTimingFunction: 'var(--ease-standard)' }}
                >
                  {totalItemCount}
                </span>
              )}
            </button>

            {/* High-Contrast "Request a Quote →" CTA Button */}
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 xl:px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0e3b2e] hover:bg-[#092b21] active:scale-[0.98] transform-gpu text-white text-xs xl:text-sm font-semibold shadow-sm hover:shadow transition-all duration-150 whitespace-nowrap shrink-0 group focus:outline-none focus:ring-2 focus:ring-primary-800 focus:ring-offset-2"
            >
              <span>Request a Quote</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" />
            </button>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-100 active:scale-[0.96] min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 transition-transform duration-150 focus:outline-none focus:ring-2 focus:ring-primary-800"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 transition-transform duration-150 rotate-90" />
              ) : (
                <Menu className="w-5 h-5 transition-transform duration-150" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <MobileMenuDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </header>
  );
};

export default Header;
